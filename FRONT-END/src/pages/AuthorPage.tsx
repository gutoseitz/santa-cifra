import { useParams } from "react-router";
import AuthorImage from "../components/AuthorImage";
import RecordingList from "../components/RecordingList";
import SongList from "../components/SongList";
import { recordings } from "../data/recordings";
import { findAuthor, songs } from "../data/songs";
import NotFound from "./NotFound";

const AuthorPage = () => {
  const author = findAuthor(useParams().slug);
  if (!author) return <NotFound />;

  const authorSongs = songs.filter((song) => song.author === author.slug);
  const authorRecordings = recordings.filter(
    (recording) => recording.author === author.slug,
  );

  return (
    <>
      <title>{`${author.name} | Tom da Missa`}</title>
      <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center">
        <AuthorImage author={author} className="size-44 shrink-0 rounded-2xl" />
        <div>
          <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
            {author.name}
          </h1>
          <p className="text-muted mt-3 text-lg">{author.description}</p>
          {author.photo && (
            <p className="text-muted mt-3 text-sm">
              {author.photo.license ? "Foto recortada de " : "Imagem: "}
              <a
                href={author.photo.source}
                className="hover:text-ink underline underline-offset-4"
              >
                {author.photo.credit}
              </a>
              {author.photo.license && (
                <>
                  , licença{" "}
                  <a
                    href={author.photo.license.url}
                    className="hover:text-ink underline underline-offset-4"
                  >
                    {author.photo.license.name}
                  </a>
                </>
              )}
            </p>
          )}
        </div>
      </div>

      {authorSongs.length > 0 && <SongList songs={authorSongs} />}
      {authorRecordings.length > 0 && (
        <section>
          <h2 className="font-display mb-4 text-3xl font-semibold">Cifras</h2>
          <RecordingList recordings={authorRecordings} />
        </section>
      )}
    </>
  );
};

export default AuthorPage;
