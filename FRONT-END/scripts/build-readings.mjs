// Gera public/readings/*.json com as leituras de cada celebração do ano litúrgico.
// Uso: npm run build-readings
//
// lectionary.json traz só as passagens de cada dia. O texto vem da Bíblia Figueiredo,
// edição Toma e Lê (CC BY 4.0), que segue a numeração da Vulgata. A tabela de
// numeração converte as passagens do Lecionário para ela.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const BIBLE =
  "https://raw.githubusercontent.com/revinsoftware/biblia-figueiredo/424a641bf23957e533a51e7cbf5df7134294afb0/json/biblia.json";
const NUMBERING =
  "https://raw.githubusercontent.com/Copenhagen-Alliance/versification-specification/master/versification-mappings/standard-mappings/vul.json";
const OUTPUT = new URL("../public/readings/", import.meta.url);
const PARAGRAPH = 380;

// abreviação no Lecionário: [código na Bíblia, nome na tela]
const BOOKS = {
  Gen: ["GEN", "Gênesis"],
  Exod: ["EXO", "Êxodo"],
  Lev: ["LEV", "Levítico"],
  Num: ["NUM", "Números"],
  Deut: ["DEU", "Deuteronômio"],
  Josh: ["JOS", "Josué"],
  Judg: ["JDG", "Juízes"],
  Ruth: ["RUT", "Rute"],
  "1 Sam": ["1SA", "1 Samuel"],
  "2 Sam": ["2SA", "2 Samuel"],
  "1 Kgs": ["1KI", "1 Reis"],
  "2 Kgs": ["2KI", "2 Reis"],
  "1 Chr": ["1CH", "1 Crônicas"],
  "2 Chr": ["2CH", "2 Crônicas"],
  Ezra: ["EZR", "Esdras"],
  Neh: ["NEH", "Neemias"],
  Tob: ["TOB", "Tobias"],
  Jdt: ["JDT", "Judite"],
  Esth: ["EST", "Ester"],
  "1 Macc": ["1MA", "1 Macabeus"],
  "2 Macc": ["2MA", "2 Macabeus"],
  Job: ["JOB", "Jó"],
  Ps: ["PSA", "Salmo"],
  Prov: ["PRO", "Provérbios"],
  Eccl: ["ECC", "Eclesiastes"],
  Cant: ["SNG", "Cântico dos Cânticos"],
  Wis: ["WIS", "Sabedoria"],
  Sir: ["SIR", "Eclesiástico"],
  Isa: ["ISA", "Isaías"],
  Jer: ["JER", "Jeremias"],
  Lam: ["LAM", "Lamentações"],
  Bar: ["BAR", "Baruc"],
  Ezek: ["EZK", "Ezequiel"],
  Dan: ["DAN", "Daniel"],
  Hos: ["HOS", "Oseias"],
  Joel: ["JOL", "Joel"],
  Amos: ["AMO", "Amós"],
  Obad: ["OBA", "Abdias"],
  Jonah: ["JON", "Jonas"],
  Mic: ["MIC", "Miqueias"],
  Nah: ["NAM", "Naum"],
  Hab: ["HAB", "Habacuc"],
  Zeph: ["ZEP", "Sofonias"],
  Hag: ["HAG", "Ageu"],
  Zech: ["ZEC", "Zacarias"],
  Mal: ["MAL", "Malaquias"],
  Matt: ["MAT", "Mateus"],
  Mark: ["MRK", "Marcos"],
  Luke: ["LUK", "Lucas"],
  John: ["JHN", "João"],
  Acts: ["ACT", "Atos dos Apóstolos"],
  Rom: ["ROM", "Romanos"],
  "1 Cor": ["1CO", "1 Coríntios"],
  "2 Cor": ["2CO", "2 Coríntios"],
  Gal: ["GAL", "Gálatas"],
  Eph: ["EPH", "Efésios"],
  Phil: ["PHP", "Filipenses"],
  Col: ["COL", "Colossenses"],
  "1 Thess": ["1TH", "1 Tessalonicenses"],
  "2 Thess": ["2TH", "2 Tessalonicenses"],
  "1 Tim": ["1TI", "1 Timóteo"],
  "2 Tim": ["2TI", "2 Timóteo"],
  Titus: ["TIT", "Tito"],
  Phlm: ["PHM", "Filêmon"],
  Heb: ["HEB", "Hebreus"],
  Jas: ["JAS", "Tiago"],
  "1 Pet": ["1PE", "1 Pedro"],
  "2 Pet": ["2PE", "2 Pedro"],
  "1 John": ["1JN", "1 João"],
  "2 John": ["2JN", "2 João"],
  "3 John": ["3JN", "3 João"],
  Jude: ["JUD", "Judas"],
  Rev: ["REV", "Apocalipse"],
};
const ONE_CHAPTER = new Set(["OBA", "PHM", "2JN", "3JN", "JUD"]);
// Nestes livros o Lecionário já segue a numeração da Vulgata.
const SAME_NUMBERING = new Set(["DAN", "JON", "TOB", "SIR", "EST"]);

