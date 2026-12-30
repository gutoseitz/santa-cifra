import type { Recording } from "../data/recordings";
import { allDailyMasses, dailyMasses } from "./dailyMasses";
import type { Season } from "./liturgy";

export type LiturgicalSong = { recording: Recording; seasons: Set<Season> };

// Ordem em que os cantos aparecem na missa.
const momentOrder = [
  "Entrada",
  "Ato penitencial",
  "Glória",
  "Salmo",
  "Aclamação ao Evangelho",
  "Imposição das cinzas",
  "Ofertório",
  "Santo",
  "Cordeiro de Deus",
  "Comunhão",
  "Final",
];

const seasonOrder: Season[] = [
  "Advento",
  "Natal",
  "Tempo Comum",
  "Quaresma",
  "Tríduo Pascal",
  "Páscoa",
];

const byMoment = new Map<string, Map<string, LiturgicalSong>>(
  momentOrder.map((label) => [label, new Map()]),
);

for (const masses of allDailyMasses()) {
  for (const mass of masses) {
    const { season } = mass.day;
    for (const { label, recordings } of mass.moments) {
      const songs = byMoment.get(label);
      if (!songs) continue;
      for (const recording of recordings) {
        const song = songs.get(recording.slug);
        if (song) song.seasons.add(season);
        else
          songs.set(recording.slug, { recording, seasons: new Set([season]) });
      }
    }
  }
}

export const moments = momentOrder.filter((label) => byMoment.get(label)?.size);

// A imposição das cinzas só acontece um dia no ano, então só aparece nele.
export const momentsOf = (date: string) =>
  moments.filter(
    (moment) =>
      moment !== "Imposição das cinzas" ||
      dailyMasses(date).some((mass) =>
        mass.moments.some(({ label }) => label === moment),
      ),
  );

export const liturgicalSongs = (moment: string) =>
  [...(byMoment.get(moment)?.values() ?? [])].sort((a, b) =>
    a.recording.title.localeCompare(b.recording.title, "pt-BR", {
      numeric: true,
    }),
  );

export const seasonsOf = (songs: LiturgicalSong[]) =>
  seasonOrder.filter((season) =>
    songs.some((song) => song.seasons.has(season)),
  );
