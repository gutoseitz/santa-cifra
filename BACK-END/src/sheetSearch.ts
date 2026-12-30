import type { Database } from "./database.ts";

const MAX_RESULTS = 60;
const MAX_EXCERPT = 90;
// Buscas seguidas usam o mesmo índice, sem perguntar ao banco a cada letra.
const CHECK_INTERVAL = 30_000;

export const normalize = (text: string) =>
  text
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLowerCase()
    .trim();

const chord =
  /^[(|]*[A-G][#b]?(maj|min|dim|aug|sus|add|[mM]|[º°ø+-]|[#b]?\d+|\([^)\s]*\)|\/[#b]?\d+[+-]?)*(\/[A-G][#b]?)?[)|*,;]*$/;
const filler = /^([|%()\-–—.,:;~>/*]+|\(?(\d*x\d*|\d+|bis|vez|vezes)\)?)$/i;

const isChordLine = (line: string) => {
  const tokens = line.split(/[\s–—|~>]+|-(?=[A-G])/).filter(Boolean);
  return (
    tokens.some((token) => chord.test(token)) &&
    tokens.every((token) => chord.test(token) || filler.test(token))
  );
};

const heading = /^\s*(t[ií]tulo|autor(?:ia|es)?)\s*:\s*(.+?)\s*$/i;
const isTab = (line: string) => /-{2,}/.test(line) && line.includes("|");

type Line = { shown: string; plain: string };
type Entry = { title: string; artist: string; name: string; lines: Line[] };

// Separa a letra dos acordes, para a busca achar o trecho como ele é cantado.
export const readSheet = (slug: string, text: string): Entry => {
  let title = "";
  let artist = "";
  const lines: Line[] = [];
  for (const raw of text
    .replace(/[\u200b-\u200d\ufeff\r]/g, "")
    .replace(/[\u00a0\t]/g, " ")
    .split("\n")) {
    const match = lines.length === 0 && raw.match(heading);
    if (match) {
      if (match[1].toLowerCase().startsWith("t")) title ||= match[2];
      else artist ||= match[2];
      continue;
    }
    // Colchetes guardam acordes ou o nome da parte, nunca a letra.
    const shown = raw
      .replace(/\[[^\]]*\]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (/^(tom|capotraste|afinação)\b\s*:/i.test(shown)) continue;
    if (isTab(shown) || isChordLine(shown)) continue;
    const plain = normalize(shown);
    if (plain) lines.push({ shown, plain });
  }
  const name = normalize(`${title} ${artist} ${slug.replaceAll("-", " ")}`);
  return { title, artist, name, lines };
};

// O trecho pode começar em uma linha e terminar na seguinte.
const findLine = (lines: Line[], term: string) => {
  const lyrics = ` ${lines.map(({ plain }) => plain).join(" ")}`;
  const position = lyrics.indexOf(` ${term}`);
  if (position < 0) return undefined;
  let end = 0;
  return lines.find(({ plain }) => {
    end += plain.length + 1;
    return position < end;
  });
};

const shorten = (text: string) =>
  text.length > MAX_EXCERPT
    ? `${text.slice(0, MAX_EXCERPT).replace(/\s+\S*$/, "")}…`
    : text;

export type SheetMatch = {
  slug: string;
  title: string;
  artist: string;
  // Só quando o que combina é a letra, e não o nome.
  excerpt?: string;
};

export const createSheetSearch = (
  database: Database,
  checkInterval = CHECK_INTERVAL,
) => {
  const index = new Map<string, Entry & { version: string }>();
  let checkedAt = -Infinity;
  let refreshing: Promise<void> | undefined;

  // Busca no banco só o texto das cifras que mudaram.
  const refresh = async () => {
    const versions = await database.query<{ slug: string; version: string }>(
      "SELECT slug, updated_at::text AS version FROM song_sheets",
    );
    const current = new Map(
      versions.map(({ slug, version }) => [slug, version]),
    );
    for (const slug of index.keys()) if (!current.has(slug)) index.delete(slug);
    const changed = versions
      .filter(({ slug, version }) => index.get(slug)?.version !== version)
      .map(({ slug }) => slug);
    if (changed.length > 0) {
      const sheets = await database.query<{
        slug: string;
        text: string;
        version: string;
      }>(
        `SELECT slug, text, updated_at::text AS version
         FROM song_sheets WHERE slug = ANY($1::text[])`,
        [changed],
      );
      for (const { slug, text, version } of sheets)
        index.set(slug, { ...readSheet(slug, text), version });
    }
    checkedAt = Date.now();
  };

  return async (query: string): Promise<SheetMatch[]> => {
    const term = normalize(query);
    if (Date.now() - checkedAt > checkInterval)
      await (refreshing ??= refresh().finally(() => {
        refreshing = undefined;
      }));

    const byName: SheetMatch[] = [];
    const byLyrics: SheetMatch[] = [];
    for (const [slug, { title, artist, name, lines }] of index) {
      if (` ${name}`.includes(` ${term}`)) {
        byName.push({ slug, title, artist });
        continue;
      }
      const line = findLine(lines, term);
      if (line)
        byLyrics.push({ slug, title, artist, excerpt: shorten(line.shown) });
    }
    const bySlug = (a: SheetMatch, b: SheetMatch) =>
      a.slug.localeCompare(b.slug);
    return [...byName.sort(bySlug), ...byLyrics.sort(bySlug)].slice(
      0,
      MAX_RESULTS,
    );
  };
};
