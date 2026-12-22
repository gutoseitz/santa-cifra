import { Link, useNavigate, useSearchParams } from "react-router";
import LiturgicalColor from "../components/LiturgicalColor";
import MassRepertoire from "../components/MassRepertoire";
import WeekNav from "../components/WeekNav";
import {
  addDays,
  liturgicalDay,
  parseIsoDate,
  todayIso,
} from "../utils/liturgy";
import { massSongs } from "../utils/massSongs";

const longDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeZone: "UTC",
});

// O Vatican News publica as leituras com cerca de duas semanas de antecedência.
const READINGS_AHEAD = 14;
const FIRST_READINGS = "2019-01-01";

const buttonStyle =
  "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold whitespace-nowrap";

const Liturgy = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const today = todayIso();
  const date = parseIsoDate(params.get("date")) ?? today;
  const day = liturgicalDay(date);
  const moments = massSongs(day);
  const hasReadings =
    date >= FIRST_READINGS && date <= addDays(today, READINGS_AHEAD);

  return (
    <>
      <title>{`${day.title} | Liturgia diária | SantaCifra`}</title>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link
          to={`/liturgy?date=${addDays(date, -7)}`}
          preventScrollReset
          className={buttonStyle}
        >
          Semana anterior
        </Link>
        <Link
          to={`/liturgy?date=${addDays(date, 7)}`}
          preventScrollReset
          className={buttonStyle}
        >
          Próxima semana
        </Link>
        {date !== today && (
          <Link to="/liturgy" preventScrollReset className={buttonStyle}>
            Hoje
          </Link>
        )}
        <label className="flex items-center gap-2 sm:ml-auto">
          <span className="text-muted">Ir para</span>
          <input
            key={date}
            type="date"
            min="1970-01-01"
            max="2199-12-31"
            defaultValue={date}
            onChange={(event) => {
              const chosen = parseIsoDate(event.target.value);
              if (chosen)
                navigate(`/liturgy?date=${chosen}`, {
                  preventScrollReset: true,
                });
            }}
            className="border-line bg-panel rounded-lg border px-3 py-2"
          />
        </label>
      </div>

      <WeekNav date={date} today={today} />

      <section className="mt-10 flex items-start gap-5 sm:gap-8">
        <LiturgicalColor
          color={day.color}
          className="h-28 w-16 shrink-0 sm:h-44 sm:w-28"
        />
        <div>
          <p className="text-muted first-letter:uppercase">
            {longDate.format(new Date(date))}
          </p>
          <h1 className="font-display mt-2 text-4xl leading-none font-semibold text-balance md:text-5xl">
            {day.title}
          </h1>
          {day.rank && (
            <p className="text-gold mt-2 font-semibold">
              {day.rank}
              {day.weekday && (
                <span className="text-muted font-normal">, {day.weekday}</span>
              )}
            </p>
          )}
          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
            {[
              ["Tempo", day.season],
              ["Cor", day.color],
              ["Domingos", `Ano ${day.sundayCycle}`],
              ["Dias de semana", `Ano ${day.weekdayCycle}`],
            ].map(([term, detail]) => (
              <div key={term}>
                <dt className="text-muted text-sm">{term}</dt>
                <dd className="font-semibold first-letter:uppercase">
                  {detail}
                </dd>
              </div>
            ))}
          </dl>
          {hasReadings ? (
            <a
              href={`https://www.vaticannews.va/pt/palavra-do-dia/${date.replaceAll("-", "/")}.html`}
              target="_blank"
              rel="noreferrer"
              className="bg-gold text-nave mt-6 inline-block rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
            >
              Ler as leituras no Vatican News
            </a>
          ) : (
            <p className="text-muted mt-6">
              O link para as leituras aparece de 2019 até duas semanas à frente.
            </p>
          )}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display mb-4 text-3xl font-semibold">
          Sugestões de cantos
        </h2>
        {moments.length > 0 ? (
          <MassRepertoire moments={moments} />
        ) : (
          <p className="text-muted">
            No Sábado Santo não há missa durante o dia. A Vigília Pascal, à
            noite, já é celebração da{" "}
            <Link
              to={`/liturgy?date=${addDays(date, 1)}`}
              className="text-gold underline underline-offset-4"
            >
              Páscoa
            </Link>
            .
          </p>
        )}
      </section>
    </>
  );
};

export default Liturgy;
