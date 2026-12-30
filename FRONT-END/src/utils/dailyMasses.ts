import dailySongs from "../data/dailySongs.json";
import { sameSong } from "../data/massChoices";
import { findRecording, type Recording } from "../data/recordings";
import { addDays, liturgicalDay, type LiturgicalDay } from "./liturgy";

type SavedMass = { name: string; url: string; moments: [string, string[]][] };

export type Mass = {
  name: string;
  url: string;
  day: LiturgicalDay;
  moments: { label: string; recordings: Recording[] }[];
};

const days = dailySongs.days as unknown as Record<string, SavedMass[]>;
const dates = Object.keys(days);

export const firstDailyDate = dates[0];
export const lastDailyDate = dates[dates.length - 1];

// No dia 24 de dezembro só a missa da manhã ainda é do Advento.
const massDay = (date: string, massName: string) =>
  liturgicalDay(
    date.endsWith("-12-24") && !massName.includes("manhã")
      ? addDays(date, 1)
      : date,
  );

export const dailyMasses = (date: string): Mass[] =>
  (days[date] ?? []).map(({ name, url, moments }) => ({
    name,
    url,
    day: massDay(date, name),
    moments: moments.map(([label, slugs]) => ({
      label,
      recordings: [
        ...new Set(slugs.map((slug) => sameSong[slug] ?? slug)),
      ].flatMap((slug) => findRecording(slug) ?? []),
    })),
  }));

export const allDailyMasses = () => dates.map(dailyMasses);
