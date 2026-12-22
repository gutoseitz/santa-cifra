import { Link, useSearchParams } from "react-router";
import AuthorGrid from "../components/AuthorGrid";
import MassRepertoire from "../components/MassRepertoire";
import SongList from "../components/SongList";
import StainedGlass from "../components/StainedGlass";
import TodayBanner from "../components/TodayBanner";
import {
  authorName,
  authors,
  categories,
  featuredSlugs,
  massMoments,
  songs,
} from "../data/songs";
import { songChords } from "../utils/chords";

const EASY_CHORDS = 4;

const Home = () => {
  const [params] = useSearchParams();
  const category = categories.find((item) => item === params.get("category"));
  const visible = category
    ? songs.filter((song) => song.category === category)
    : songs;
  const featured = songs.filter((song) => featuredSlugs.includes(song.slug));
  const easy = songs.filter(
    (song) => songChords(song.sections).length <= EASY_CHORDS,
  );

  return (
    <>
      <title>SantaCifra | Cifras de músicas católicas</title>
      <h1 className="font-display text-4xl leading-none font-semibold text-balance md:text-5xl">
        Cifras católicas para tocar na missa e em casa
      </h1>

      <TodayBanner />

      <nav aria-label="Categorias" className="mt-6 flex flex-wrap gap-2">
        {[undefined, ...categories].map((item) => (
          <Link
            key={item ?? "todas"}
            to={item ? `/?category=${encodeURIComponent(item)}` : "/"}
            preventScrollReset
            aria-current={item === category ? "page" : undefined}
            className="bg-panel hover:bg-line aria-[current]:bg-ink aria-[current]:text-nave rounded-lg px-4 py-2 font-semibold"
          >
            {item ?? "Todas"}
          </Link>
        ))}
      </nav>

      {!category && (
        <ul className="-mx-5 mt-6 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-3">
          {featured.map((song) => (
            <li
              key={song.slug}
              className="w-72 shrink-0 snap-start lg:w-auto lg:flex-1"
            >
              <Link
                to={`/song/${song.slug}`}
                className="bg-panel hover:bg-line block overflow-hidden rounded-2xl"
              >
                <StainedGlass
                  category={song.category}
                  className="h-52 w-full"
                />
                <span className="block p-5">
                  <span className="font-display block text-3xl leading-none font-semibold">
                    {song.title}
                  </span>
                  <span className="text-gold mt-2 block">
                    {authorName(song)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!category && (
        <section className="mt-12">
          <h2 className="font-display mb-4 text-3xl font-semibold">
            Artistas católicos de hoje
          </h2>
          <AuthorGrid
            authors={authors.filter((author) => author.contemporary)}
          />
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          {category ?? "Todas as cifras"}
        </h2>
        {category === "Santa Missa" ? (
          <MassRepertoire moments={massMoments} />
        ) : (
          <SongList songs={visible} />
        )}
      </section>

      {!category && (
        <>
          <section className="mt-14">
            <h2 className="font-display mb-4 text-3xl font-semibold">
              Autores e tradições
            </h2>
            <AuthorGrid
              authors={authors.filter((author) => !author.contemporary)}
            />
          </section>

          <section className="mt-14">
            <h2 className="font-display text-3xl font-semibold">
              Para quem está começando
            </h2>
            <p className="text-muted mt-1 mb-4">
              Músicas com até {EASY_CHORDS} acordes.
            </p>
            <SongList songs={easy} />
          </section>
        </>
      )}
    </>
  );
};

export default Home;
