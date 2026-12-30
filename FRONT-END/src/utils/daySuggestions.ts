import { findRecording, type Recording } from "../data/recordings";
import {
  extras,
  type Period,
  publishedSongs,
  sameSong,
  wellKnown,
} from "../data/massChoices";
import { dailyMasses, type Mass } from "./dailyMasses";
import type { LiturgicalDay } from "./liturgy";
import { momentOrder } from "./massMoments";
import { usePublishedSlugs } from "./publishedSheets";
import { useSheetsVersion } from "./savedSheets";
import { normalize } from "./search";
import { hasSheet } from "./songInfo";

const SONGS_PER_MOMENT = 5;

// O texto destes não muda com o dia: qualquer versão serve, então as com cifra vêm primeiro.
const fixedTexts = ["Ato penitencial", "Glória", "Santo", "Cordeiro de Deus"];
// Quase todas as versões têm o mesmo título, e o que muda é o artista.
const sameTitles = ["Glória", "Santo", "Cordeiro de Deus"];
// Salmo e aclamação são os do dia, e não podem ser completados com outros.
const alwaysFull = ["Entrada", "Ofertório", "Comunhão", "Final"];

// Para a ordem não mudar na tela enquanto a lista de cifras publicadas não chega.
const knownSheets = new Set([
  ...Object.keys(publishedSongs),
  ...Object.values(sameSong),
]);

const DAY = 86_400_000;

const periodOf = ({ season }: LiturgicalDay, date: string): Period =>
  season === "Natal" && date.slice(5, 7) === "01" && date.slice(8) > "02"
    ? "Epifania"
    : season;

const songKey = (moment: string, { title, artist }: Recording) =>
  normalize(sameTitles.includes(moment) ? `${title} ${artist}` : title).replace(
    /\bviestes\b/g,
    "vieste",
  );

const withoutRepeats = (moment: string, songs: Recording[]) => {
  const keys = new Set<string>();
  return songs.filter((song) => {
    const key = songKey(moment, song);
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  });
};

const pickSongs = (
  { day }: Mass,
  date: string,
  label: string,
  suggested: Recording[],
  isReady: (slug: string) => boolean,
) => {
  const period = periodOf(day, date);
  // Cada dia começa em uma música diferente, para as reservas se revezarem.
  const reserve = extras
    .filter(
      ({ moment, periods }) => moment === label && periods.includes(period),
    )
    .flatMap(({ slugs }) => slugs.flatMap((slug) => findRecording(slug) ?? []));
  const start = reserve.length && (Date.parse(date) / DAY) % reserve.length;
  const rotated = [...reserve.slice(start), ...reserve.slice(0, start)];

  const score = ({ slug }: Recording) =>
    (isReady(slug) ? 2 : 0) + (wellKnown.has(slug) ? 1 : 0);
  const best = (songs: Recording[]) =>
    songs.toSorted((a, b) => score(b) - score(a));

  const ordered = fixedTexts.includes(label)
    ? best([...suggested, ...reserve])
    : [...best(suggested), ...rotated];
  // Na Quaresma não se canta o aleluia.
  const allowed = ordered.filter(
    ({ title }) => day.season !== "Quaresma" || !/aleluia/i.test(title),
  );
  return withoutRepeats(label, allowed).slice(0, SONGS_PER_MOMENT);
};

export const useDaySuggestions = (date: string): Mass[] => {
  useSheetsVersion();
  const publishedSlugs = usePublishedSlugs();
  const isReady = (slug: string) =>
    knownSheets.has(slug) || hasSheet(slug, publishedSlugs);

  return dailyMasses(date).map((mass) => {
    const suggested = new Map(
      mass.moments.map(({ label, recordings }) => [label, recordings]),
    );
    return {
      ...mass,
      moments: momentOrder
        .filter((label) => suggested.has(label) || alwaysFull.includes(label))
        .map((label) => ({
          label,
          recordings: pickSongs(
            mass,
            date,
            label,
            suggested.get(label) ?? [],
            isReady,
          ),
        }))
        .filter(({ recordings }) => recordings.length > 0),
    };
  });
};
