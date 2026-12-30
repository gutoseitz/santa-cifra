import { useDaySuggestions } from "../utils/daySuggestions";
import NoSuggestions from "./NoSuggestions";
import RecordingList from "./RecordingList";

// Momentos abertos continuam abertos para quem vê uma música e volta.
const openMoments = new Set<string>();

const MassRepertoire = ({ date }: { date: string }) => {
  const masses = useDaySuggestions(date);

  if (masses.length === 0) return <NoSuggestions />;

  return (
    <div className="flex flex-col gap-10">
      {masses.map((mass) => (
        <section key={mass.url}>
          {mass.name && (
            <h3 className="mb-3 text-2xl font-semibold">{mass.name}</h3>
          )}
          <div className="border-line border-t">
            {mass.moments.map(({ label, recordings }) => {
              const key = `${date} ${mass.url} ${label}`;
              return (
                <details
                  key={key}
                  open={openMoments.has(key)}
                  onToggle={(event) => {
                    if (event.currentTarget.open) openMoments.add(key);
                    else openMoments.delete(key);
                  }}
                  className="group border-line border-b"
                >
                  <summary className="hover:text-gold flex cursor-pointer list-none items-center gap-3 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="text-lg font-semibold">{label}</span>
                    <span className="text-muted ml-auto text-sm">
                      {recordings.length}{" "}
                      {recordings.length === 1 ? "sugestão" : "sugestões"}
                    </span>
                    <svg
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                      className="text-gold size-5 shrink-0 fill-none stroke-current stroke-2 group-open:rotate-180"
                    >
                      <path d="m5 7.5 5 5 5-5" />
                    </svg>
                  </summary>
                  <div className="pb-4">
                    <RecordingList recordings={recordings} />
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

export default MassRepertoire;
