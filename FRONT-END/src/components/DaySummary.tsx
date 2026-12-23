import { Link } from "react-router";
import { liturgicalDay } from "../utils/liturgy";
import LiturgicalColor from "./LiturgicalColor";

const longDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeZone: "UTC",
});

const DaySummary = ({ date, today }: { date: string; today: string }) => {
  const day = liturgicalDay(date);

  return (
    <div className="flex items-start gap-5">
      <LiturgicalColor color={day.color} className="h-28 w-16 shrink-0" />
      <div className="min-w-0">
        <p className="text-gold font-semibold">
          {date === today ? "Liturgia de hoje" : "Liturgia do dia"}
        </p>
        <h2 className="font-display mt-1 text-3xl leading-none font-semibold text-balance">
          {day.title}
        </h2>
        <p className="text-muted mt-2 first-letter:uppercase">
          {longDate.format(new Date(date))}
        </p>
        <p className="mt-2">
          {[day.rank, day.season, `cor ${day.color}`, `Ano ${day.sundayCycle}`]
            .filter(Boolean)
            .join(", ")}
        </p>
        <Link
          to={`/liturgy?date=${date}#readings`}
          className="bg-gold text-nave mt-5 inline-block rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
        >
          Ler as leituras
        </Link>
        {date !== today && (
          <Link
            to="/"
            preventScrollReset
            className="text-gold mt-4 block w-fit font-semibold underline underline-offset-4"
          >
            Voltar para hoje
          </Link>
        )}
      </div>
    </div>
  );
};

export default DaySummary;
