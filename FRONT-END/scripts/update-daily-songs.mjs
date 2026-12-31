// Atualiza src/data/dailySongs.json com as sugestões do Músicas para Missa.
// Guarda só título, autor e endereço: a letra e a cifra ficam no site de origem.
// Busca só os dias que ainda não estão no arquivo, para não trocar o que já foi publicado.
// Uso: npm run update-songs
//      npm run update-songs -- --refresh busca de novo os dias que ainda não passaram e junta as opções novas
//      npm run update-songs -- --check   avisa se faltam poucos dias para a lista acabar
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://musicasparamissa.com.br";
const FILE = new URL("../src/data/dailySongs.json", import.meta.url);
const PARALLEL_REQUESTS = 3;
const ATTEMPTS = 3;
const DAYS_BACK = 7;
const DAYS_KEPT = 365;
const MIN_DAYS_AHEAD = 10;
// Uma missa com menos momentos que isto é buscada de novo na próxima vez.
const COMPLETE_MASS = 7;

// início do título na página de origem, nome no Tom da Missa, quantidade, prefere quem tem autor
const MOMENTS = [
  ["Canto de Abertura", "Entrada", 8],
  ["Ato Penitencial", "Ato penitencial", 8, true],
  ["Hino de Louvor", "Glória", 8, true],
  ["Salmo", "Salmo", 3],
  ["Aclamação", "Aclamação ao Evangelho", 3],
  ["Imposição das Cinzas", "Imposição das cinzas", 8],
  ["Apresentação das Oferendas", "Ofertório", 8],
  ["Santo", "Santo", 8, true],
  ["Cordeiro", "Cordeiro de Deus", 8, true],
  ["Comunhão", "Comunhão", 8],
  ["Final", "Final", 8],
];

// Sugestão que a página de origem coloca fora do dia certo.
const EXCLUDED = new Set(["a-santa-ines"]);

const PROPER = new Set(
  `agnus aleluia belém batista cristo deus espírito evangelho fraternidade
  israel jerusalém jesus jordão josé joão maria messias natal nazarena nazareno
  nazaré paulo pedro senhor senhora simeão verbo kyrie dei pai altíssimo
  emanuel melquisedec sebastião sinai lucas`.split(/\s+/),
);
const PARTICLES = new Set(["de", "da", "do", "das", "dos", "e", "ao", "a"]);
const NOT_AUTHOR =
  /domingo|fórmula|formula|ano [abc]\b|vers[aã]o|melodia|dezembro|missa|hino oficial|voz |opç|quarta|dias de semana|luz resplandeceu|^\d/i;
const DASH_AUTHOR =
  /ruzye|wanderson|marcus lima|marcelo olivei|geraldo leite|com\. católica|weber|sabino|zezinho|delphim|celerino/i;

const capitalize = (word) =>
  word.replace(/\p{L}/u, (letter) => letter.toUpperCase());

const sentence = (text) =>
  text
    .toLowerCase()
    .split(" ")
    .map((word) =>
      PROPER.has(word.replace(/[^\p{L}]/gu, "")) ? capitalize(word) : word,
    )
    .join(" ")
    .replace(/(^[^\p{L}]*|[!?.] |- )(\p{L})/gu, (_, before, letter) => {
      return before + letter.toUpperCase();
    })
    .replace(/ (ii|iii|iv)$/, (number) => number.toUpperCase())
    .replace(/^Salmo \(1sm2\)/, "Salmo 1Sm 2 -")
    .replace(/^Codeiro/, "Cordeiro");

const personName = (text) => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean !== clean.toUpperCase()) return capitalize(clean);
  return clean
    .toLowerCase()
    .split(" ")
    .map((word) => (PARTICLES.has(word) ? word : capitalize(word)))
    .join(" ");
};

const decode = (html) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(code))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const parseTitle = (raw, moment) => {
  let title = raw;
  let author = "";
  for (;;) {
    const end = title.match(/^(.*\S)\s*[-–]?\s*\(([^()]*)\)\s*$/);
    if (!end || /^salmo \d+\w?$/i.test(end[1])) break;
    title = end[1].replace(/\s*[-–]$/, "");
    if (!author && !NOT_AUTHOR.test(end[2])) author = end[2];
  }
  const fixedText = ["Salmo", "Aclamação ao Evangelho"].includes(moment);
  const ordinary = ["Ato penitencial", "Glória", "Santo"].includes(moment);
  const [first, ...rest] = title.split(/\s+[-–]\s+/);
  const tail = rest.filter((part) => !NOT_AUTHOR.test(part));
  if (rest.length > 0 && !fixedText) {
    if (ordinary || DASH_AUTHOR.test(rest.join(" "))) {
      title = first;
      author ||= tail[0] ?? "";
    }
  }
  return [sentence(title).replace(/[\s.]+$/, ""), personName(author)];
};

