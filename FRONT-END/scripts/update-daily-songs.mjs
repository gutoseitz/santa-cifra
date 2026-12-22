// Atualiza src/data/dailySongs.json com as sugestões do Músicas para Missa.
// Guarda só título, autor e endereço: a letra e a cifra ficam no site de origem.
// Uso: npm run update-songs
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://musicasparamissa.com.br";
const FILE = new URL("../src/data/dailySongs.json", import.meta.url);
const PARALLEL_REQUESTS = 3;

// início do título na página de origem, nome no SantaCifra, quantidade, prefere quem tem autor
const MOMENTS = [
  ["Canto de Abertura", "Entrada", 2],
  ["Ato Penitencial", "Ato penitencial", 2, true],
  ["Hino de Louvor", "Glória", 2, true],
  ["Salmo", "Salmo", 1],
  ["Aclamação", "Aclamação ao Evangelho", 1],
  ["Imposição das Cinzas", "Imposição das cinzas", 2],
  ["Apresentação das Oferendas", "Ofertório", 2],
  ["Santo", "Santo", 2, true],
  ["Cordeiro", "Cordeiro de Deus", 2, true],
  ["Comunhão", "Comunhão", 2],
  ["Final", "Final", 2],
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
  /ruzye|wanderson|marcus lima|marcelo olivei|geraldo leite|com\. católica|weber|sabino/i;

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
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${url} respondeu ${response.status}`);
  return response.text();
};

const songs = {};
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

const calendar = JSON.parse(await fetchText(`${SITE}/datas.json`));
const firstDate = new Date(Date.now() - 7 * 86_400_000)
  .toISOString()
  .slice(0, 10);
const pending = Object.entries(calendar)
  .map(([key, day]) => [key.split("/").reverse().join("-"), day.url])
  .filter(([date]) => date >= firstDate)
  .sort(([a], [b]) => a.localeCompare(b));

const results = {};
const queue = [...pending];
await Promise.all(
  Array.from({ length: PARALLEL_REQUESTS }, async () => {
    for (let next = queue.shift(); next; next = queue.shift())
      results[next[0]] = await readDay(...next);
  }),
);

const incomplete = Object.entries(results).filter(([, masses]) =>
  masses.some(({ moments }) => moments.length < 7),
);
const days = Object.fromEntries(
  Object.entries(results).sort(([a], [b]) => a.localeCompare(b)),
);
if (Object.keys(days).length === 0) throw new Error("Nenhum dia encontrado.");

const sorted = Object.fromEntries(
  Object.entries(songs).sort(([a], [b]) => a.localeCompare(b)),
);
const text = JSON.stringify({ songs: sorted, days }, null, 1) + "\n";
let previous = "";
try {
  previous = readFileSync(FILE, "utf8").replaceAll("\r\n", "\n");
} catch {
  // Primeira execução: o arquivo ainda não existe.
}
writeFileSync(FILE, text);

const dates = Object.keys(days);
console.log(
  `${dates.length} dias, de ${dates[0]} a ${dates.at(-1)}, e ${Object.keys(sorted).length} músicas.`,
);
console.log(previous === text ? "Nada mudou." : "Arquivo atualizado.");
for (const [date, masses] of incomplete)
  console.log(
    `Confira ${date}: ${masses.map(({ name, moments }) => `${name || "missa"} com ${moments.length} momentos`).join("; ")}`,
  );
