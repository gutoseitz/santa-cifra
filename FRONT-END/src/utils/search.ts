import { massRecordings, recordings, type Recording } from "../data/recordings";
import { authorName, findSong, songs } from "../data/songs";

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLowerCase()
    .trim();

export const searchSongs = (query: string) => {
  const term = normalize(query);
  if (!term) return [];

  const byName = songs.filter((song) =>
    normalize(`${song.title} ${authorName(song)}`).includes(term),
  );
  const byLyrics = songs.filter(
    (song) =>
      !byName.includes(song) &&
      normalize(
        song.sections.flatMap((section) => section.lines).join(" "),
      ).includes(term),
  );
  return [...byName, ...byLyrics];
};

const matching = (list: Recording[], query: string) => {
  const term = normalize(query);
  if (!term) return [];

  return list.filter(
    (recording) =>
      !findSong(recording.slug) &&
      normalize(`${recording.title} ${recording.artist}`).includes(term),
  );
};

export const searchRecordings = (query: string) => matching(recordings, query);

export const searchMassRecordings = (query: string) =>
  matching(massRecordings, query);
