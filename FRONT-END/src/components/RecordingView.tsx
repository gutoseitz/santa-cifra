import { useState } from "react";
import type { Recording } from "../data/recordings";
import { parseSheet } from "../utils/parseSheet";
import { Link } from "react-router";
import { syncSheets, useAccount } from "../utils/account";
import { hasApi } from "../utils/api";
import { rightsLabels, usePublishedSheet } from "../utils/publishedSheets";
import { deleteSheet, saveSheet, useSheet } from "../utils/savedSheets";
import AddToList from "./AddToList";
import PublishPanel from "./PublishPanel";
import SheetForm from "./SheetForm";
import SongHeading from "./SongHeading";
import SongView from "./SongView";

const buttonStyle = "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold";

const cifraClubSearch = ({ title, artist }: Recording) =>
  `https://www.cifraclub.com.br/?q=${encodeURIComponent(`${title} ${artist}`.trim())}`;

const RecordingView = ({ recording }: { recording: Recording }) => {
  const { session } = useAccount();
  const text = useSheet(recording.slug);
  const published = usePublishedSheet(recording.slug);
  const [editing, setEditing] = useState(false);
  const ownSheet = parseSheet(text);
  // A cifra da própria pessoa vem antes da publicada.
  const sheet = ownSheet ?? (published && parseSheet(published.text));

  const save = (newText: string) => {
    if (!saveSheet(recording.slug, newText)) return false;
    syncSheets();
    setEditing(false);
    window.scrollTo(0, 0);
    return true;
  };

  const remove = () => {
    if (!window.confirm(`Apagar a cifra de ${recording.title}?`)) return;
    deleteSheet(recording.slug);
    syncSheets();
  };

  const links = [
    { label: "Ver cifra no Músicas para Missa", url: recording.massUrl },
    { label: "Ver cifra no Cifra Club", url: recording.cifraClubUrl },
    {
      label: "Procurar no Cifra Club",
      url: recording.cifraClubUrl ? undefined : cifraClubSearch(recording),
    },
    { label: "Ouvir no Apple Music", url: recording.listenUrl },
  ].map(
    ({ label, url }) =>
      url && (
        <a
          key={label}
          href={url}
          target="_blank"
          rel="noreferrer"
          className={buttonStyle}
        >
          {label}
        </a>
      ),
  );

  if (!sheet || editing)
    return (
      <>
        <SongHeading
          title={recording.title}
          artist={recording.artist}
          author={recording.author}
        />
        <div className="mt-5 flex flex-wrap gap-2">
          {links}
          <AddToList slug={recording.slug} />
        </div>
        {hasApi && !session && (
          <p className="mt-6 max-w-3xl">
            Já colou esta cifra em outro aparelho?{" "}
            <Link
              to="/login"
              className="text-gold font-semibold underline underline-offset-4"
            >
              Entre na sua conta
            </Link>{" "}
            para ela aparecer aqui.
          </p>
        )}
        <SheetForm
          initialText={text}
          onSave={save}
          onCancel={sheet ? () => setEditing(false) : undefined}
        />
      </>
    );

  return (
    <SongView
      key={ownSheet ? text : published?.text}
      song={{
        title: recording.title,
        artist: recording.artist,
        author: recording.author,
        ...sheet,
      }}
    >
      <div className="mt-5 flex flex-wrap gap-2">
        {links}
        <AddToList slug={recording.slug} />
        <button
          type="button"
          onClick={() => setEditing(true)}
          className={buttonStyle}
        >
          {ownSheet ? "Editar cifra" : "Colar outra versão"}
        </button>
        {ownSheet && (
          <button type="button" onClick={remove} className={buttonStyle}>
            Apagar cifra
          </button>
        )}
      </div>
      {ownSheet ? (
        <PublishPanel slug={recording.slug} />
      ) : (
        published && (
          <p className="text-muted mt-4 max-w-2xl wrap-anywhere">
            Cifra enviada por {published.sender}.{" "}
            {rightsLabels[published.rights]}: {published.note}
          </p>
        )
      )}
    </SongView>
  );
};

export default RecordingView;
