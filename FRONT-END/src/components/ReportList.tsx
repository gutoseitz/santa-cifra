import { useState } from "react";
import { Link } from "react-router";
import { findSavedRecording } from "../data/recordings";
import { callAccountApi } from "../utils/account";
import { errorMessage } from "../utils/api";
import { useReports } from "../utils/reports";

const ReportList = () => {
  const { reports, error: loadError, reload } = useReports();
  const [error, setError] = useState("");

  const resolve = async (id: number) => {
    setError("");
    try {
      await callAccountApi(`/reports/${id}`, { method: "DELETE" });
      reload();
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };

  return (
    <section className="mt-8">
      <h2 className="text-2xl font-semibold">Avisos de problema</h2>
      <p role="alert" className="mt-2 text-[#ff9b8f] empty:hidden">
        {error || loadError}
      </p>
      {reports?.length === 0 && (
        <p className="text-muted mt-2">Nenhum aviso.</p>
      )}
      <ul className="mt-3 flex flex-col gap-4">
        {reports?.map(({ id, slug, message, contact, createdAt }) => (
          <li key={id} className="border-line rounded-2xl border p-5">
            <Link
              to={`/song/${slug}`}
              className="hover:text-gold text-xl font-semibold"
            >
              {findSavedRecording(slug).title}
            </Link>
            <p className="mt-2 wrap-anywhere whitespace-pre-wrap">{message}</p>
            <p className="text-muted mt-2 wrap-anywhere">
              {new Date(createdAt).toLocaleDateString("pt-BR")}
              {contact ? `, por ${contact}` : ", sem e-mail para resposta"}
            </p>
            <button
              type="button"
              onClick={() => resolve(id)}
              className="bg-panel hover:bg-line mt-3 rounded-lg px-4 py-2 font-semibold"
            >
              Marcar como resolvido
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ReportList;
