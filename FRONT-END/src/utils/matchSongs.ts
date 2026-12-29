import {
  allRecordings,
  findRecording,
  findSavedRecording,
  type Recording,
} from "../data/recordings";
import { findSong } from "../data/songs";
import type { Sheets } from "./savedSheets";
import { normalize } from "./search";

export type SongMatch = {
  song: Recording;
  options: Recording[];
  // Vazio quando o título não basta para saber qual é a música.
  suggested: string;
};

// "Pe. Zezinho" e "Padre Zezinho" são a mesma pessoa.
const artistWords = (artist: string) =>
  normalize(artist)
    .split(" ")
    .filter(
      (word) => word && !/^(pe|padre|ir|irma|com|comunidade)$/.test(word),
    );

const sameArtist = (one: string, other: string) => {
  const [short, long] = [artistWords(one), artistWords(other)].sort(
    (a, b) => a.length - b.length,
  );
  return short.length > 0 && short.every((word) => long.includes(word));
};

// Procura no catálogo as cifras do backup que têm um código desconhecido.
export const matchSongs = (backup: Sheets): SongMatch[] =>
  Object.entries(backup).flatMap(([slug, text]) => {
    if (findRecording(slug) || findSong(slug)) return [];
    const song = findSavedRecording(slug, text);
    const title = normalize(song.title);
    const sameTitle = allRecordings.filter(
      (recording) =>
        // As músicas com cifra do próprio site não mostram a cifra da pessoa.
        !findSong(recording.slug) &&
        (normalize(recording.title) === title ||
          normalize(`${recording.title} ${recording.artist}`) === title),
    );
    // Cada música guarda uma cifra: não oferece as que já recebem outra.
    const options = sameTitle.filter((recording) => !backup[recording.slug]);
    if (options.length === 0) return [];

    const byArtist = options.filter(({ artist }) =>
      sameArtist(song.artist, artist),
    );
    const [only] = sameTitle;
    const suggested =
      byArtist.length === 1
        ? byArtist[0].slug
        : sameTitle.length === 1 && (!song.artist || !only.artist)
          ? only.slug
          : "";
    return [{ song, options, suggested }];
  });

export const moveSheets = (backup: Sheets, choices: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(backup).map(([slug, text]) => [choices[slug] || slug, text]),
  );
