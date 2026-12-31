// Ajuda a completar as cifras das músicas sugeridas para as missas.
//   npm run sheets -- list    lista o que falta e cria um txt por música
//   npm run sheets -- import  junta os txt preenchidos em um arquivo para /saved
// As cifras ficam fora do projeto, para não irem ao GitHub por engano.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    folder: {
      type: "string",
      default: join(homedir(), "Downloads/cifras-txt"),
    },
    backup: { type: "string" },
    days: { type: "string", default: "30" },
  },
});
const folder = resolve(options.folder);
const outputPath = join(folder, "santacifra-importar.json");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const readData = (name) =>
  readFileSync(new URL(`../src/data/${name}`, import.meta.url), "utf8");

const { songs, days } = JSON.parse(readData("dailySongs.json"));
const songbook = JSON.parse(readData("songbook.json"));
const catalog = { ...songbook, ...songs };
// Músicas que o próprio site já traz com cifra.
const builtIn = new Set(
  [...readData("songs.ts").matchAll(/^\s*slug: "([^"]+)"/gm)].map((m) => m[1]),
);

const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLowerCase()
    .trim();

// As mesmas linhas de título e autor que o site lê em sheetHeader.ts.
const readHeader = (text) => {
  const lines = text
    .replace(/^\ufeff/, "")
    .replace(/\r/g, "")
    .split("\n");
  let title = "";
  let artist = "";
  let index = 0;
  for (; index < lines.length; index += 1) {
    if (!lines[index].trim()) continue;
    // Aceita o campo vazio, como nos arquivos criados por "list".
    const match = lines[index].match(
      /^\s*(t[ií]tulo|autor(?:ia|es)?)\s*:\s*(.*?)\s*$/i,
    );
    if (!match) break;
    if (match[1].toLowerCase().startsWith("t")) title = match[2];
    else artist = match[2];
  }
  return { title, artist, body: lines.slice(index).join("\n").trimEnd() };
};

const withHeader = (title, artist, body) =>
  [`Título: ${title}`, ...(artist ? [`Autor: ${artist}`] : []), "", body].join(
    "\n",
  );

// Só abre a busca no navegador: a pessoa escolhe a versão e copia a cifra.
const searchLink = (title, artist) =>
  `https://www.google.com/search?${new URLSearchParams({ q: `cifra "${title}" ${artist}`.trim() })}`;

const list = () => {
  const period = Number(options.days);
  if (!Number.isInteger(period) || period < 1)
    throw new Error("Use um número de dias, como --days 30.");
  const iso = (date) => date.toLocaleDateString("sv-SE");
  const end = new Date();
  end.setDate(end.getDate() + period - 1);
  const [first, last] = [iso(new Date()), iso(end)];

  const saved = options.backup ? readJson(resolve(options.backup)).sheets : {};
  const savedTitles = new Set(
    Object.entries(saved).map(([slug, text]) =>
      normalize(readHeader(text).title || catalog[slug]?.[0] || slug),
    ),
  );

  const found = new Map();
  for (const [date, masses] of Object.entries(days)) {
    if (date < first || date > last) continue;
    for (const [moment, slugs] of masses.flatMap((mass) => mass.moments)) {
      // Os salmos já têm cifra própria no site.
      if (/^salmo/i.test(moment)) continue;
      for (const slug of slugs) {
        if (!songs[slug] || builtIn.has(slug) || saved[slug]) continue;
        const item = found.get(slug) ?? {
          slug,
          dates: new Set(),
          moments: new Set(),
        };
        item.dates.add(date);
        item.moments.add(moment);
        found.set(slug, item);
      }
    }
  }
  // As que servem para mais dias vêm primeiro.
  const missing = [...found.values()].sort(
    (a, b) =>
      b.dates.size - a.dates.size ||
      [...a.dates][0].localeCompare([...b.dates][0]),
  );

  mkdirSync(folder, { recursive: true });
  let created = 0;
  for (const { slug } of missing) {
    const path = join(folder, `${slug}.txt`);
    if (existsSync(path)) continue;
    writeFileSync(path, withHeader(...songs[slug], ""));
    created += 1;
  }

  const cell = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const rows = missing.map(({ slug, dates, moments }) => [
    songs[slug][0],
    songs[slug][1],
    dates.size,
    [...dates][0],
    [...moments].join(", "),
    savedTitles.has(normalize(songs[slug][0])) ? "sim" : "",
    `${slug}.txt`,
    searchLink(...songs[slug]),
  ]);
  const header = [
    "Música",
    "Artista",
    "Dias",
    "Primeiro dia",
    "Momentos",
    "Mesmo título no backup",
    "Arquivo",
    "Buscar cifra",
  ];
  // O BOM faz o Excel ler os acentos.
  writeFileSync(
    join(folder, "lista.csv"),
    "\ufeff" +
      [header, ...rows].map((row) => row.map(cell).join(";")).join("\n") +
      "\n",
  );

  console.log(`${missing.length} músicas sem cifra entre ${first} e ${last}.`);
  if (options.backup)
    console.log(
      `${rows.filter((row) => row[5]).length} têm o mesmo título de uma cifra do backup.`,
    );
  console.log(`${created} arquivos txt criados em ${folder}`);
};

// Pelo nome do arquivo ou, se ele não for do site, pelo título e pelo autor.
const findSlug = (name, title, artist) => {
  if (catalog[name]) return name;
  const matches = Object.entries(catalog).filter(
    ([, song]) =>
      normalize(song[0]) === normalize(title) &&
      artist &&
      normalize(song[1]) === normalize(artist),
  );
  if (matches.length === 1) return matches[0][0];
  // Sem certeza fica com código próprio, e o site pergunta ao restaurar.
  return normalize(`${title} ${artist}`).replaceAll(" ", "-");
};

const importSheets = () => {
  const sheets = {};
  const empty = [];
  const repeated = [];
  for (const file of readdirSync(folder).sort()) {
    if (!file.toLowerCase().endsWith(".txt")) continue;
    const name = basename(file, file.slice(-4)).normalize("NFC");
    const header = readHeader(readFileSync(join(folder, file), "utf8"));
    if (!header.body.trim()) {
      empty.push(file);
      continue;
    }
    const title = header.title || catalog[name]?.[0] || name;
    const artist = header.artist || catalog[name]?.[1] || "";
    const slug = findSlug(name, title, artist);
    if (sheets[slug]) {
      repeated.push(file);
      continue;
    }
    sheets[slug] = withHeader(title, artist, header.body);
  }

  const count = Object.keys(sheets).length;
  console.log(`${count} cifras prontas, ${empty.length} txt ainda vazios.`);
  if (repeated.length > 0)
    console.log(`Repetidas, ficaram de fora: ${repeated.join(", ")}`);
  if (count === 0) return;
  writeFileSync(
    outputPath,
    JSON.stringify({ type: "santacifra-cifras", version: 1, sheets }, null, 2),
  );
  console.log(`Abra /saved no site e restaure o arquivo ${outputPath}`);
};

const commands = { list, import: importSheets };
const command = commands[positionals[0]];
if (!command) {
  console.error("Use: npm run sheets -- list | import");
  process.exit(1);
}
command();
