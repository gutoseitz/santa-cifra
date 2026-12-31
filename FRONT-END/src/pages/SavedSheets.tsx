import { useState, type ChangeEvent } from "react";
import { Link } from "react-router";
import BulkPublish from "../components/BulkPublish";
import RecordingList from "../components/RecordingList";
import RestoreMatches from "../components/RestoreMatches";
import SyncProgress from "../components/SyncProgress";
import { findSavedRecording } from "../data/recordings";
import { syncSheets, useAccount, useIsSending } from "../utils/account";
import { hasApi } from "../utils/api";
import { todayIso } from "../utils/liturgy";
import { matchSongs, moveSheets, type SongMatch } from "../utils/matchSongs";
import {
  createBackup,
  loadAllSheets,
  readBackup,
  saveSheet,
  type Sheets,
  useSheetsVersion,
} from "../utils/savedSheets";

const buttonStyle =
  "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold cursor-pointer";

const countSheets = (count: number) =>
  count === 1 ? "1 cifra" : `${count} cifras`;

const SavedSheets = () => {
  useSheetsVersion();
  const { session, syncError } = useAccount();
  const sending = useIsSending();
  const sheets = loadAllSheets();
  const [message, setMessage] = useState("");
  const [restoring, setRestoring] = useState<{
    backup: Sheets;
    matches: SongMatch[];
  }>();

  const recordings = Object.entries(sheets)
    .map(([slug, text]) => findSavedRecording(slug, text))
    .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([createBackup(sheets)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `tom-da-missa-${todayIso()}.json`;
    link.click();
    // O navegador precisa do endereço até o download começar.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const backup = readBackup(await file.text());
    // Permite escolher o mesmo arquivo de novo.
    input.value = "";
    if (!backup) {
      setRestoring(undefined);
      setMessage("Este arquivo não é um backup do Tom da Missa.");
      return;
    }

    const matches = matchSongs(backup);
    if (matches.length === 0) {
      restore(backup);
      return;
    }
    setMessage("");
    setRestoring({ backup, matches });
  };

  const restore = (backup: Sheets) => {
    setRestoring(undefined);
    const current = loadAllSheets();
    const changed = Object.keys(backup).filter(
      (slug) => current[slug] && current[slug] !== backup[slug],
    );
    const replace =
      changed.length > 0 &&
      window.confirm(
        `${countSheets(changed.length)} deste navegador ${changed.length === 1 ? "é diferente" : "são diferentes"} do backup. Trocar pela versão do backup?`,
      );
    const pending = Object.entries(backup).filter(
      ([slug, text]) => !current[slug] || (replace && current[slug] !== text),
    );
    const saved = pending.filter(([slug, text]) => saveSheet(slug, text));
    syncSheets();

    if (saved.length < pending.length)
      setMessage(
        `Salvei ${countSheets(saved.length)} de ${pending.length}. O navegador está sem espaço para o resto.`,
      );
    else if (saved.length === 0)
      setMessage("Nada mudou: você já tem as cifras deste backup.");
    else
      setMessage(
        `Pronto: ${countSheets(saved.length)} do backup neste navegador.`,
      );
  };

  return (
    <>
      <title>Minhas cifras | Tom da Missa</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Minhas cifras
      </h1>
      <p className="text-muted mt-3 max-w-2xl text-lg">
        {session
          ? syncError
            ? `${syncError} Suas mudanças estão salvas neste navegador.`
            : sending
              ? "Suas cifras estão indo para a sua conta. Depois, aparecem em qualquer aparelho em que você entrar."
              : "Suas cifras estão guardadas na sua conta e aparecem em qualquer aparelho em que você entrar."
          : "As cifras que você colou ficam só neste navegador. Baixe o backup para não perder nada e para levar tudo a outro aparelho."}
        {hasApi && !session && (
          <>
            {" "}
            Ou{" "}
            <Link
              to="/login"
              className="text-gold underline underline-offset-4"
            >
              entre na sua conta
            </Link>{" "}
            para guardar tudo nela.
          </>
        )}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {recordings.length > 0 && (
          <button type="button" onClick={download} className={buttonStyle}>
            Baixar backup
          </button>
        )}
        <label
          className={`${buttonStyle} has-focus-visible:outline-gold has-focus-visible:outline-2 has-focus-visible:outline-offset-2`}
        >
          Restaurar backup
          <input
            type="file"
            accept=".json,application/json"
            onChange={chooseFile}
            className="sr-only"
          />
        </label>
      </div>
      <p role="status" className="text-gold mt-3 min-h-6">
        {message}
      </p>
      <SyncProgress />

      {restoring ? (
        <RestoreMatches
          matches={restoring.matches}
          onConfirm={(choices) =>
            restore(moveSheets(restoring.backup, choices))
          }
          onCancel={() => setRestoring(undefined)}
        />
      ) : (
        <BulkPublish recordings={recordings} />
      )}

      <section className="mt-6">
        {recordings.length > 0 ? (
          <RecordingList recordings={recordings} />
        ) : (
          <p className="text-muted">
            Você ainda não salvou nenhuma cifra. Escolha uma música em{" "}
            <Link
              to="/songs"
              className="text-gold underline underline-offset-4"
            >
              Cifras litúrgicas
            </Link>{" "}
            e cole a cifra na página dela.
          </p>
        )}
      </section>
    </>
  );
};

export default SavedSheets;
