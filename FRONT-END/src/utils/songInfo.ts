import { findSavedRecording } from "../data/recordings";
import { authorName, findSong } from "../data/songs";
import { hasPsalmSheet } from "./psalms";
import { loadSheet } from "./savedSheets";
import {
  searchMassRecordings,
  searchRecordings,
  searchSavedSheets,
  searchSongbook,
  searchSongs,
} from "./search";

export type SongInfo = { slug: string; title: string; artist: string };

export const songInfo = (slug: string): SongInfo => {
  const song = findSong(slug);
  if (song) return { slug, title: song.title, artist: authorName(song) };
  const { title, artist } = findSavedRecording(slug);
  return { slug, title, artist };
};

export const hasSheet = (slug: string, publishedSlugs: Set<string>) =>
  Boolean(
    findSong(slug) ||
    loadSheet(slug) ||
    publishedSlugs.has(slug) ||
    hasPsalmSheet(slug),
  );

export const searchAll = (query: string): SongInfo[] =>
  [
    ...searchSongs(query),
    ...searchSavedSheets(query),
    ...searchRecordings(query),
    ...searchMassRecordings(query),
    ...searchSongbook(query),
  ].map(({ slug }) => songInfo(slug));
