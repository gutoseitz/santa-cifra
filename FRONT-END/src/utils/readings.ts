import { useEffect, useState } from "react";
import { addDays, todayIso } from "./liturgy";

// O Evangelizo oferece este endereço para mostrar as leituras em outros sites.
// O texto vai direto dele para o navegador e não é guardado no projeto nem na API.
const SOURCE = "https://feed.evangelizo.org/v2/reader.php";
// O serviço só responde para datas próximas de hoje.
const DAYS_AROUND = 30;
const CACHE = "santacifra:readings:";

export type Reading = {
  label: string;
  reference: string;
  // Parágrafos da leitura ou estrofes do salmo.
  blocks: string[];
};

const parts = [
  { field: "reading_text1", label: "Primeira leitura" },
  { field: "reading_text2", label: "Salmo", verses: true },
  { field: "reading_text3", label: "Segunda leitura" },
  { field: "reading_gospel", label: "Evangelho" },
];

export const hasReadings = (date: string) => {
  const today = todayIso();
  return (
    date >= addDays(today, -DAYS_AROUND) && date <= addDays(today, DAYS_AROUND)
  );
};

export const readingsSource = (date: string) =>
  `https://evangelhoquotidiano.org/PT/gospel/${date}`;

const parseReadings = (xml: string): Reading[] => {
  const page = new DOMParser().parseFromString(xml, "application/xml");
  const textOf = (field: string) =>
    (page.querySelector(field)?.textContent ?? "")
      .replace(/<[^>]*>/g, "")
      .replace(/\r/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .trim();

  return parts.flatMap(({ field, label, verses }) => {
    const text = textOf(field);
    if (!text) return [];
    return {
      label,
      reference: textOf(`${field}_lt`).replace(/\.$/, ""),
      blocks: text
        .split(verses ? /\n{2,}/ : /\n+/)
        .map((block) => block.trim())
        .filter(Boolean),
    };
  });
};

const loadReadings = async (date: string): Promise<Reading[]> => {
  try {
    const cached = sessionStorage.getItem(CACHE + date);
    if (cached) return JSON.parse(cached);
  } catch {
    // Sem armazenamento, busca de novo.
  }

  const query = new URLSearchParams({
    date: date.replaceAll("-", ""),
    type: "xml",
    lang: "PT",
  });
  const response = await fetch(`${SOURCE}?${query}`, {
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Evangelizo respondeu ${response.status}`);
  const readings = parseReadings(await response.text());
  if (!readings.some(({ label }) => label === "Evangelho"))
    throw new Error("As leituras vieram incompletas.");

  try {
    sessionStorage.setItem(CACHE + date, JSON.stringify(readings));
  } catch {
    // A página funciona igual, só busca de novo na próxima vez.
  }
  return readings;
};

export const useReadings = (date: string) => {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    readings?: Reading[];
  }>();
  const key = `${date}/${attempt}`;

  useEffect(() => {
    let active = true;
    loadReadings(date).then(
      (readings) => active && setResult({ key, readings }),
      () => active && setResult({ key }),
    );
    return () => {
      active = false;
    };
  }, [date, key]);

  // Enquanto a data nova carrega, não mostra as leituras da anterior.
  const current = result?.key === key ? result : undefined;
  return {
    readings: current?.readings,
    failed: current !== undefined && !current.readings,
    retry: () => setAttempt((value) => value + 1),
  };
};
