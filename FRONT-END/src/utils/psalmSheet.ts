import type { Section } from "../data/songs";
import type { Season } from "./liturgy";

// Acordes simples, feitos para este site. Cada metade do verso começa num acorde
// e muda para o seguinte na última sílaba forte.
export type Tone = {
  key: string;
  // Começo e fim da primeira metade; começo e fim da segunda.
  chords: [string, string, string, string];
};

const serene: Tone = { key: "C", chords: ["C", "F", "G", "C"] };
const penitent: Tone = { key: "Am", chords: ["Am", "Dm", "E7", "Am"] };
const joyful: Tone = { key: "D", chords: ["D", "A", "G", "D"] };
const expectant: Tone = { key: "Em", chords: ["Em", "D", "C", "Em"] };

export const seasonTones: Record<Season, Tone> = {
  Advento: expectant,
  Natal: joyful,
  "Tempo Comum": serene,
  Quaresma: penitent,
  "Tríduo Pascal": penitent,
  Páscoa: joyful,
};

const VOWELS = "aeiouáéíóúâêôàãõü";
const isVowel = (letter = "") => letter !== "" && VOWELS.includes(letter);
const CLUSTER = /^([bcdfgptv][rl]|[cln]h|[qg]u)$/;
const CLITIC = /^(me|te|se|nos|vos|lhes?|[oa]s?|l[oa]s?|n[oa]s?)$/;

type Nucleus = { start: number; text: string };

// Vogais que formam o centro de cada sílaba, com os ditongos juntos.
const nucleiOf = (word: string) => {
  const nuclei: Nucleus[] = [];
  for (let i = 0; i < word.length; i += 1) {
    if (!isVowel(word[i])) continue;
    // Em "quando" e "guerra", o u acompanha a consoante.
    if (word[i] === "u" && /[qg]/.test(word[i - 1]) && isVowel(word[i + 1]))
      continue;
    const pair = word.slice(i, i + 2);
    const isDiphthong =
      /^([aeoáéóâêôu]i|[aeoiáéóâêôí]u|ão|ãe|õe)$/.test(pair) &&
      // "Ainda" e "Raul" separam as vogais.
      !/^(n[^h]|[lrmz]($|[^aeiou]))/.test(word.slice(i + 2));
    nuclei.push({ start: i, text: isDiphthong ? pair : word[i] });
    if (isDiphthong) i += 1;
  }
  return nuclei;
};

const stressedNucleus = (word: string) => {
  const nuclei = nucleiOf(word);
  const marked =
    nuclei.find(({ text }) => /[áéíóúâêô]/.test(text)) ??
    nuclei.findLast(({ text }) => /[ãõ]/.test(text));
  if (marked) return marked;
  const last = nuclei.at(-1);
  const isPenult =
    /[^aeiou]?([aeo]s?|[ae]m|ens)$/.test(word) &&
    /^[aeo]$/.test(last?.text ?? "");
  return (isPenult && nuclei.at(-2)) || last;
};

// Posição em que começa a sílaba forte da palavra.
export const stressStart = (original: string) => {
  const word = original.toLowerCase();
  const parts = word.split("-");
  // Em "livra-nos", o acento está no verbo; em "encher-me-ás", na última parte.
  let chosen = parts.length - 1;
  while (chosen > 0 && CLITIC.test(parts[chosen])) chosen -= 1;
  const offset = parts.slice(0, chosen).join("-").length + (chosen > 0 ? 1 : 0);
  const part = parts[chosen];
  const nucleus = stressedNucleus(part);
  if (!nucleus) return offset;
  const before = part.slice(0, nucleus.start);
  if (![...before].some(isVowel)) return offset;
  if (isVowel(before.at(-1)) && !/[qg]u$/.test(before)) {
    return offset + nucleus.start;
  }
  const onset = CLUSTER.test(before.slice(-2)) ? 2 : 1;
  return offset + nucleus.start - onset;
};

const LONG_PHRASE = 90;
const wordChar = /[\p{L}-]+/gu;

// Divide a frase na vírgula mais perto do meio, se houver uma razoável.
const halve = (phrase: string): string[] => {
  const cuts = [...phrase.matchAll(/, /g)]
    .map(({ index }) => index + 1)
    .filter((cut) => cut >= 12 && phrase.length - cut >= 12)
    .sort(
      (a, b) =>
        Math.abs(a - phrase.length / 2) - Math.abs(b - phrase.length / 2),
    );
  return cuts.length > 0
    ? [phrase.slice(0, cuts[0]), phrase.slice(cuts[0] + 1)]
    : [phrase];
};

const splitLong = (phrase: string): string[] => {
  if (phrase.length <= LONG_PHRASE) return [phrase];
  const halves = halve(phrase);
  return halves.length > 1 ? halves.flatMap(splitLong) : halves;
};

export const phrasesOf = (verse: string) => {
  const phrases = verse
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[:;.?!]) /)
    .flatMap(splitLong);
  if (phrases.length % 2 === 0) return phrases;
  // Com número ímpar, a frase mais longa que tiver vírgula vira duas.
  const candidates = phrases
    .map((phrase, index) => ({ index, halves: halve(phrase) }))
    .filter(({ halves }) => halves.length > 1)
    .sort((a, b) => phrases[b.index].length - phrases[a.index].length);
  return candidates.length > 0
    ? phrases.toSpliced(candidates[0].index, 1, ...candidates[0].halves)
    : phrases;
};

const withChords = (phrase: string, start: string, end: string) => {
  const last = [...phrase.matchAll(wordChar)].at(-1);
  const accent = last ? last.index + stressStart(last[0]) : 0;
  return accent > 0
    ? `[${start}]${phrase.slice(0, accent)}[${end}]${phrase.slice(accent)}`
    : `[${end}]${phrase}`;
};

const verseLines = (verse: string, { chords }: Tone) => {
  const phrases = phrasesOf(verse);
  return phrases.map((phrase, index) => {
    // A última frase sempre fecha o tom, mesmo que sobre sozinha.
    const isSecond = index % 2 === 1 || index === phrases.length - 1;
    return isSecond
      ? withChords(phrase, chords[2], chords[3])
      : withChords(phrase, chords[0], chords[1]);
  });
};

export const psalmSections = (blocks: string[], tone: Tone): Section[] =>
  blocks.map((block, index) => ({
    label: `Estrofe ${index + 1}`,
    lines: block.split("\n").flatMap((verse) => verseLines(verse, tone)),
  }));

// "Salmo 50(51),3-4.5-6" vira "Salmo 50(51)"; os cânticos vêm de outros livros.
export const psalmTitle = (reference: string) => {
  const place = reference.split(",")[0].trim();
  return /^salmo/i.test(place) ? place : `Cântico de ${place}`;
};
