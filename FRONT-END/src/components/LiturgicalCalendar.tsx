import { useState } from "react";
import { Link } from "react-router";
import { dailyMasses } from "../utils/dailyMasses";
import { addDays, liturgicalDay, parseIsoDate } from "../utils/liturgy";
import LiturgicalColor from "./LiturgicalColor";

const weekdays = [
  ["Dom", "Domingo"],
  ["Seg", "Segunda-feira"],
  ["Ter", "Terça-feira"],
  ["Qua", "Quarta-feira"],
  ["Qui", "Quinta-feira"],
  ["Sex", "Sexta-feira"],
  ["Sáb", "Sábado"],
];

const monthName = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const firstOfMonth = (date: string) => `${date.slice(0, 7)}-01`;

const monthDays = (first: string) => {
  const days = [first];
  for (
    let next = addDays(first, 1);
    next.slice(0, 7) === first.slice(0, 7);
    next = addDays(next, 1)
  )
    days.push(next);
  return days;
};

const arrowStyle =
  "hover:bg-line size-10 rounded-lg text-xl disabled:opacity-30 disabled:hover:bg-transparent";

type Props = {
  date: string;
  today: string;
  linkTo: (date: string) => string;
};

const LiturgicalCalendar = ({ date, today, linkTo }: Props) => {
  const [first, setFirst] = useState(firstOfMonth(date));
  const days = monthDays(first);
  const previous = parseIsoDate(firstOfMonth(addDays(first, -1)));
  const next = parseIsoDate(addDays(days[days.length - 1], 1));
  const blanks = new Date(first).getUTCDay();

  return (
    <div className="bg-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Mês anterior"
          disabled={!previous}
          onClick={() => previous && setFirst(previous)}
          className={arrowStyle}
        >
          ‹
        </button>
        <h2
          aria-live="polite"
          className="text-lg font-semibold first-letter:uppercase"
        >
          {monthName.format(new Date(first))}
        </h2>
        <button
          type="button"
          aria-label="Próximo mês"
          disabled={!next}
          onClick={() => next && setFirst(next)}
          className={arrowStyle}
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 text-center">
        {weekdays.map(([short, full]) => (
          <abbr
            key={short}
            title={full}
            className="text-muted py-1 text-sm no-underline"
          >
            {short}
          </abbr>
        ))}
        {days.map((day, index) => {
          const { title, color } = liturgicalDay(day);
          const hasSongs = dailyMasses(day).length > 0;
          return (
            <Link
              key={day}
              to={linkTo(day)}
              preventScrollReset
              title={title}
              aria-current={day === date ? "date" : undefined}
              aria-label={`${Number(day.slice(8))}${day === today ? ", hoje" : ""}: ${title}${hasSongs ? "" : ", sem músicas"}`}
              style={index === 0 ? { gridColumnStart: blanks + 1 } : undefined}
              className={`hover:bg-line aria-[current]:bg-ink aria-[current]:text-nave flex flex-col items-center gap-1 rounded-lg border-2 py-1.5 ${
                day === today ? "border-gold" : "border-transparent"
              } ${hasSongs ? "font-semibold" : "text-muted"}`}
            >
              {Number(day.slice(8))}
              <LiturgicalColor
                color={color}
                className="border-nave h-3 w-2.5 border"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default LiturgicalCalendar;
