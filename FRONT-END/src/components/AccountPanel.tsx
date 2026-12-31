import { useState } from "react";
import { Link } from "react-router";
import {
  deleteAccount,
  leave,
  syncSheets,
  useAccount,
  useIsSending,
} from "../utils/account";
import { errorMessage } from "../utils/api";
import { useReports } from "../utils/reports";
import { loadAllSheets, useSheetsVersion } from "../utils/savedSheets";
import SyncProgress from "./SyncProgress";

const buttonStyle =
  "bg-panel hover:bg-line rounded-lg px-5 py-2.5 text-center font-semibold";

const AccountPanel = () => {
  const { session, syncError } = useAccount();
  const sending = useIsSending();
  const { reports } = useReports();
  useSheetsVersion();
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [mustWait, setMustWait] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  if (!session) return null;

  const count = Object.keys(loadAllSheets()).length;
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-sm pt-6">
      <title>Minha conta | Tom da Missa</title>
      <h1 className="font-display text-4xl leading-none font-semibold wrap-anywhere">
        Olá, {session.user.name}
      </h1>
      <p className="text-muted mt-2 wrap-anywhere">{session.user.email}</p>

      <p role="status" className="mt-6">
        {syncError ? (
          <>
            {syncError} Suas mudanças estão salvas neste navegador.{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() => run(syncSheets)}
              className="text-gold underline underline-offset-4"
            >
              Tentar de novo
            </button>
          </>
        ) : sending ? (
          "Suas cifras e listas estão indo para a sua conta."
        ) : (
          `${count === 1 ? "1 cifra guardada" : `${count} cifras guardadas`} na sua conta.`
        )}
      </p>
      <SyncProgress />

      <div className="mt-6 flex flex-col gap-3">
        <Link to="/saved" className={buttonStyle}>
          Minhas cifras
        </Link>
        <Link to="/lists" className={buttonStyle}>
          Minhas listas
        </Link>
        {session.user.role === "admin" && (
          <Link to="/review" className={buttonStyle}>
            Revisar cifras e avisos
            {reports && reports.length > 0 && (
              <span className="text-gold block text-sm">
                {reports.length === 1
                  ? "1 aviso de problema"
                  : `${reports.length} avisos de problema`}
              </span>
            )}
          </Link>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setLeaving(true);
            await run(async () => setMustWait((await leave()) === "sending"));
            setLeaving(false);
          }}
          className={buttonStyle}
        >
          {leaving ? "Saindo..." : "Sair"}
        </button>
        <p role="status" className="text-gold">
          {mustWait &&
            sending &&
            "Espere o envio terminar para sair, para não perder as cifras que faltam."}
        </p>
      </div>

      {confirming ? (
        <form
          className="border-line mt-10 rounded-2xl border p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            run(() => deleteAccount(String(data.get("password"))));
          }}
        >
          <p>
            Isto apaga sua conta e suas cifras e listas. As cifras já publicadas
            continuam nas músicas, sem o seu nome; se quiser, tire do ar antes.
            Não dá para desfazer.
          </p>
          <label className="mt-4 block font-semibold">
            Sua senha
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              className="border-line bg-panel mt-1 w-full rounded-lg border px-4 py-2.5"
            />
          </label>
          <div className="mt-4 flex gap-3">
            <button
              disabled={busy}
              className="rounded-lg bg-[#b3322b] px-5 py-2.5 font-semibold hover:bg-[#d5352f]"
            >
              Excluir conta
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={buttonStyle}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="text-muted hover:text-ink mt-10 underline underline-offset-4"
        >
          Excluir minha conta
        </button>
      )}
      <p role="alert" className="mt-3 text-[#ff9b8f]">
        {error}
      </p>
    </div>
  );
};

export default AccountPanel;
