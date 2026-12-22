import { Link } from "react-router";
import AuthorGrid from "../components/AuthorGrid";
import DailySongs from "../components/DailySongs";
import TodayBanner from "../components/TodayBanner";
import { authors } from "../data/songs";
import { moments } from "../utils/liturgicalSongs";
import { todayIso } from "../utils/liturgy";

const Home = () => {
  return (
    <>
      <title>SantaCifra | Cifras de músicas católicas</title>
      <h1 className="font-display text-4xl leading-none font-semibold text-balance md:text-5xl">
        Cifras católicas para tocar na missa e em casa
      </h1>

      <TodayBanner />

      <section className="mt-12">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          Cifras para cada momento da missa
        </h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {moments.map((moment) => (
            <li key={moment}>
              <Link
                to={`/songs?moment=${encodeURIComponent(moment)}`}
                className="bg-panel hover:bg-line flex h-full items-center rounded-lg p-4 font-semibold"
              >
                {moment}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          Artistas católicos de hoje
        </h2>
        <AuthorGrid authors={authors.filter((author) => author.contemporary)} />
      </section>

      <section className="mt-14">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          Cantos do dia para a missa
        </h2>
        <DailySongs date={todayIso()} />
      </section>
    </>
  );
};

export default Home;
