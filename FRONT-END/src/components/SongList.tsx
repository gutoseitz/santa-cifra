import { Link } from "react-router";
import { authorName, type Song } from "../data/songs";
import SongCover from "./SongCover";

const SongList = ({ songs }: { songs: Song[] }) => {
  return (
    <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
      {songs.map((song) => (
        <li key={song.slug}>
          <Link
            to={`/song/${song.slug}`}
            className="hover:bg-panel -mx-2 flex items-center gap-4 rounded-lg p-2"
          >
            <SongCover
              slug={song.slug}
              title={song.title}
              className="size-12 shrink-0 rounded-md"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{song.title}</span>
              <span className="text-muted block truncate text-sm">
                {authorName(song)}
              </span>
            </span>
            <span className="text-gold font-mono text-sm">
              <span className="sr-only">Tom: </span>
              {song.key}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default SongList;
