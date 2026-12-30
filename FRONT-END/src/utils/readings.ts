import { useEffect, useState } from "react";
import { readingsFile } from "./lectionary";
import { addDays, todayIso } from "./liturgy";

// Todas as datas têm leituras em public/readings, com o texto da Bíblia Figueiredo.
// Perto de hoje, usamos o Evangelizo, que tem tradução mais atual e oferece este
// endereço para outros sites. Esse texto vai direto para o navegador, sem cópia nossa.
const SOURCE = "https://feed.evangelizo.org/v2/reader.php";
// O serviço só responde para datas próximas de hoje.
const DAYS_AROUND = 30;
const SOURCE_TIMEOUT = 8000;
const CACHE = "santacifra:readings2:";

export type Reading = {
  label: string;
  reference: string;
  // Parágrafos da leitura ou estrofes do salmo.
  blocks: string[];
};

export type DayReadings = {
  source: "evangelizo" | "figueiredo";
  readings: Reading[];
};

const parts = [
  { field: "reading_text1", label: "Primeira leitura" },
  { field: "reading_text2", label: "Salmo", verses: true },
  { field: "reading_text3", label: "Segunda leitura" },
  { field: "reading_gospel", label: "Evangelho" },
];

const isNearToday = (date: string) => {
  const today = todayIso();
  return (
    date >= addDays(today, -DAYS_AROUND) && date <= addDays(today, DAYS_AROUND)
  );
};

export const evangelizoPage = (date: string) =>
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

export const loadOwn = async (date: string): Promise<Reading[]> => {
  const response = await fetch(
    `${import.meta.env.BASE_URL}readings/${readingsFile(date)}.json`,
  );
  if (!response.ok) throw new Error("Leituras não encontradas.");
  return response.json();
};

const loadEvangelizo = async (date: string) => {
  const query = new URLSearchParams({
    date: date.replaceAll("-", ""),
    type: "xml",
    lang: "PT",
  });
  const response = await fetch(`${SOURCE}?${query}`, {
    signal: AbortSignal.timeout(SOURCE_TIMEOUT),
  });
  if (!response.ok) throw new Error(`Evangelizo respondeu ${response.status}`);
  return parseReadings(await response.text());
};

// Capítulo e primeiro versículo de uma leitura, para comparar as duas fontes.
const startOf = (readings: Reading[], label: string) =>
  readings
    .find((reading) => reading.label === label)
    ?.reference.match(/(\d+),\s*(\d+)/)
    ?.slice(1)
    .join();

const isSameMass = (own: Reading[], other: Reading[]) =>
  own.length <= other.length &&
  ["Primeira leitura", "Evangelho"].every(
    (label) => startOf(own, label) === startOf(other, label),
  );

const loadReadings = async (date: string): Promise<DayReadings> => {
  const ownRequest = loadOwn(date);
  if (isNearToday(date)) {
    try {
      const cached = sessionStorage.getItem(CACHE + date);
      if (cached) return JSON.parse(cached);
    } catch {
      // Sem armazenamento, busca de novo.
    }
    const [own, other] = await Promise.allSettled([
      ownRequest,
      loadEvangelizo(date),
    ]);
    if (own.status === "rejected") throw own.reason;
    // Quando Portugal usa outra festa ou leitura opcional, vale a do Brasil.
    if (other.status === "fulfilled" && isSameMass(own.value, other.value)) {
      const result: DayReadings = {
        source: "evangelizo",
        readings: other.value,
      };
      try {
        sessionStorage.setItem(CACHE + date, JSON.stringify(result));
      } catch {
        // A página funciona igual, só busca de novo na próxima vez.
      }
      return result;
    }
  }
  return { source: "figueiredo", readings: await ownRequest };
};

export const useReadings = (date: string) => {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    day?: DayReadings;
  }>();
  const key = `${date}/${attempt}`;

  useEffect(() => {
    let active = true;
    loadReadings(date).then(
      (day) => active && setResult({ key, day }),
      () => active && setResult({ key }),
    );
    return () => {
      active = false;
    };
  }, [date, key]);

  // Enquanto a data nova carrega, não mostra as leituras da anterior.
  const current = result?.key === key ? result : undefined;
  return {
    day: current?.day,
    failed: current !== undefined && !current.day,
    retry: () => setAttempt((value) => value + 1),
  };
};
