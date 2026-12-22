import { useState } from "react";
import type { Recording } from "../data/recordings";
import { parseSheet } from "../utils/parseSheet";
import { deleteSheet, loadSheet, saveSheet } from "../utils/savedSheets";
import SheetForm from "./SheetForm";
import SongHeading from "./SongHeading";
import SongView from "./SongView";

const buttonStyle = "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold";

const cifraClubSearch = ({ title, artist }: Recording) =>
  `https://www.cifraclub.com.br/?q=${encodeURIComponent(`${title} ${artist}`.trim())}`;

const RecordingView = ({ recording }: { recording: Recording }) => {
  const [text, setText] = useState(() => loadSheet(recording.slug));
  const [editing, setEditing] = useState(false);
  const sheet = parseSheet(text);

  const save = (newText: string) => {
    if (!saveSheet(recording.slug, newText)) return false;
    setText(newText);
    setEditing(false);
    window.scrollTo(0, 0);
    return true;
  };

  const remove = () => {
    if (!window.confirm(`Apagar a cifra de ${recording.title}?`)) return;
    deleteSheet(recording.slug);
    setText("");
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
        <div className="mt-5 flex flex-wrap gap-2">{links}</div>
        <SheetForm
          initialText={text}
          onSave={save}
          onCancel={sheet ? () => setEditing(false) : undefined}
        />
      </>
    );

  return (
    <SongView
      key={text}
      song={{
        title: recording.title,
        artist: recording.artist,
        author: recording.author,
        ...sheet,
      }}
    >
      <div className="mt-5 flex flex-wrap gap-2">
        {links}
        <button
          type="button"
          onClick={() => setEditing(true)}
          className={buttonStyle}
        >
          Editar cifra
        </button>
        <button type="button" onClick={remove} className={buttonStyle}>
          Apagar cifra
        </button>
      </div>
    </SongView>
  );
};

export default RecordingView;
