import { Link } from "react-router";
import { firstDailyDate, lastDailyDate } from "../utils/dailyMasses";
import { useDaySuggestions } from "../utils/daySuggestions";
import RecordingList from "./RecordingList";

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: "UTC",
});

type Props = { date: string; moment?: string };

// Músicas sugeridas para as missas de um dia, de todos os momentos ou de um só.
const DaySongs = ({ date, moment }: Props) => {
  const masses = useDaySuggestions(date);
  const visible = masses
    .map((mass) => ({
      ...mass,
      moments: mass.moments.filter(({ label }) => !moment || label === moment),
    }))
    .filter(({ moments }) => moments.length > 0);

  if (visible.length === 0)
    return (
      <p className="text-muted max-w-2xl">
        {masses.length > 0
          ? `Não há sugestão de ${moment} para este dia. Alguns cantos não entram em todas as missas.`
          : `Ainda não há sugestões para este dia. Elas vão de ${shortDate.format(new Date(firstDailyDate))} a ${shortDate.format(new Date(lastDailyDate))}.`}
      </p>
    );

  return (
    <div className="flex flex-col gap-10">
      {visible.map((mass) => (
        <section key={mass.url} className="flex flex-col gap-8">
          {mass.name && (
            <h2 className="font-display text-3xl font-semibold">{mass.name}</h2>
          )}
          {mass.moments.map(({ label, recordings }) => (
            <section key={label}>
              <h3 className="mb-2 text-xl font-semibold">
                {moment ? (
                  label
                ) : (
                  <Link
                    to={`/songs?${new URLSearchParams({ moment: label, date })}`}
                    preventScrollReset
                    className="hover:text-gold"
                  >
                    {label}
                  </Link>
                )}
              </h3>
              <RecordingList recordings={recordings} />
            </section>
          ))}
        </section>
      ))}
    </div>
  );
};

export default DaySongs;
