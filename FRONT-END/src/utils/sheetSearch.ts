import { useEffect, useState } from "react";
import {
  findRecording,
  findSavedRecording,
  type Recording,
} from "../data/recordings";
import { findSong } from "../data/songs";
import { callApi, hasApi } from "./api";
import { parseSheet } from "./parseSheet";
import { loadAllSheets } from "./savedSheets";
import { normalize } from "./search";

type SheetMatch = {
  slug: string;
  title: string;
  artist: string;
  excerpt?: string;
};
export type FoundSheet = { recording: Recording; excerpt?: string };

// A API recusa buscas menores, que trariam quase tudo.
const MIN_LETTERS = 3;

// Procura nas cifras publicadas, pelo nome ou por um trecho da letra.
export const usePublishedSearch = (query: string) => {
  const enabled = hasApi && normalize(query).length >= MIN_LETTERS;
  const [answer, setAnswer] = useState<{
    query: string;
    found: FoundSheet[];
    failed: boolean;
  }>();

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const finish = (found: FoundSheet[], failed: boolean) =>
      active && setAnswer({ query, found, failed });
    callApi<SheetMatch[]>(`/search?${new URLSearchParams({ q: query })}`).then(
      (matches) =>
        finish(
          matches
            .filter(({ slug }) => !findSong(slug))
            .map(({ slug, title, artist, excerpt }) => {
              const saved = findSavedRecording(slug);
              // Fora do catálogo, o nome vem da cifra publicada.
              const recording = findRecording(slug) ?? {
                ...saved,
                title: title || saved.title,
                artist: artist || saved.artist,
              };
              return { recording, excerpt };
            }),
          false,
        ),
      () => finish([], true),
    );
    return () => {
      active = false;
    };
  }, [query, enabled]);

  const current = answer?.query === query ? answer : undefined;
  return {
    found: current?.found ?? [],
    loading: enabled && !current,
    failed: current?.failed ?? false,
  };
};

// Ler uma cifra leva tempo, então cada texto é lido uma vez só.
const lyricsCache = new Map<string, { text: string; lines: string[] }>();

const lyricsOf = (slug: string, text: string) => {
  const cached = lyricsCache.get(slug);
  if (cached?.text === text) return cached.lines;
  const lines = (parseSheet(text)?.sections ?? [])
    .flatMap((section) => section.lines)
    .map((line) => line.replace(/\[[^\]]+\]/g, "").trim())
    .filter(Boolean);
  lyricsCache.set(slug, { text, lines });
  return lines;
};

// Procura o trecho nas cifras que a própria pessoa guardou.
export const searchSavedLyrics = (query: string): FoundSheet[] => {
  const term = normalize(query);
  if (term.length < MIN_LETTERS) return [];
  return Object.entries(loadAllSheets()).flatMap(([slug, text]) => {
    const lines = lyricsOf(slug, text).map((shown) => ({
      shown,
      plain: normalize(shown),
    }));
    const lyrics = ` ${lines.map(({ plain }) => plain).join(" ")}`;
    const position = lyrics.indexOf(` ${term}`);
    if (position < 0) return [];
    let end = 0;
    const line = lines.find(({ plain }) => {
      end += plain.length + 1;
      return position < end;
    });
    return { recording: findSavedRecording(slug, text), excerpt: line?.shown };
  });
};
