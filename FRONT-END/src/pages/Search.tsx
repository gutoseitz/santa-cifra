import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import RecordingList from "../components/RecordingList";
import SongList from "../components/SongList";
import {
  searchMassRecordings,
  searchRecordings,
  searchSavedSheets,
  searchSongbook,
  searchSongs,
} from "../utils/search";
import { useSheetsVersion } from "../utils/savedSheets";
import { searchSavedLyrics, usePublishedSearch } from "../utils/sheetSearch";
import { useSlowNotice } from "../utils/useSlowNotice";

const Search = () => {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const songs = searchSongs(query);
  const sheetsVersion = useSheetsVersion();
  const { found, loading, failed } = usePublishedSearch(query);
  const slowNotice = useSlowNotice(loading);
  const savedLyrics = useMemo(
    () => searchSavedLyrics(query),
    // As cifras salvas ficam fora do React: a versão avisa quando elas mudam.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [query, sheetsVersion],
  );

  // Cada música aparece uma vez, no primeiro grupo em que foi achada.
  const shown = new Set<string>();
  const onlyNew = <Item,>(items: Item[], slugOf: (item: Item) => string) =>
    items.filter((item) => {
      const slug = slugOf(item);
      if (shown.has(slug)) return false;
      shown.add(slug);
      return true;
    });
  const byName = [
    { title: "Minhas cifras", recordings: searchSavedSheets(query) },
    { title: "Artistas de hoje", recordings: searchRecordings(query) },
    { title: "Músicas para a missa", recordings: searchMassRecordings(query) },
    {
      title: "Mais músicas",
      recordings: [
        ...searchSongbook(query),
        ...found
          .filter(({ excerpt }) => !excerpt)
          .map(({ recording }) => recording),
      ],
    },
  ].map(({ title, recordings }) => ({
    title,
    recordings: onlyNew(recordings, ({ slug }) => slug),
  }));
  const byLyrics = onlyNew(
    [...savedLyrics, ...found.filter(({ excerpt }) => excerpt)],
    ({ recording }) => recording.slug,
  );

  const groups = [
    ...byName,
    {
      title: "Trecho encontrado na letra",
      recordings: byLyrics.map(({ recording }) => recording),
      excerpts: new Map(
        byLyrics.map(({ recording, excerpt }) => [recording.slug, excerpt]),
      ),
    },
  ].filter(({ recordings }) => recordings.length > 0);
  const isEmpty = songs.length === 0 && groups.length === 0;

  return (
    <>
      <title>Busca | Tom da Missa</title>
      <h1 className="font-display mb-8 text-4xl leading-none font-semibold wrap-anywhere">
        {query ? `Resultados para “${query}”` : "Busca"}
      </h1>
      {songs.length > 0 && (
        <div className="mb-12">
          <SongList songs={songs} />
        </div>
      )}
      {groups.map(({ title, ...list }) => (
        <section key={title} className="mt-12 first-of-type:mt-0">
          <h2 className="font-display mb-4 text-3xl font-semibold">{title}</h2>
          <RecordingList {...list} />
        </section>
      ))}
      <p role="status" className="text-muted mt-8 empty:hidden">
        {loading && `Procurando nas cifras publicadas… ${slowNotice}`}
        {failed &&
          "Não consegui procurar dentro das cifras publicadas agora. Tente de novo daqui a pouco."}
      </p>
      {isEmpty && !loading && (
        <p className="text-muted">
          {query
            ? "Nenhuma música encontrada. Tente outra palavra ou "
            : "Digite uma música, um autor ou um trecho da letra, ou "}
          <Link to="/" className="text-gold underline underline-offset-4">
            veja todas as músicas
          </Link>
          .
        </p>
      )}
    </>
  );
};

export default Search;
