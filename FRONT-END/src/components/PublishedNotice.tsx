import { useState } from "react";
import { callAccountApi, syncSheets, useAccount } from "../utils/account";
import { errorMessage } from "../utils/api";
import {
  refreshPublished,
  rightsLabels,
  type PublishedSheet,
} from "../utils/publishedSheets";

const linkStyle = "text-gold underline underline-offset-4";

const reportUrl = (title: string) =>
  `https://github.com/gutoseitz/santa-cifra/issues/new?${new URLSearchParams({
    title: `Cifra de ${title}`,
    body: "Conte o que precisa ser corrigido ou por que a cifra deve sair do site.",
  })}`;

type Props = { slug: string; title: string; sheet: PublishedSheet };

const PublishedNotice = ({ slug, title, sheet }: Props) => {
  const { session } = useAccount();
  const [error, setError] = useState("");

  const remove = async () => {
    if (!window.confirm(`Tirar do ar a cifra de ${title}?`)) return;
    setError("");
    try {
      await callAccountApi(`/sheets/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      refreshPublished();
      syncSheets();
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };

  return (
    <div className="text-muted mt-4 max-w-2xl wrap-anywhere">
      <p>
        {sheet.sender
          ? `Cifra enviada por ${sheet.sender}. `
          : "Cifra enviada por alguém que não tem mais conta no site. "}
        {rightsLabels[sheet.rights]}: {sheet.note}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-5">
        <a
          href={reportUrl(title)}
          target="_blank"
          rel="noreferrer"
          className={linkStyle}
        >
          Avisar um problema
        </a>
        {session?.user.role === "admin" && (
          <button type="button" onClick={remove} className={linkStyle}>
            Tirar do ar
          </button>
        )}
      </p>
      <p role="alert" className="text-[#ff9b8f] empty:hidden">
        {error}
      </p>
    </div>
  );
};

export default PublishedNotice;
