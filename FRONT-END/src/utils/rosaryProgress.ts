// Guarda onde a pessoa parou, para um terço interrompido continuar no mesmo dia.
const KEY = "santacifra:rosary";

export type RosaryProgress = { date: string; setId: string; step: number };

export const loadProgress = (date: string): RosaryProgress | undefined => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return saved?.date === date && Number.isInteger(saved.step)
      ? saved
      : undefined;
  } catch {
    return undefined;
  }
};

export const saveProgress = (progress?: RosaryProgress) => {
  try {
    if (progress) localStorage.setItem(KEY, JSON.stringify(progress));
    else localStorage.removeItem(KEY);
  } catch {
    // Sem espaço ou permissão, o terço funciona sem guardar o lugar.
  }
};
