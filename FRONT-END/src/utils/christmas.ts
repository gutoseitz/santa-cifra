import { liturgicalDay } from "./liturgy";

const KEY = "santacifra:hide-crib";

// De 17 de dezembro, quando a Igreja começa a preparar de perto o Natal, até o Batismo do Senhor.
export const christmasPhase = (date: string) => {
  if (liturgicalDay(date).season === "Natal") return "born";
  const day = date.slice(5);
  return day >= "12-17" && day <= "12-24" ? "waiting" : undefined;
};

export const loadHidden = () => {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
};

export const saveHidden = (hidden: boolean) => {
  try {
    if (hidden) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Sem permissão para guardar, a escolha vale só até recarregar.
  }
};
