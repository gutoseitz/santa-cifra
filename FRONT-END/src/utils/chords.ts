import type { Section } from "../data/songs";

const sharps = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
const flats = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const flatKeys = ["F", "Bb", "Eb", "Ab", "Db", "Dm", "Gm", "Cm", "Fm", "Bbm"];

// Aceita também extensões e baixo: Bm7(b5), A9, D/F#, G7M.
export const isChord = (text: string) =>
  /^[A-G][#b]?(maj|min|dim|aug|sus|add|[mM]|[º°ø+-]|[#b]?\d+|\([^)\s]*\)|\/[#b]?\d+[+-]?)*(\/[A-G][#b]?)?$/.test(
    text,
  );

const splitChord = (chord: string) => {
  const [, root, suffix] = chord.match(/^([A-G][#b]?)(.*)$/) ?? [];
  if (!root) throw new Error(`Acorde inválido: ${chord}`);
  const index = sharps.includes(root)
    ? sharps.indexOf(root)
    : flats.indexOf(root);
  return { index, suffix };
};

const shift = (chord: string, semitones: number, names: string[]): string => {
  const { index, suffix } = splitChord(chord);
  const shiftedSuffix = suffix.replace(
    /\/([A-G][#b]?)$/,
    (_, bass: string) => `/${shift(bass, semitones, names)}`,
  );
  return names[(((index + semitones) % 12) + 12) % 12] + shiftedSuffix;
};

export const transposeKey = (key: string, semitones: number) => {
  const flat = shift(key, semitones, flats);
  return flatKeys.includes(flat) ? flat : shift(key, semitones, sharps);
};

export const transposeChord = (
  chord: string,
  semitones: number,
  newKey: string,
) => shift(chord, semitones, flatKeys.includes(newKey) ? flats : sharps);

export type Segment = { chord?: string; text: string };

// Uma linha vira palavras, e cada palavra vira trechos com o acorde acima.
export const parseLine = (line: string): Segment[][] =>
  line.split(" ").map((word) =>
    [...word.matchAll(/\[([^\]]+)\]([^[]*)|([^[]+)/g)].map((match) => ({
      chord: match[1],
      text: match[2] ?? match[3] ?? "",
    })),
  );

export const songChords = (sections: Section[]) => {
  const lines = sections.flatMap((section) => section.lines).join("");
  return [
    ...new Set([...lines.matchAll(/\[([^\]]+)\]/g)].map((match) => match[1])),
  ];
};

// Casas da corda mais grave para a mais aguda. null é corda que não toca.
export type Shape = (number | null)[];

const openShapes: Record<string, Shape> = {
  C: [null, 3, 2, 0, 1, 0],
  D: [null, null, 0, 2, 3, 2],
  E: [0, 2, 2, 1, 0, 0],
  G: [3, 2, 0, 0, 0, 3],
  A: [null, 0, 2, 2, 2, 0],
  Am: [null, 0, 2, 2, 1, 0],
  Dm: [null, null, 0, 2, 3, 1],
  Em: [0, 2, 2, 0, 0, 0],
  A7: [null, 0, 2, 0, 2, 0],
  B7: [null, 2, 1, 2, 0, 2],
  C7: [null, 3, 2, 3, 1, 0],
  D7: [null, null, 0, 2, 1, 2],
  E7: [0, 2, 0, 1, 0, 0],
  G7: [3, 2, 0, 0, 0, 1],
  "D/F#": [2, null, 0, 2, 3, 2],
  "G/B": [null, 2, 0, 0, 3, 3],
  "A/C#": [null, 4, 2, 2, 2, null],
  "C/E": [0, 3, 2, 0, 1, 0],
  "C/G": [3, 3, 2, 0, 1, 0],
  "E/G#": [4, null, 2, 4, 5, null],
  "Am/G": [3, 0, 2, 2, 1, 0],
};

const barreShapes: Record<string, { e: Shape; a: Shape }> = {
  "": { e: [0, 2, 2, 1, 0, 0], a: [null, 0, 2, 2, 2, 0] },
  m: { e: [0, 2, 2, 0, 0, 0], a: [null, 0, 2, 2, 1, 0] },
  "7": { e: [0, 2, 0, 1, 0, 0], a: [null, 0, 2, 0, 2, 0] },
  m7: { e: [0, 2, 0, 0, 0, 0], a: [null, 0, 2, 0, 1, 0] },
};

// Desenhos feitos só a partir da forma de Lá.
const aShapes: Record<string, Shape> = {
  "4": [null, 0, 2, 2, 3, 0],
  "5": [null, 0, 2, 2, null, null],
  "9": [null, 0, 2, 2, 0, 0],
  "7M": [null, 0, 2, 1, 2, 0],
};
const suffixNames: Record<string, string> = {
  sus: "4",
  sus4: "4",
  sus2: "9",
  add9: "9",
  maj7: "7M",
  M7: "7M",
};

export const chordShape = (
  chord: string,
): { frets: Shape; barre?: number } | undefined => {
  if (openShapes[chord]) return { frets: openShapes[chord] };

  const { index, suffix } = splitChord(chord);
  const aShape = aShapes[suffixNames[suffix] ?? suffix];
  if (aShape) {
    const barre = (index - 9 + 12) % 12;
    return {
      frets: aShape.map((fret) => (fret === null ? null : fret + barre)),
      barre: barre || undefined,
    };
  }

  const shapes = barreShapes[suffix];
  if (!shapes) return undefined;

  const eFret = (index - 4 + 12) % 12 || 12;
  const aFret = (index - 9 + 12) % 12 || 12;
  const barre = Math.min(eFret, aFret);
  const shape = eFret < aFret ? shapes.e : shapes.a;
  return {
    frets: shape.map((fret) => (fret === null ? null : fret + barre)),
    barre,
  };
};
