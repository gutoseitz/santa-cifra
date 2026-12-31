import { useState } from "react";
import { Link } from "react-router";
import { findSavedRecording } from "../data/recordings";
import { parseSheet } from "../utils/parseSheet";
import { syncSheets, useAccount } from "../utils/account";
import { hasApi } from "../utils/api";
import { psalmSheet, usePsalm } from "../utils/psalms";
import { refreshPublished, usePublishedSheet } from "../utils/publishedSheets";
import { deleteSheet, saveSheet, useSheet } from "../utils/savedSheets";
import { useSharedSheet, type SharedList } from "../utils/sharedLists";
import AddToList from "./AddToList";
import ListenLinks from "./ListenLinks";
import PsalmCredit from "./PsalmCredit";
import PublishedNotice from "./PublishedNotice";
import PublishPanel from "./PublishPanel";
import SheetForm from "./SheetForm";
import SongHeading from "./SongHeading";
import SongView from "./SongView";

const buttonStyle = "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold";

type Props = { slug: string; sharedList?: SharedList };

const RecordingView = ({ slug, sharedList }: Props) => {
  const { session, statuses } = useAccount();
  const text = useSheet(slug);
  const published = usePublishedSheet(slug);
  const shared = useSharedSheet(sharedList, slug);
  const psalm = usePsalm(slug);
  // Fora do catálogo, o título vem da própria cifra.
  const recording = findSavedRecording(
    slug,
    text || published?.text || shared.text,
  );
  const [editing, setEditing] = useState(false);
  const ownSheet = parseSheet(text);
  // A cifra da própria pessoa vem antes da publicada, e a do amigo vem depois.
  const sungSheet =
    ownSheet ?? parseSheet(published?.text ?? "") ?? parseSheet(shared.text);
  // Um salmo sem nenhuma delas usa a cifra simples do site.
  const psalmDay = sungSheet || shared.loading ? undefined : psalm.found;
  const sheet = sungSheet ?? (psalmDay && psalmSheet(psalmDay));

  const save = (newText: string) => {
    if (!saveSheet(recording.slug, newText)) return false;
    // Se a cifra da pessoa é a da música, a mudança pode ter ido ao ar.
    syncSheets().then(refreshPublished);
    setEditing(false);
    window.scrollTo(0, 0);
    return true;
  };

  const remove = () => {
    const warning =
      statuses[recording.slug] === "published"
        ? " Só a sua cópia será apagada; a cifra da música continua no ar."
        : "";
    if (!window.confirm(`Apagar a cifra de ${recording.title}?${warning}`))
      return;
    deleteSheet(recording.slug);
    syncSheets();
  };

  if (!sheet && (shared.loading || shared.failed || psalm.loading))
    return (
      <>
        <SongHeading
          slug={recording.slug}
          title={recording.title}
          artist={recording.artist}
          author={recording.author}
        />
        <p role="status" className="text-muted mt-6 wrap-anywhere">
          {shared.failed
            ? "Não consegui abrir a cifra. Confira a internet e abra a música de novo."
            : shared.loading
              ? `Abrindo a cifra de ${sharedList?.owner}…`
              : "Abrindo a cifra…"}
        </p>
      </>
    );

  if (!sheet || editing)
    return (
      <>
        <SongHeading
          slug={recording.slug}
          title={recording.title}
          artist={recording.artist}
          author={recording.author}
        />
        <div className="mt-5 flex flex-wrap gap-2">
          <ListenLinks title={recording.title} artist={recording.artist} />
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
          initialText={text || (published?.text ?? "")}
          onSave={save}
          onCancel={sheet ? () => setEditing(false) : undefined}
        />
      </>
    );

  return (
    <>
      <SongView
        key={
          ownSheet ? text : (published?.text ?? (shared.text || psalmDay?.date))
        }
        song={{
          slug: recording.slug,
          title: recording.title,
          artist: recording.artist,
          author: recording.author,
          ...sheet,
        }}
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <ListenLinks title={recording.title} artist={recording.artist} />
          <AddToList slug={recording.slug} />
          {(ownSheet || (published && session?.user.role === "admin")) && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={buttonStyle}
            >
              {ownSheet ? "Editar cifra" : "Corrigir cifra"}
            </button>
          )}
          {psalmDay && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={buttonStyle}
            >
              Colar outra cifra
            </button>
          )}
          {ownSheet && (
            <button type="button" onClick={remove} className={buttonStyle}>
              Apagar cifra
            </button>
          )}
        </div>
        {ownSheet ? (
          <PublishPanel slug={recording.slug} />
        ) : published ? (
          <PublishedNotice
            slug={recording.slug}
            title={recording.title}
            sheet={published}
          />
        ) : psalmDay ? (
          <p className="text-muted mt-4 max-w-2xl wrap-anywhere">
            Cifra simples do Tom da Missa ({psalmDay.psalm.reference}). Não é a
            melodia da gravação: a letra tem outra tradução e vem sem o refrão.
          </p>
        ) : (
          <p className="text-muted mt-4 wrap-anywhere">
            Cifra de {sharedList?.owner}. Só quem participa da lista vê.
          </p>
        )}
      </SongView>
      {psalmDay && <PsalmCredit date={psalmDay.date} />}
    </>
  );
};

export default RecordingView;
