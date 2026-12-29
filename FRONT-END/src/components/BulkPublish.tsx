import { useState, type FormEvent } from "react";
import { publishPublicDomain, useAccount } from "../utils/account";
import { errorMessage } from "../utils/api";
import { refreshPublished, usePublishedSlugs } from "../utils/publishedSheets";
import type { SongInfo } from "../utils/songInfo";

const buttonStyle = "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold";

const countSheets = (count: number) =>
  count === 1 ? "1 cifra" : `${count} cifras`;

const BulkPublish = ({ recordings }: { recordings: SongInfo[] }) => {
  const { session, statuses } = useAccount();
  const publishedSlugs = usePublishedSlugs();
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  if (session?.user.role !== "admin") return null;

  // Sem situação conhecida, a conta ainda não respondeu sobre a cifra.
  const waiting = recordings.filter(
    ({ slug }) => statuses[slug] && statuses[slug] !== "published",
  );
  const slugs = waiting
    .map(({ slug }) => slug)
    .filter((slug) => chosen.has(slug));
  const allChosen = slugs.length === waiting.length;

  const toggle = (slug: string) => {
    const next = new Set(chosen);
    if (!next.delete(slug)) next.add(slug);
    setChosen(next);
  };

  const publish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note"));
    setBusy(true);
    setError("");
    try {
      const count = await publishPublicDomain(slugs, note);
      refreshPublished();
      setChosen(new Set());
      setOpen(false);
      setMessage(`Pronto: ${countSheets(count)} no ar para todos.`);
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  return (
    <section>
      {!open && waiting.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setMessage("");
            setOpen(true);
          }}
          className={buttonStyle}
        >
          Publicar várias para todos
        </button>
      )}
      <p role="status" className="text-gold mt-2">
        {message}
      </p>

      {open && (
        <form
          onSubmit={publish}
          className="border-line max-w-2xl rounded-2xl border p-5"
        >
          <fieldset disabled={busy}>
            <legend className="sr-only">Publicar várias cifras</legend>
            <h2 className="text-2xl font-semibold">
              Publicar cifras em domínio público
            </h2>
            <p className="text-muted mt-2">
              Marque só as músicas em que a letra, a melodia e a tradução estão
              em domínio público. As que dependem de autorização ficam de fora.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setChosen(
                    new Set(allChosen ? [] : waiting.map(({ slug }) => slug)),
                  )
                }
                className={buttonStyle}
              >
                {allChosen ? "Desmarcar todas" : "Marcar todas"}
              </button>
              <span className="text-muted">
                {slugs.length} de {waiting.length} marcadas
              </span>
            </div>
            <ul className="border-line mt-4 max-h-96 overflow-y-auto border-y py-2">
              {waiting.map(({ slug, title, artist }) => (
                <li key={slug}>
                  <label className="flex cursor-pointer items-start gap-3 py-2">
                    <input
                      type="checkbox"
                      checked={chosen.has(slug)}
                      onChange={() => toggle(slug)}
                      className="accent-gold mt-1 size-4 shrink-0"
                    />
                    <span>
                      {title}
                      {artist && (
                        <span className="text-muted block">{artist}</span>
                      )}
                      {publishedSlugs.has(slug) && (
                        <span className="text-gold block">
                          Já tem cifra publicada. Esta vai substituir a atual.
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <label className="mt-4 block font-semibold">
              Explicação
              <span className="text-muted block font-normal">
                Diga por que estão em domínio público. Este texto e o seu nome
                aparecem junto de cada cifra marcada.
              </span>
              <textarea
                name="note"
                required
                minLength={5}
                maxLength={500}
                rows={3}
                className="border-line bg-panel mt-2 w-full rounded-lg border px-4 py-2.5 font-normal"
              />
            </label>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                disabled={slugs.length === 0}
                className="bg-gold text-nave rounded-lg px-5 py-2.5 font-semibold hover:bg-white disabled:opacity-50"
              >
                {busy
                  ? "Publicando..."
                  : `Publicar ${countSheets(slugs.length)}`}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={buttonStyle}
              >
                Cancelar
              </button>
            </div>
          </fieldset>
        </form>
      )}
      <p role="alert" className="mt-2 text-[#ff9b8f]">
        {error}
      </p>
    </section>
  );
};

export default BulkPublish;
