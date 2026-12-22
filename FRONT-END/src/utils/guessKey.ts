import { transposeKey } from "./chords";

const naturals: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

type Triad = { root: number; minor: boolean };

const triadOf = (chord: string): Triad | undefined => {
  const match = chord.match(/^([A-G])([#b]?)(m(?!aj))?/);
  if (!match) return undefined;
  const accidental = { "#": 1, b: -1 }[match[2]] ?? 0;
  return {
    root: (naturals[match[1]] + accidental + 12) % 12,
    minor: match[3] !== undefined,
  };
};

const nameOf = ({ root, minor }: Triad) => (minor ? "m" : "M") + root;

// Acordes de cada tom, contados em semitons a partir da tônica.
const majorScale = ["M0", "m2", "m4", "M5", "M7", "m9"];
const minorScale = ["m0", "M3", "m5", "m7", "M7", "M8", "M10"];

const fits = (chord: Triad, tonic: Triad) =>
  (tonic.minor ? minorScale : majorScale).includes(
    nameOf({ root: (chord.root - tonic.root + 12) % 12, minor: chord.minor }),
  );

// Escolhe o tom que explica mais acordes. Começar e terminar na tônica ajuda a decidir.
export const guessKey = (chords: string[]) => {
  const triads = chords.map(triadOf).filter((triad) => triad !== undefined);
  if (triads.length === 0) return undefined;

  const share = (test: (triad: Triad) => boolean) =>
    triads.filter(test).length / triads.length;
  const isSame = (a: Triad, b?: Triad) => b && nameOf(a) === nameOf(b);

  // Lá menor e Dó maior usam os mesmos acordes; o Mi maior é o sinal de Lá menor.
  const hasDominant = ({ root }: Triad) =>
    triads.some((triad) => !triad.minor && triad.root === (root + 7) % 12);

  let best: Triad = triads[0];
  let bestScore = -1;
  for (const tonic of triads) {
    const score =
      share((triad) => fits(triad, tonic)) +
      0.3 * share((triad) => isSame(triad, tonic) === true) +
      (tonic.minor && !hasDominant(tonic) ? -0.15 : 0) +
      (isSame(tonic, triads[0]) ? 0.1 : 0) +
      (isSame(tonic, triads.at(-1)) ? 0.15 : 0);
    if (score > bestScore) {
      best = tonic;
      bestScore = score;
    }
  }
  return transposeKey(best.minor ? "Cm" : "C", best.root);
};
