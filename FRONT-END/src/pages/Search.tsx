import { Link, useSearchParams } from "react-router";
import RecordingList from "../components/RecordingList";
import SongList from "../components/SongList";
import { searchRecordings, searchSongs } from "../utils/search";

const Search = () => {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const songs = searchSongs(query);
  const recordings = searchRecordings(query);

  return (
    <>
      <title>Busca | SantaCifra</title>
      <h1 className="font-display mb-8 text-4xl leading-none font-semibold wrap-anywhere">
        {query ? `Resultados para “${query}”` : "Busca"}
      </h1>
      {songs.length > 0 && <SongList songs={songs} />}
      {recordings.length > 0 && (
        <section className={songs.length > 0 ? "mt-12" : ""}>
          <h2 className="font-display mb-4 text-3xl font-semibold">
            Artistas de hoje
          </h2>
          <RecordingList recordings={recordings} />
        </section>
      )}
      {songs.length === 0 && recordings.length === 0 && (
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
