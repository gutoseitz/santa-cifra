import { useEffect, useState } from "react";
import dailySongs from "../data/dailySongs.json";
import { findRecording } from "../data/recordings";
import { liturgicalDay } from "./liturgy";
import { psalmSections, seasonTones } from "./psalmSheet";
import { loadOwn, type Reading } from "./readings";

type Days = Record<string, { moments: [string, string[]][] }[]>;

// "Salmo 95 (96) - …" vira "95" e "Salmo Lucas 1: …" vira "Lucas 1".
const psalmNumber = (title: string) =>
  title.match(/^(?:Salmo (?=Lucas))?(?:Salmo )?((?:Lucas )?\d+)/)?.[1];

const add = (map: Map<string, string[]>, key: string, date: string) => {
  const dates = map.get(key) ?? [];
  if (!dates.includes(date)) map.set(key, [...dates, date]);
};

// Datas em que cada música de salmo é sugerida, para achar o texto da missa certa.
const bySlug = new Map<string, string[]>();
const byNumber = new Map<string, string[]>();
for (const [date, masses] of Object.entries(dailySongs.days as unknown as Days))
  for (const { moments } of masses)
    for (const [label, slugs] of moments)
      if (label === "Salmo")
        for (const slug of slugs) {
          add(bySlug, slug, date);
          const number = psalmNumber(findRecording(slug)?.title ?? "");
          if (number) add(byNumber, number, date);
        }

const isPsalm = (title: string) => /^Salmo /.test(title);

const psalmDates = (slug: string) => {
  const title = findRecording(slug)?.title ?? "";
  const number = isPsalm(title) && psalmNumber(title);
  if (!number) return { number: "", dates: [] };
  // Sem data que sirva, vale o mesmo salmo cantado em outro dia.
  const dates = [...(bySlug.get(slug) ?? []), ...(byNumber.get(number) ?? [])];
  return { number, dates: [...new Set(dates)] };
};

export const hasPsalmSheet = (slug: string) =>
  psalmDates(slug).dates.length > 0;

export type DayPsalm = { date: string; psalm: Reading };

export const findPsalm = async (
  slug: string,
): Promise<DayPsalm | undefined> => {
  const { number, dates } = psalmDates(slug);
  for (const date of dates) {
    const psalm = (await loadOwn(date)).find(({ label }) => label === "Salmo");
    if (psalm && psalmNumber(psalm.reference) === number)
      return { date, psalm };
  }
  return undefined;
};

export const psalmSheet = ({ date, psalm }: DayPsalm) => {
  const tone = seasonTones[liturgicalDay(date).season];
  return { key: tone.key, sections: psalmSections(psalm.blocks, tone) };
};

export const usePsalm = (slug: string) => {
  const [found, setFound] = useState<DayPsalm>();
  const [loading, setLoading] = useState(() => hasPsalmSheet(slug));
  useEffect(() => {
    if (!hasPsalmSheet(slug)) return;
    let active = true;
    findPsalm(slug).then(
      (day) => {
        if (!active) return;
        setFound(day);
        setLoading(false);
      },
      // Sem o texto, a página continua oferecendo colar a cifra.
      () => active && setLoading(false),
    );
    return () => {
      active = false;
    };
  }, [slug]);
  return { found, loading };
};
