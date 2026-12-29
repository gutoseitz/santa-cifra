import { Link } from "react-router";
import { findRecording } from "../data/recordings";
import { findSong } from "../data/songs";
import { songInfo } from "../utils/songInfo";
import { useTrendingSlugs } from "../utils/songViews";
import SongCover from "./SongCover";

const SONG_COUNT = 5;

const TrendingSongs = () => {
  const songs = useTrendingSlugs()
    .filter((slug) => findSong(slug) || findRecording(slug))
    .slice(0, SONG_COUNT)
    .map(songInfo);
  if (songs.length === 0) return null;

  return (
    <section className="mt-14">
      <h2 className="font-display text-3xl font-semibold">Músicas em alta</h2>
      <p className="text-muted mt-1 mb-4">
        As mais vistas no site nos últimos 30 dias.
      </p>
      <ol className="max-w-2xl">
        {songs.map(({ slug, title, artist }, index) => (
          <li key={slug}>
            <Link
              to={`/song/${slug}`}
              className="hover:bg-panel -mx-2 flex items-center gap-4 rounded-lg p-2"
            >
              <span className="font-display text-gold w-6 shrink-0 text-center text-3xl font-semibold">
                {index + 1}
              </span>
              <SongCover
                slug={slug}
                title={title}
                className="size-14 shrink-0 rounded-md"
              />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-semibold">{title}</span>
                {artist && (
                  <span className="text-muted block truncate text-sm">
                    {artist}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default TrendingSongs;
