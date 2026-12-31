import { Link, useSearchParams } from "react-router";
import AuthorGrid from "../components/AuthorGrid";
import DaySummary from "../components/DaySummary";
import LiturgicalCalendar from "../components/LiturgicalCalendar";
import MassRepertoire from "../components/MassRepertoire";
import TrendingSongs from "../components/TrendingSongs";
import { authors } from "../data/songs";
import { momentsOf } from "../utils/liturgicalSongs";
import { parseIsoDate, todayIso } from "../utils/liturgy";

const Home = () => {
  const [params] = useSearchParams();
  const today = todayIso();
  const date = parseIsoDate(params.get("date")) ?? today;

  return (
    <>
      <title>Tom da Missa | Cifras de músicas católicas</title>
      <h1 className="font-display text-4xl leading-none font-semibold text-balance md:text-5xl">
        Cifras católicas para tocar na missa e em casa
      </h1>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <DaySummary date={date} today={today} />
        {/* Outro mês escolhido, ou a volta para hoje, abre o calendário nele. */}
        <LiturgicalCalendar
          key={date.slice(0, 7)}
          date={date}
          today={today}
          linkTo={(day) => (day === today ? "/" : `/?date=${day}`)}
        />
      </div>

      <section className="mt-12">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          {date === today
            ? "Cantos do dia para a missa"
            : `Cantos para a missa de ${date.split("-").reverse().join("/")}`}
        </h2>
        <MassRepertoire date={date} />
      </section>

      <section className="mt-14">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          Cifras para cada momento da missa
        </h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {momentsOf(date).map((moment) => (
            <li key={moment}>
              <Link
                to={`/songs?${new URLSearchParams({ moment, ...(date !== today && { date }) })}`}
                className="bg-panel hover:bg-line flex h-full items-center rounded-lg p-4 font-semibold"
              >
                {moment}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          Artistas católicos de hoje
        </h2>
        <AuthorGrid authors={authors.filter((author) => author.contemporary)} />
      </section>

      <TrendingSongs />
    </>
  );
};

export default Home;