const fetchText = async (url) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`${url} respondeu ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt === ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
    }
  }
};

const dateFromToday = (days) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

const saved = JSON.parse(readFileSync(FILE, "utf8"));

if (process.argv.includes("--check")) {
  const last = Object.keys(saved.days).sort().at(-1);
  console.log(`As músicas vão até ${last}.`);
  if (last < dateFromToday(MIN_DAYS_AHEAD)) {
    console.error(
      "A lista está acabando, e o Músicas para Missa ainda não publicou novos dias.",
    );
    process.exit(1);
  }
  process.exit(0);
}

const refresh = process.argv.includes("--refresh");
const songs = { ...saved.songs };
const absolute = (url) =>
  new URL(url, SITE).href.replace("http://", "https://").replace(/\/?$/, "/");

const readMass = (html, year) => {
  const sections = html.split("accordion-heading").slice(1);
  return MOMENTS.flatMap(([start, label, limit, preferAuthor]) => {
    const section = sections.find((item) =>
      decode(item.match(/<a[^>]*accordion-toggle[\s\S]*?<\/a>/)?.[0] ?? "")
        .toLowerCase()
        .startsWith(start.toLowerCase()),
    );
    if (!section) return [];
    const found = [
      ...section.matchAll(
        /<a href="\/musica\/([^"/]+)\/?"[^>]*>([\s\S]*?)<\/a>/g,
      ),
    ]
      .map(([, slug, text]) => ({ slug, raw: decode(text) }))
      .filter(({ slug, raw }) => {
        const mentioned = raw.match(/\b20\d\d\b/)?.[0];
        return !EXCLUDED.has(slug) && (!mentioned || mentioned === year);
      })
      .map(({ slug, raw }) => ({ slug, info: parseTitle(raw, label) }));
    const ordered = preferAuthor
      ? found.toSorted((a, b) => Number(!a.info[1]) - Number(!b.info[1]))
      : found;
    const names = ordered.map(({ info }) => info.join());
    const chosen = ordered
      .filter((_, index) => names.indexOf(names[index]) === index)
      .slice(0, limit);
    for (const { slug, info } of chosen) songs[slug] ??= info;
    return chosen.length > 0 ? [[label, chosen.map(({ slug }) => slug)]] : [];
  });
};

const readDay = async (date, page) => {
  const year = date.slice(0, 4);
  const url = absolute(page);
  const html = await fetchText(url);
  const moments = readMass(html, year);
  if (moments.some(([label]) => label === "Entrada"))
    return [{ name: "", url, moments }];

  // Em dias como o Natal, a página só leva às várias missas do dia.
  const links = [
    ...html.matchAll(
      /href="([^"]*\/sugestoes-para\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g,
    ),
  ]
    .map(([, link, text]) => [absolute(link), decode(text)])
    .filter(([, text]) => text.startsWith(">>"));
  const masses = [];
  for (const [link, text] of new Map(links)) {
    const name = text.split(">>").at(-1).trim();
    masses.push({
      name,
      url: link,
      moments: readMass(await fetchText(link), year),
    });
  }
  return masses.length > 0 ? masses : [{ name: "", url, moments }];
};

const isComplete = (masses) =>
  masses.every(({ moments }) => moments.length >= COMPLETE_MASS);
const hasSongs = (masses) => masses.some(({ moments }) => moments.length > 0);

// As sugestões já publicadas continuam, e as novas entram depois delas.
const keepPublished = (masses, published = []) =>
  masses.map((mass) => {
    const before = new Map(
      published.find(({ url }) => url === mass.url)?.moments,
    );
    return {
      ...mass,
      moments: mass.moments.map(([label, slugs]) => {
        const all = new Set([...(before.get(label) ?? []), ...slugs]);
        const names = [...all].map((slug) => songs[slug].join().toLowerCase());
        const unique = [...all].filter(
          (_, index) => names.indexOf(names[index]) === index,
        );
        const limit = MOMENTS.find(([, name]) => name === label)[2];
        return [label, unique.slice(0, limit)];
      }),
    };
  });

const calendar = JSON.parse(await fetchText(`${SITE}/datas.json`));
const today = dateFromToday(0);
const firstDate = dateFromToday(-DAYS_BACK);
const queue = Object.entries(calendar)
  .map(([key, day]) => [key.split("/").reverse().join("-"), day.url])
  .filter(([date]) => {
    const masses = saved.days[date];
    if (!masses) return date >= firstDate;
    return date >= today && (refresh || !isComplete(masses));
  })
  .sort(([a], [b]) => a.localeCompare(b));
if (Object.keys(calendar).length === 0)
  throw new Error("O calendário do Músicas para Missa veio vazio.");

const found = {};
const expected = queue.length;
await Promise.all(
  Array.from({ length: PARALLEL_REQUESTS }, async () => {
    for (let next = queue.shift(); next; next = queue.shift())
      found[next[0]] = keepPublished(
        await readDay(...next),
        saved.days[next[0]],
      );
  }),
);

// Se a maioria vier vazia, a página de origem mudou, e gravar estragaria a lista.
const filled = Object.entries(found).filter(([, masses]) => hasSongs(masses));
if (filled.length < expected / 2)
  throw new Error(
    `Só ${filled.length} de ${expected} dias vieram com músicas. A página de origem pode ter mudado.`,
  );

const oldest = dateFromToday(-DAYS_KEPT);
const days = Object.fromEntries(
  Object.entries({ ...saved.days, ...Object.fromEntries(filled) })
    .filter(([date]) => date >= oldest)
    .sort(([a], [b]) => a.localeCompare(b)),
);
// As músicas ficam mesmo quando o dia sai: elas podem estar em listas e cifras salvas.
const sorted = Object.fromEntries(
  Object.entries(songs).sort(([a], [b]) => a.localeCompare(b)),
);
const updated = { songs: sorted, days };
if (JSON.stringify(updated) !== JSON.stringify(saved))
  writeFileSync(FILE, JSON.stringify(updated, null, 1) + "\n");

const dates = Object.keys(days);
const newSongs = Object.keys(sorted).length - Object.keys(saved.songs).length;
console.log(
  `${filled.length} dias buscados e ${newSongs} músicas novas. A lista vai de ${dates[0]} a ${dates.at(-1)}.`,
);
for (const [date, masses] of Object.entries(found))
  if (!isComplete(masses))
    console.log(
      `Confira ${date}: ${masses.map(({ name, moments }) => `${name || "missa"} com ${moments.length} momentos`).join("; ")}`,
    );
