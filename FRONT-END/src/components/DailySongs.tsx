import { Link } from "react-router";
import { dailyMasses } from "../utils/dailyMasses";
import NoSuggestions from "./NoSuggestions";
import StainedGlass from "./StainedGlass";

// Resumo da missa: a primeira sugestão de cada momento.
const DailySongs = ({ date }: { date: string }) => {
  const masses = dailyMasses(date);
  if (masses.length === 0) return <NoSuggestions />;

  return (
    <div className="flex flex-col gap-8">
      {masses.map((mass) => (
        <section key={mass.url}>
          {mass.name && (
            <h3 className="mb-2 text-xl font-semibold">{mass.name}</h3>
          )}
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {mass.moments.map(({ label, recordings: [song] }) => (
              <li key={label}>
                <Link
                  to={`/song/${song.slug}`}
                  className="hover:bg-panel -mx-2 flex items-center gap-4 rounded-lg p-2"
                >
                  <StainedGlass
                    design={mass.day.color}
                    className="size-12 shrink-0 rounded-md"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="text-gold block text-sm font-semibold">
                      {label}
                    </span>
                    <span className="line-clamp-2 font-semibold">
                      {song.title}
                    </span>
                    {song.artist && (
                      <span className="text-muted block truncate text-sm">
                        {song.artist}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link
        to={`/liturgy?date=${date}`}
        className="text-gold self-start font-semibold underline underline-offset-4"
      >
        Ver todas as opções deste dia
      </Link>
    </div>
  );
};

export default DailySongs;
