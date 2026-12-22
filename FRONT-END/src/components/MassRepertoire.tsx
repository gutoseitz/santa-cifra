import { dailyMasses } from "../utils/dailyMasses";
import NoSuggestions from "./NoSuggestions";
import RecordingList from "./RecordingList";

const linkStyle = "text-gold underline underline-offset-4";

const MassRepertoire = ({ date }: { date: string }) => {
  const masses = dailyMasses(date);

  if (masses.length === 0) return <NoSuggestions />;

  return (
    <div className="flex flex-col gap-12">
      {masses.map((mass) => (
        <section key={mass.url}>
          {mass.name && (
            <h3 className="mb-4 text-2xl font-semibold">{mass.name}</h3>
          )}
          <div className="flex flex-col gap-6">
            {mass.moments.map(({ label, recordings }) => (
              <section key={label}>
                <h4 className="text-gold mb-1 text-lg font-semibold">
                  {label}
                </h4>
                <RecordingList recordings={recordings} />
              </section>
            ))}
          </div>
          <p className="text-muted mt-6">
            Sugestões do{" "}
            <a
              href={mass.url}
              target="_blank"
              rel="noreferrer"
              className={linkStyle}
            >
              Músicas para Missa
            </a>
            , que tem mais opções para este dia.
          </p>
        </section>
      ))}
    </div>
  );
};

export default MassRepertoire;
