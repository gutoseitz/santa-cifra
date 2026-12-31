import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import DaySongs from "../components/DaySongs";
import LiturgicalCalendar from "../components/LiturgicalCalendar";
import LiturgicalColor from "../components/LiturgicalColor";
import RecordingList from "../components/RecordingList";
import SongList from "../components/SongList";
import { songs as traditionalSongs } from "../data/songs";
import {
  liturgicalSongs,
  momentsOf,
  seasonsOf,
} from "../utils/liturgicalSongs";
import { liturgicalDay, parseIsoDate, todayIso } from "../utils/liturgy";

const chipStyle =
  "bg-panel hover:bg-line aria-[current]:bg-ink aria-[current]:text-nave rounded-lg px-4 py-2 font-semibold";
const linkStyle = "text-gold underline underline-offset-4";

const longDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeZone: "UTC",
});

type Choice = {
  date?: string;
  moment?: string;
  season?: string;
  all?: boolean;
};

const DayPicker = ({
  date,
  linkTo,
}: {
  date: string;
  linkTo: (date: string) => string;
}) => {
  const today = todayIso();
  const day = liturgicalDay(date);
  const [open, setOpen] = useState(false);

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex min-w-0 items-center gap-4">
          <LiturgicalColor color={day.color} className="h-14 w-9 shrink-0" />
          <div className="min-w-0">
            <p className="text-gold font-semibold">
              {date === today ? "Músicas de hoje" : "Músicas do dia"}
            </p>
            <p className="text-xl leading-tight font-semibold">{day.title}</p>
            <p className="text-muted first-letter:uppercase">
              {longDate.format(new Date(date))}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={chipStyle}
          >
            {open ? "Fechar calendário" : "Escolher outro dia"}
          </button>
          {date !== today && (
            <Link to={linkTo(today)} preventScrollReset className={chipStyle}>
              Voltar para hoje
            </Link>
          )}
        </div>
      </div>
      {open && (
        <div
          className="mt-4 max-w-sm"
          // Escolher um dia fecha o calendário e mostra as músicas dele.
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a"))
              setOpen(false);
          }}
        >
          <LiturgicalCalendar date={date} today={today} linkTo={linkTo} />
        </div>
      )}
    </section>
  );
};

const AllSongs = ({
  moment,
  chosenSeason,
  linkTo,
}: {
  moment: string;
  chosenSeason: string | null;
  linkTo: (season?: string) => string;
}) => {
  const songs = liturgicalSongs(moment);
  const seasons = seasonsOf(songs);
  const season = seasons.find((item) => item === chosenSeason);
  const visible = season
    ? songs.filter((song) => song.seasons.has(season))
    : songs;

  return (
    <>
      <nav
        aria-label="Tempo litúrgico"
        className="border-line mt-6 flex flex-wrap gap-x-6 gap-y-2 border-b"
      >
        {[undefined, ...seasons].map((item) => (
          <Link
            key={item ?? "todos"}
            to={linkTo(item)}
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
    </>
  );
};

const LiturgicalSongs = () => {
  const [params] = useSearchParams();
  const today = todayIso();
  const date = parseIsoDate(params.get("date")) ?? today;
  const moments = momentsOf(date);
  const moment = moments.find((item) => item === params.get("moment"));
  const showsAll =
    moment !== undefined && (params.has("all") || params.has("season"));

  const address = (choice: Choice) => {
    const query = new URLSearchParams();
    if (choice.moment) query.set("moment", choice.moment);
    if (choice.date && choice.date !== today) query.set("date", choice.date);
    if (choice.all) query.set("all", "1");
    if (choice.season) query.set("season", choice.season);
    return query.size > 0 ? `/songs?${query}` : "/songs";
  };

  return (
    <>
      <title>Cifras litúrgicas | Tom da Missa</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Cifras litúrgicas
      </h1>

      {showsAll ? (
        <p className="mt-4">
          <Link
            to={address({ moment, date })}
            preventScrollReset
            className={`${linkStyle} font-semibold`}
          >
            Ver só as músicas do dia
          </Link>
        </p>
      ) : (
        <DayPicker
          date={date}
          linkTo={(newDate) => address({ moment, date: newDate })}
        />
      )}

      <nav aria-label="Momento da missa" className="mt-6 flex flex-wrap gap-2">
        {(showsAll ? moments : [undefined, ...moments]).map((item) => (
          <Link
            key={item ?? "todos"}
            to={address({ moment: item, date, all: showsAll })}
            preventScrollReset
            aria-current={item === moment ? "page" : undefined}
            className={chipStyle}
          >
            {item ?? "Missa inteira"}
          </Link>
        ))}
      </nav>

      {showsAll ? (
        <AllSongs
          moment={moment}
          chosenSeason={params.get("season")}
          linkTo={(season) => address({ moment, date, season, all: true })}
        />
      ) : (
        <div className="mt-8">
          <DaySongs date={date} moment={moment} />
          {moment && (
            <Link
              to={address({ moment, date, all: true })}
              className={`${chipStyle} mt-8 inline-block`}
            >
              Ver todas de {moment}
            </Link>
          )}
        </div>
      )}

      <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
        <Link to="/songs/all" className={linkStyle}>
          Ver a lista de músicas de A a Z
        </Link>
        <Link to="/saved" className={linkStyle}>
          Ver minhas cifras salvas
        </Link>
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
