export type GuitarString = {
  number: number;
  name: string;
  letter: string;
  frequency: number;
};

// Afinação padrão, da corda mais grave para a mais aguda, com o Lá em 440 Hz.
export const guitarStrings: GuitarString[] = [
  { number: 6, name: "Mi grave", letter: "E", frequency: 82.407 },
  { number: 5, name: "Lá", letter: "A", frequency: 110 },
  { number: 4, name: "Ré", letter: "D", frequency: 146.832 },
  { number: 3, name: "Sol", letter: "G", frequency: 195.998 },
  { number: 2, name: "Si", letter: "B", frequency: 246.942 },
  { number: 1, name: "Mi agudo", letter: "E", frequency: 329.628 },
];

// Um semitom tem 100 cents. Diferenças de até 5 quase não se percebem.
export const IN_TUNE_CENTS = 5;

export const centsFrom = (frequency: number, target: number) =>
  1200 * Math.log2(frequency / target);

export const nearestString = (frequency: number) =>
  guitarStrings.reduce((best, string) =>
    Math.abs(centsFrom(frequency, string.frequency)) <
    Math.abs(centsFrom(frequency, best.frequency))
      ? string
      : best,
  );

export const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
