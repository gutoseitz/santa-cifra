import { Link } from "react-router";
import { addDays, liturgicalDay } from "../utils/liturgy";
import LiturgicalColor from "./LiturgicalColor";

const shortNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const WeekNav = ({ date, today }: { date: string; today: string }) => {
  const sunday = addDays(date, -new Date(date).getUTCDay());

  return (
    <nav
      aria-label="Dias da semana"
      className="grid grid-cols-7 gap-1 sm:gap-2"
    >
      {shortNames.map((name, index) => {
        const day = liturgicalDay(addDays(sunday, index));
        return (
          <Link
            key={day.date}
            to={`/liturgy?date=${day.date}`}
            preventScrollReset
            aria-current={day.date === date ? "date" : undefined}
            aria-label={`${name}, dia ${Number(day.date.slice(8))}: ${day.title}`}
            className="bg-panel hover:bg-line aria-[current]:bg-ink aria-[current]:text-nave flex flex-col items-center gap-1 rounded-lg py-3"
          >
            <span className="text-xs sm:text-sm">
              {day.date === today ? "Hoje" : name}
            </span>
            <span className="text-lg font-semibold">
              {Number(day.date.slice(8))}
            </span>
            <LiturgicalColor
              color={day.color}
              className="border-nave h-4 w-3 border"
            />
          </Link>
        );
      })}
    </nav>
  );
};

export default WeekNav;