const download = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${url} respondeu ${response.status}`);
  return response.json();
};

const [bible, numbering] = await Promise.all([
  download(BIBLE),
  download(NUMBERING),
]);
const lectionary = JSON.parse(
  readFileSync(new URL("lectionary.json", import.meta.url), "utf8"),
);

const verses = new Map();
for (const { livro, capitulos } of bible.livros)
  for (const { cap, versiculos } of capitulos)
    for (const { v, texto } of versiculos)
      verses.set(`${livro} ${cap}:${v}`, texto.trim());

const expand = (range) => {
  const [, book, chapter, from, to = from] = range.match(
    /^(\S+) (\d+):(\d+)(?:-(\d+))?$/,
  );
  return Array.from({ length: to - from + 1 }, (_, index) => [
    book,
    Number(chapter),
    Number(from) + index,
  ]);
};

// Um versículo do Lecionário pode corresponder a dois da Vulgata.
const converted = new Map();
for (const [vulgate, modern] of Object.entries(numbering.mappedVerses)) {
  const [from, to] = [expand(modern), expand(vulgate)];
  if (from.length !== to.length) continue;
  from.forEach((verse, index) => {
    const key = `${verse[0]} ${verse[1]}:${verse[2]}`;
    converted.set(key, [...(converted.get(key) ?? []), to[index]]);
  });
}

const toVulgate = (book, chapter, verse) => {
  if (book === "DAN" && chapter === 6)
    return [verse === 1 ? "DAN 5:31" : `DAN 6:${verse - 1}`];
  if (book === "ISA" && chapter === 8 && verse === 23) return ["ISA 9:1"];
  const found = SAME_NUMBERING.has(book)
    ? undefined
    : converted.get(`${book} ${chapter}:${verse}`);
  return (found ?? [[book, chapter, verse]]).map(([name, number, line]) => {
    // Esta edição recomeça a contagem nos dois salmos que a Vulgata divide.
    if (name === "PSA" && number === 115 && line >= 10) line -= 9;
    if (name === "PSA" && number === 147 && line >= 12) line -= 11;
    return `${name} ${number}:${line}`;
  });
};

const lastVerse = (book, chapter) => {
  for (let verse = 180; verse > 0; verse -= 1)
    if (toVulgate(book, chapter, verse).some((key) => verses.has(key)))
      return verse;
  throw new Error(`Capítulo não encontrado: ${book} ${chapter}`);
};

const splitReference = (reference) => {
  const abbreviation = Object.keys(BOOKS)
    .sort((a, b) => b.length - a.length)
    .find((name) => reference.startsWith(`${name} `));
  if (!abbreviation) throw new Error(`Livro desconhecido: ${reference}`);
  return [abbreviation, reference.slice(abbreviation.length + 1)];
};

// "2:1-4a, 8+10; 3:2" vira grupos de trechos [capítulo, versículo, até capítulo, até versículo].
const parsePassage = (book, passage) => {
  let chapter = ONE_CHAPTER.has(book) ? 1 : undefined;
  return passage.split(/[;,]/).map((group) =>
    group.split("+").map((piece) => {
      const match = piece
        .trim()
        .match(/^(?:(\d+):)?(\d+)[a-z]*(?:[–-](?:(\d+):)?(\d+)[a-z]*)?$/);
      if (!match) throw new Error(`Trecho inválido: ${piece} em ${passage}`);
      if (match[1]) chapter = Number(match[1]);
      if (!chapter) throw new Error(`Falta o capítulo: ${passage}`);
      const from = [chapter, Number(match[2])];
      if (match[3]) chapter = Number(match[3]);
      return [...from, chapter, Number(match[4] ?? match[2])];
    }),
  );
};

const PSALM_TITLE =
  /^(Salmo|Cântico|Oração|Louvor|Do mesmo Davi|De Davi|Aleluia|Alef|Na consumação|Quando se edificava|Contra Golias|Para Salomão)[^.]*\.\s*/;

const textOf = (key) => {
  let text = verses.get(key);
  if (text === undefined) throw new Error(`Versículo não encontrado: ${key}`);
  if (/^PSA \d+:1$/.test(key))
    while (PSALM_TITLE.test(text)) text = text.replace(PSALM_TITLE, "");
  return text;
};

const readPassage = (book, passage, isPsalm) => {
  const used = new Set();
  const blocks = [];
  for (const group of parsePassage(book, passage)) {
    let lines = [];
    for (const [fromChapter, fromVerse, toChapter, toVerse] of group)
      for (let chapter = fromChapter; chapter <= toChapter; chapter += 1) {
        const first = chapter === fromChapter ? fromVerse : 1;
        const last = chapter === toChapter ? toVerse : lastVerse(book, chapter);
        if (first > last) throw new Error(`Trecho vazio: ${book} ${passage}`);
        for (let verse = first; verse <= last; verse += 1)
          for (const key of toVulgate(book, chapter, verse)) {
            // "3a, 3b-4" cita duas vezes o mesmo versículo.
            if (used.has(key)) continue;
            used.add(key);
            const text = textOf(key);
            if (text) lines.push(text);
            // Leituras longas são quebradas no fim de uma frase.
            if (
              !isPsalm &&
              lines.join(" ").length > PARAGRAPH &&
              /[.!?]$/.test(text)
            ) {
              blocks.push(lines.join(" "));
              lines = [];
            }
          }
      }
    if (lines.length > 0) blocks.push(lines.join(isPsalm ? "\n" : " "));
  }
  return blocks;
};

const brazilian = (passage) =>
  passage
    .replaceAll(", ", ".")
    .replaceAll("+", ".")
    .replaceAll(":", ",")
    .replaceAll("; ", ";")
    .replaceAll(";", "; ");

// No Brasil, o salmo leva o número da liturgia e, entre parênteses, o das Bíblias atuais.
const psalmName = (passage) => {
  const [chapter] = passage.split(":");
  const [group] = parsePassage("PSA", passage);
  const [vulgate] = toVulgate("PSA", ...group[0]);
  const liturgical = vulgate.match(/ (\d+):/)[1];
  return `Salmo ${liturgical === chapter ? chapter : `${liturgical}(${chapter})`},${brazilian(passage.slice(chapter.length + 1))}`;
};

export const fileName = (celebration) =>
  celebration
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ªº]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

rmSync(OUTPUT, { recursive: true, force: true });
mkdirSync(OUTPUT, { recursive: true });
let size = 0;
for (const [celebration, passages] of Object.entries(lectionary)) {
  const readings = passages.map(([label, reference, shown]) => {
    const [abbreviation, passage] = splitReference(reference);
    const [book, name] = BOOKS[abbreviation];
    return {
      label,
      reference:
        shown ??
        (book === "PSA" ? psalmName(passage) : `${name} ${brazilian(passage)}`),
      blocks: readPassage(book, passage, label === "Salmo"),
    };
  });
  const content = JSON.stringify(readings);
  size += content.length;
  writeFileSync(
    new URL(`${fileName(celebration)}.json`, OUTPUT),
    content + "\n",
  );
}
console.log(
  `${Object.keys(lectionary).length} celebrações, ${(size / 1e6).toFixed(1)} MB.`,
);
