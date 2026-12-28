import { Link, useSearchParams } from "react-router";
import RecordingList from "../components/RecordingList";
import SongList from "../components/SongList";
import { songs as traditionalSongs } from "../data/songs";
import { liturgicalSongs, moments, seasonsOf } from "../utils/liturgicalSongs";

const chipStyle =
  "bg-panel hover:bg-line aria-[current]:bg-ink aria-[current]:text-nave rounded-lg px-4 py-2 font-semibold";

const LiturgicalSongs = () => {
  const [params] = useSearchParams();
  const moment =
    moments.find((item) => item === params.get("moment")) ?? moments[0];
  const songs = liturgicalSongs(moment);
  const seasons = seasonsOf(songs);
  const season = seasons.find((item) => item === params.get("season"));
  const visible = season
    ? songs.filter((song) => song.seasons.has(season))
    : songs;

  const address = (newMoment: string, newSeason?: string) => {
    const query = new URLSearchParams({ moment: newMoment });
    if (newSeason) query.set("season", newSeason);
    return `/songs?${query}`;
  };

  return (
    <>
      <title>Cifras litúrgicas | SantaCifra</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Cifras litúrgicas
      </h1>
      <p className="text-muted mt-3 text-lg">
        Escolha o momento da missa e o tempo litúrgico.
      </p>
      <p className="mt-2 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
        <Link
          to="/songs/all"
          className="text-gold underline underline-offset-4"
        >
          Ver a lista de músicas de A a Z
        </Link>
        <Link to="/saved" className="text-gold underline underline-offset-4">
          Ver minhas cifras salvas
        </Link>
      </p>

      <nav aria-label="Momento da missa" className="mt-6 flex flex-wrap gap-2">
        {moments.map((item) => (
          <Link
            key={item}
            to={address(item, season)}
            preventScrollReset
            aria-current={item === moment ? "page" : undefined}
            className={chipStyle}
          >
            {item}
          </Link>
        ))}
      </nav>

      <nav
        aria-label="Tempo litúrgico"
        className="border-line mt-6 flex flex-wrap gap-x-6 gap-y-2 border-b"
      >
        {[undefined, ...seasons].map((item) => (
          <Link
            key={item ?? "todos"}
            to={address(moment, item)}
            preventScrollReset
            aria-current={item === season ? "page" : undefined}
            className="text-muted hover:text-ink aria-[current]:border-gold aria-[current]:text-ink -mb-px border-b-2 border-transparent py-2 font-semibold"
          >
            {item ?? "Todos os tempos"}
          </Link>
        ))}
      </nav>

      <section className="mt-8">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          {moment}{" "}
          <span className="text-muted font-sans text-base font-normal">
            {visible.length} {visible.length === 1 ? "música" : "músicas"}
          </span>
        </h2>
        <RecordingList recordings={visible.map(({ recording }) => recording)} />
      </section>

      <p className="text-muted mt-10">
        Seleção a partir das sugestões do{" "}
        <a
          href="https://musicasparamissa.com.br/"
          target="_blank"
          rel="noreferrer"
          className="text-gold underline underline-offset-4"
        >
          Músicas para Missa
        </a>
        .
      </p>

      <section className="mt-14">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          Cantos e orações tradicionais
        </h2>
        <SongList songs={traditionalSongs} />
      </section>
    </>
  );
};

export default LiturgicalSongs;
