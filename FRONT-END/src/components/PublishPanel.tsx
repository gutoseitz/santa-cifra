import { useState } from "react";
import {
  requestPublication,
  useAccount,
  withdrawPublication,
  type Rights,
} from "../utils/account";
import { errorMessage } from "../utils/api";
import { refreshPublished } from "../utils/publishedSheets";

const options: { value: Rights; label: string; hint: string }[] = [
  {
    value: "own",
    label: "Eu compus a letra e a música",
    hint: "Diga quem compôs a letra e a música.",
  },
  {
    value: "authorized",
    label: "Tenho autorização por escrito",
    hint: "Diga quem autorizou, quando e o que foi liberado.",
  },
  {
    value: "public-domain",
    label: "Está em domínio público",
    hint: "Diga os autores e o ano, incluindo a tradução.",
  },
];

const statusTexts = {
  private: "",
  pending:
    "Em revisão. Depois de aprovada, ela passa a ser a cifra da música para todos.",
  published: "Esta é a cifra da música que todos veem.",
  rejected: "Não foi aprovada. Só você vê esta cifra.",
};

const buttonStyle = "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold";

const PublishPanel = ({ slug }: { slug: string }) => {
  const { session, statuses } = useAccount();
  const [open, setOpen] = useState(false);
  const [rights, setRights] = useState<Rights>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!session) return null;

  const status = statuses[slug] ?? "private";
  const isAdmin = session.user.role === "admin";
  const isPublic = status === "pending" || status === "published";

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      refreshPublished();
      setOpen(false);
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  return (
    <section className="mt-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {isPublic ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => withdrawPublication(slug))}
            className={buttonStyle}
          >
            {status === "published" ? "Tirar do ar" : "Cancelar envio"}
          </button>
        ) : (
          !open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={buttonStyle}
            >
              Publicar para todos
            </button>
          )
        )}
        {statusTexts[status] && (
          <p className="text-muted">{statusTexts[status]}</p>
        )}
      </div>

      {open && !isPublic && (
        <form
          className="border-line mt-2 max-w-xl rounded-2xl border p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const note = String(new FormData(event.currentTarget).get("note"));
            if (rights) run(() => requestPublication(slug, rights, note));
          }}
        >
          <fieldset>
            <legend className="font-semibold">
              Por que esta cifra pode ser publicada?
            </legend>
            {options.map(({ value, label }) => (
              <label key={value} className="mt-2 flex items-center gap-3">
                <input
                  type="radio"
                  name="rights"
                  required
                  checked={rights === value}
                  onChange={() => setRights(value)}
                  className="accent-gold size-4"
                />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="mt-4 block font-semibold">
            Explicação
            <span className="text-muted block font-normal">
              {options.find(({ value }) => value === rights)?.hint ??
                "Escolha uma opção acima."}{" "}
              Este texto e o seu nome aparecem junto da cifra.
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
          <div className="mt-3 flex gap-3">
            <button
              disabled={busy}
              className="bg-gold text-nave rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
            >
              {isAdmin ? "Publicar agora" : "Enviar para revisão"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={buttonStyle}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
      <p role="alert" className="mt-2 text-[#ff9b8f]">
        {error}
      </p>
    </section>
  );
};

export default PublishPanel;
