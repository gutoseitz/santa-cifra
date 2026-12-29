import type { Section } from "../data/songs";
import { barreOf, chordTones, findShape, openStrings } from "./findShape";
import { movableForms, openShapes, type Shape } from "./guitarShapes";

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

// Nomes raros da mesma nota: E# soa como F.
const rareNames: Record<string, string> = {
  "E#": "F",
  "B#": "C",
  Cb: "B",
  Fb: "E",
};

const splitChord = (chord: string) => {
  const [, root, suffix] = chord.match(/^([A-G][#b]?)(.*)$/) ?? [];
  if (!root) throw new Error(`Acorde inválido: ${chord}`);
  const name = rareNames[root] ?? root;
  const index = sharps.includes(name)
    ? sharps.indexOf(name)
    : flats.indexOf(name);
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

type Position = { frets: Shape; barre?: number };

// Fundamental, baixo e notas. Nomes diferentes do mesmo acorde ficam iguais.
const readChord = (chord: string) => {
  const [, upper, bassName] = chord.match(/^(.*?)(?:\/([A-G][#b]?))?$/) ?? [];
  const { index: root, suffix } = splitChord(upper);
  const tones = chordTones(suffix);
  const bass = bassName ? splitChord(bassName).index : root;
  return tones && { root, bass, tones };
};

type Chord = NonNullable<ReturnType<typeof readChord>>;

const kindOf = ({ root, bass, tones }: Chord) =>
  `${[...tones.all].sort((a, b) => a - b).join(" ")}/${(bass - root + 12) % 12}`;

const keyed = <Value>(
  entries: [string, Value][],
  keyOf: (chord: Chord) => string,
) =>
  new Map(
    entries.flatMap(([name, value]) => {
      const chord = readChord(name);
      return chord ? [[keyOf(chord), value] as const] : [];
    }),
  );

const openKey = (chord: Chord) => `${chord.root} ${kindOf(chord)}`;
const open = keyed(Object.entries(openShapes), openKey);
const movable = keyed(movableForms, kindOf);

const highest = (frets: Shape) => Math.max(...frets.map((fret) => fret ?? 0));

const movedShape = (chord: Chord) => {
  const shapes = (movable.get(kindOf(chord)) ?? []).map(({ string, shape }) => {
    const base = (chord.bass - openStrings[string] + 12) % 12;
    const lowest = Math.min(...shape.map((fret) => fret ?? 0));
    const start = base + lowest < 0 ? base + 12 : base;
    return shape.map((fret) => (fret === null ? null : fret + start));
  });
  return shapes.sort((one, other) => highest(one) - highest(other)).at(0);
};

const positions = new Map<string, Position | undefined>();

export const chordShape = (name: string) => {
  if (!positions.has(name)) {
    const chord = readChord(name);
    // Primeiro as posições usuais; o cálculo fica para os acordes raros.
    const frets =
      chord &&
      (open.get(openKey(chord)) ?? movedShape(chord) ?? findShape(chord));
    positions.set(name, frets && { frets, barre: barreOf(frets) });
  }
  return positions.get(name);
};
