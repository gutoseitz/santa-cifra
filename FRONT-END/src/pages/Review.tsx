import { useEffect, useState } from "react";
import { Link } from "react-router";
import ReportList from "../components/ReportList";
import { findSavedRecording } from "../data/recordings";
import { callAccountApi, useAccount, type Rights } from "../utils/account";
import { errorMessage } from "../utils/api";
import { refreshPublished, rightsLabels } from "../utils/publishedSheets";
import NotFound from "./NotFound";

type PendingSheet = {
  id: number;
  slug: string;
  text: string;
  rights: Rights;
  note: string;
  sender: string;
  senderEmail: string;
  replacesOther: boolean;
};

const Review = () => {
  const { session } = useAccount();
  const isAdmin = session?.user.role === "admin";
  const [sheets, setSheets] = useState<PendingSheet[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAdmin)
      callAccountApi<PendingSheet[]>("/review").then(setSheets, (problem) =>
        setError(errorMessage(problem)),
      );
  }, [isAdmin]);

  if (!isAdmin) return <NotFound />;

  const review = async ({ id, text }: PendingSheet, approve: boolean) => {
    setError("");
    try {
      await callAccountApi(`/review/${id}`, {
        method: "POST",
        body: { approve, text },
      });
      refreshPublished();
      setSheets(await callAccountApi<PendingSheet[]>("/review"));
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };

  return (
    <>
      <title>Revisar cifras e avisos | Tom da Missa</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Revisar cifras e avisos
      </h1>
      <ReportList />
      <h2 className="mt-10 text-2xl font-semibold">Cifras enviadas</h2>
      <p className="text-muted mt-3 max-w-2xl text-lg">
        Aprove só quando a explicação deixar claro que a letra e a música podem
        ser publicadas. Na dúvida, peça o documento a quem enviou.
      </p>
      <p role="alert" className="mt-3 text-[#ff9b8f]">
        {error}
      </p>
      {sheets?.length === 0 && (
        <p className="mt-6">Nenhuma cifra esperando revisão.</p>
      )}
      <ul className="mt-6 flex flex-col gap-10">
        {sheets?.map((sheet) => {
          const { title, artist } = findSavedRecording(sheet.slug, sheet.text);
          return (
            <li key={sheet.id} className="border-line border-t pt-6">
              <h3 className="text-2xl font-semibold">
                <Link to={`/song/${sheet.slug}`} className="hover:text-gold">
                  {title}
                </Link>
              </h3>
              {artist && <p className="text-gold">{artist}</p>}
              <p className="mt-3 wrap-anywhere">
                <strong>{rightsLabels[sheet.rights]}:</strong> {sheet.note}
              </p>
              <p className="text-muted wrap-anywhere">
                Enviada por {sheet.sender} ({sheet.senderEmail})
              </p>
              {sheet.replacesOther && (
                <p className="text-gold mt-2">
                  Já existe uma cifra publicada desta música. Aprovar troca a
                  atual por esta.
                </p>
              )}
              <pre className="bg-panel mt-4 max-h-96 overflow-auto rounded-lg p-4 font-mono text-sm">
                {sheet.text}
              </pre>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => review(sheet, true)}
                  className="bg-gold text-nave rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  onClick={() => review(sheet, false)}
                  className="bg-panel hover:bg-line rounded-lg px-5 py-2.5 font-semibold"
                >
                  Recusar
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
};

export default Review;
