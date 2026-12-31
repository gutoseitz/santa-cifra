import { useEffect, useState } from "react";
import { callAccountApi, syncSheets } from "../utils/account";
import { errorMessage } from "../utils/api";

type Share = { code: string | null; members: { id: number; name: string }[] };

const buttonStyle = "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold";

// O código vai depois do # para não aparecer nos registros de nenhum servidor.
const inviteUrl = (code: string) =>
  `${window.location.origin}${import.meta.env.BASE_URL}invite#${code}`;

const ShareList = ({ id, name }: { id: string; name: string }) => {
  const [share, setShare] = useState<Share>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const path = `/my/lists/${id}/share`;

  useEffect(() => {
    let active = true;
    callAccountApi<Share>(path).then(
      (found) => active && setShare(found),
      (problem) => active && setError(errorMessage(problem)),
    );
    return () => {
      active = false;
    };
  }, [path]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await action();
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  const create = () =>
    run(async () => {
      // Uma lista recém-criada precisa chegar à conta antes do convite.
      await syncSheets();
      setShare(await callAccountApi<Share>(path, { method: "POST" }));
    });

  const copy = async (url: string) => {
    setError("");
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copiado. Agora é só colar na conversa.");
    } catch {
      setError("O navegador não deixou copiar. Selecione o link e copie.");
    }
  };

  const remove = (member: Share["members"][number]) => {
    if (
      !window.confirm(
        `Remover ${member.name} da lista? O link atual deixa de valer para novos convites, e quem já participa continua.`,
      )
    )
      return;
    run(async () => {
      setShare(
        await callAccountApi<Share>(`${path}/members/${member.id}`, {
          method: "DELETE",
        }),
      );
      setMessage("Pronto. Para convidar mais gente, envie o link novo.");
    });
  };

  const stop = () => {
    if (
      !window.confirm(
        "Parar de compartilhar? O link deixa de valer e todos os participantes perdem o acesso.",
      )
    )
      return;
    run(async () => {
      await callAccountApi(path, { method: "DELETE" });
      setShare({ code: null, members: [] });
      setMessage("A lista voltou a ser só sua.");
    });
  };

  const url = share?.code && inviteUrl(share.code);

  return (
    <section className="border-line mt-5 max-w-2xl rounded-2xl border p-5">
      <h2 className="text-xl font-semibold">Convidar amigos</h2>
      <p className="text-muted mt-2">
        Quem abrir o link e entrar na própria conta pode ver e tocar esta lista.
        Só você muda as músicas. As cifras que só você tem também aparecem para
        quem participa, nas músicas desta lista.
      </p>

      {share && !url && (
        <button
          type="button"
          disabled={busy}
          onClick={create}
          className="bg-gold text-nave mt-4 rounded-lg px-5 py-2 font-semibold hover:bg-white"
        >
          Criar link de convite
        </button>
      )}

      {url && (
        <>
          <input
            readOnly
            value={url}
            aria-label="Link de convite"
            onFocus={(event) => event.currentTarget.select()}
            className="border-line bg-panel mt-4 w-full rounded-lg border px-4 py-2 font-mono text-sm"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copy(url)}
              className="bg-gold text-nave rounded-lg px-5 py-2 font-semibold hover:bg-white"
            >
              Copiar link
            </button>
            {"share" in navigator && (
              <button
                type="button"
                onClick={() =>
                  // Fechar a janela de envio sem escolher ninguém não é um erro.
                  navigator
                    .share({ title: `Lista ${name} no Tom da Missa`, url })
                    .catch(() => undefined)
                }
                className={buttonStyle}
              >
                Enviar
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={stop}
              className={buttonStyle}
            >
              Parar de compartilhar
            </button>
          </div>

          <h3 className="mt-5 font-semibold">Participantes</h3>
          {share.members.length === 0 ? (
            <p className="text-muted mt-1">Ninguém entrou ainda.</p>
          ) : (
            <ul className="mt-1">
              {share.members.map((member) => (
                <li
                  key={member.id}
                  className="border-line flex items-center gap-3 border-b py-2"
                >
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    {member.name}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Remover ${member.name}`}
                    onClick={() => remove(member)}
                    className={buttonStyle}
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <p role="status" className="text-gold mt-3 empty:hidden">
        {message}
      </p>
      <p role="alert" className="mt-3 text-[#ff9b8f] empty:hidden">
        {error}
      </p>
    </section>
  );
};

export default ShareList;
