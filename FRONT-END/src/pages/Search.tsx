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

const Search = () => {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const songs = searchSongs(query);
  useSheetsVersion();
  const groups = [
    { title: "Minhas cifras", recordings: searchSavedSheets(query) },
    { title: "Artistas de hoje", recordings: searchRecordings(query) },
    { title: "Músicas para a missa", recordings: searchMassRecordings(query) },
    { title: "Mais músicas", recordings: searchSongbook(query) },
  ].filter(({ recordings }) => recordings.length > 0);

  return (
    <>
      <title>Busca | SantaCifra</title>
      <h1 className="font-display mb-8 text-4xl leading-none font-semibold wrap-anywhere">
        {query ? `Resultados para “${query}”` : "Busca"}
      </h1>
      {songs.length > 0 && (
        <div className="mb-12">
          <SongList songs={songs} />
        </div>
      )}
      {groups.map(({ title, recordings }) => (
        <section key={title} className="mt-12 first-of-type:mt-0">
          <h2 className="font-display mb-4 text-3xl font-semibold">{title}</h2>
          <RecordingList recordings={recordings} />
        </section>
      ))}
      {songs.length === 0 && groups.length === 0 && (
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
