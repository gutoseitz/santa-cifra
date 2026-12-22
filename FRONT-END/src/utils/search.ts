import { recordings } from "../data/recordings";
import { authorName, songs } from "../data/songs";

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

export const searchRecordings = (query: string) => {
  const term = normalize(query);
  if (!term) return [];

  return recordings.filter((recording) =>
    normalize(`${recording.title} ${authorName(recording)}`).includes(term),
  );
};
