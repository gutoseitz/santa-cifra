import { liturgicalDay } from "./liturgy";

// Celebrações com leituras diferentes nos anos A, B e C.
const threeYearCycle = new Set([
  "Batismo do Senhor",
  "Sagrada Família de Jesus, Maria e José",
  "Domingo de Ramos e da Paixão do Senhor",
  "Sábado Santo",
  "Ascensão do Senhor",
  "Domingo de Pentecostes",
  "Santíssima Trindade",
  "Santíssimo Corpo e Sangue de Cristo",
  "Sagrado Coração de Jesus",
  "Transfiguração do Senhor",
  "Nosso Senhor Jesus Cristo, Rei do Universo",
]);

// Nome da celebração na tabela de leituras, scripts/lectionary.json.
const celebrationOf = (date: string) => {
  const { title, rank, weekday, sundayCycle, weekdayCycle } =
    liturgicalDay(date);
  // Na memória de um santo, as leituras são as do dia de semana.
  const name = rank === "Memória" && weekday ? weekday : title;
  if (threeYearCycle.has(name) || /^\d+º domingo /.test(name))
    return `${name}/${sundayCycle}`;
  if (rank && rank !== "Memória") return name;

  const [, month, day] = date.split("-").map(Number);
  if (month === 12 && day >= 17 && day <= 24) return `${day} de dezembro`;
  if (month === 1 && name.endsWith("do Tempo do Natal"))
    return `${day} de janeiro`;
  if (name.endsWith("semana do Tempo Comum")) return `${name}/${weekdayCycle}`;
  return name;
};

export const readingsFile = (date: string) =>
  celebrationOf(date)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ªº]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
