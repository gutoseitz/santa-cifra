import { extras } from "../data/massChoices";
import { findRecording, type Recording } from "../data/recordings";
import { allDailyMasses, dailyMasses } from "./dailyMasses";
import type { Season } from "./liturgy";
import { momentOrder } from "./massMoments";

export type LiturgicalSong = { recording: Recording; seasons: Set<Season> };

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

// As que completam os dias também entram na lista inteira.
for (const { moment, periods, slugs } of extras) {
  const songs = byMoment.get(moment);
  for (const slug of slugs) {
    const recording = findRecording(slug);
    if (!songs || !recording) continue;
    const song = songs.get(slug) ?? { recording, seasons: new Set() };
    for (const period of periods)
      song.seasons.add(period === "Epifania" ? "Natal" : period);
    songs.set(slug, song);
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
