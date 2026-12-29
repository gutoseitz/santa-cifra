// Calcula a posição no violão a partir das notas do acorde.
import type { Shape } from "./guitarShapes";

export const openStrings = [4, 9, 2, 7, 11, 4];
const FRET_SPAN = 3;
const LAST_FRET = 9;

type Tones = { all: Set<number>; required: Set<number> };

// Notas contadas em semitons a partir da fundamental.
export const chordTones = (suffix: string): Tones | undefined => {
  let third: number | undefined = 4;
  let fifth = 7;
  const extras = new Set<number>();
  let rest = suffix;
  const take = (pattern: RegExp) => {
    const found = pattern.test(rest);
    if (found) rest = rest.replace(pattern, " ");
    return found;
  };

  if (take(/^(dim|[º°0])7?/)) {
    third = 3;
    fifth = 6;
    extras.add(9);
  } else if (take(/^ø7?/)) {
    third = 3;
    fifth = 6;
    extras.add(10);
  } else if (take(/^(min|m(?!aj))/)) third = 3;

  // No Brasil, 7+ é a sétima maior.
  if (take(/maj7|7M|M7|7\+|7m/)) extras.add(11);
  if (take(/sus2/)) {
    third = undefined;
    extras.add(2);
  }
  if (take(/sus4?/)) {
    third = undefined;
    extras.add(5);
  }
  if (take(/b5|5-/)) fifth = 6;
  if (take(/#5|5\+|aug|^\+/)) fifth = 8;
  if (take(/b9|9-/)) extras.add(1);
  if (take(/#9|9\+/)) extras.add(3);
  if (take(/#11|11\+|#4/)) extras.add(6);
  if (take(/b13|13-|b6|6-/)) extras.add(8);
  if (take(/13/)) extras.add(9);
  // No violão, a quarta entra no lugar da terça maior.
  if (take(/11|4/)) {
    if (third === 4) third = undefined;
    extras.add(5);
  }
  if (take(/(add)?9|add2|2/)) extras.add(2);
  if (take(/7/)) extras.add(10);
  if (take(/6/)) extras.add(9);
  if (take(/5/) && extras.size === 0) third = undefined;
  // Melhor não desenhar do que desenhar errado.
  if (/[^\s()/]/.test(rest)) return undefined;

  const all = new Set([0, fifth, ...extras]);
  if (third !== undefined) all.add(third);
  const required = new Set(all);
  // Com quatro notas ou mais, a quinta justa pode faltar.
  if (fifth === 7 && all.size > 3) required.delete(7);
  return { all, required };
};

export const barreOf = (frets: Shape) => {
  const pressed = frets.filter((fret): fret is number => Boolean(fret));
  const lowest = Math.min(...pressed);
  const first = frets.findIndex((fret) => fret !== null);
  const covered = frets.slice(first).every((fret) => fret && fret >= lowest);
  const count = pressed.filter((fret) => fret === lowest).length;
  return covered && count > 1 ? lowest : undefined;
};

const difficulty = (frets: Shape) => {
  const pressed = frets.filter((fret): fret is number => Boolean(fret));
  const barre = barreOf(frets);
  const fingers = barre
    ? 1 + pressed.filter((fret) => fret > barre).length
    : pressed.length;
  if (fingers > 4) return Infinity;

  const highest = Math.max(0, ...pressed);
  const lowest = pressed.length > 0 ? Math.min(...pressed) : 0;
  const first = frets.findIndex((fret) => fret !== null);
  const last = frets.findLastIndex((fret) => fret !== null);
  const skipped = frets.slice(first, last).filter((f) => f === null).length;
  const open = frets.filter((fret) => fret === 0).length;
  const sounding = frets.filter((fret) => fret !== null).length;
  return (
    fingers +
    // Com menos de quatro cordas o acorde fica vazio.
    Math.max(0, 4 - sounding) * 5 +
    lowest +
    (highest - lowest) +
    (barre ? 1.5 : 0) +
    skipped * 3 +
    (5 - last) * 1.5 +
    first * 2 +
    // Corda solta no meio do braço soa longe das outras notas.
    (highest > 4 ? open * 2 : 0)
  );
};

type Wanted = { root: number; bass: number; tones: Tones };

export const findShape = ({ root, bass, tones }: Wanted) => {
  const allowed = new Set([...tones.all].map((tone) => (root + tone) % 12));
  const required = [...tones.required].map((tone) => (root + tone) % 12);
  allowed.add(bass);
  let best: Shape | undefined;
  let bestScore = Infinity;

  const visit = (frets: Shape, start: number) => {
    if (frets.length === openStrings.length) {
      const notes = frets.flatMap((fret, string) =>
        fret === null ? [] : [(openStrings[string] + fret) % 12],
      );
      if (notes.length < 3 && required.length > 2) return;
      if (!required.every((note) => notes.includes(note))) return;
      if (!notes.includes(bass)) return;
      const score = difficulty(frets);
      if (score < bestScore) {
        best = frets;
        bestScore = score;
      }
      return;
    }
    const isFirst = frets.every((fret) => fret === null);
    const options = [0];
    for (let fret = start; fret <= start + FRET_SPAN; fret += 1)
      options.push(fret);
    visit([...frets, null], start);
    for (const fret of options) {
      const note = (openStrings[frets.length] + fret) % 12;
      // A corda mais grave que toca é o baixo.
      if (isFirst ? note === bass : allowed.has(note))
        visit([...frets, fret], start);
    }
  };
  for (let start = 1; start <= LAST_FRET; start += 1) visit([], start);

  return best;
};
