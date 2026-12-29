import { useState } from "react";
import { callAccountApi, syncSheets, useAccount } from "../utils/account";
import { errorMessage } from "../utils/api";
import {
  refreshPublished,
  rightsLabels,
  type PublishedSheet,
} from "../utils/publishedSheets";
import ReportForm from "./ReportForm";

const linkStyle = "text-gold underline underline-offset-4";

type Props = { slug: string; title: string; sheet: PublishedSheet };

const PublishedNotice = ({ slug, title, sheet }: Props) => {
  const { session } = useAccount();
  const [reporting, setReporting] = useState(false);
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
        {!reporting && (
          <button
            type="button"
            onClick={() => setReporting(true)}
            className={linkStyle}
          >
            Avisar um problema
          </button>
        )}
        {session?.user.role === "admin" && (
          <button type="button" onClick={remove} className={linkStyle}>
            Tirar do ar
          </button>
        )}
      </p>
      {reporting && (
        <ReportForm slug={slug} onClose={() => setReporting(false)} />
      )}
      <p role="alert" className="text-[#ff9b8f] empty:hidden">
        {error}
      </p>
    </div>
  );
};

export default PublishedNotice;
