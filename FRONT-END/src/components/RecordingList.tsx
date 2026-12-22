import { Link } from "react-router";
import type { Recording } from "../data/recordings";
import { findAuthor, findSong } from "../data/songs";
import { usePublishedSlugs } from "../utils/publishedSheets";
import { loadSheet, useSheetsVersion } from "../utils/savedSheets";
import AuthorImage from "./AuthorImage";

const RecordingList = ({ recordings }: { recordings: Recording[] }) => {
  useSheetsVersion();
  const publishedSlugs = usePublishedSlugs();

  return (
    <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
      {recordings.map((recording) => {
        const author = findAuthor(recording.author);
        const hasSheet =
          findSong(recording.slug) ||
          loadSheet(recording.slug) ||
          publishedSlugs.has(recording.slug);
        return (
          <li key={recording.slug}>
            <Link
              to={`/song/${recording.slug}`}
              className="hover:bg-panel -mx-2 flex items-center gap-4 rounded-lg p-2"
            >
              {author && (
                <AuthorImage
                  author={author}
                  className="size-12 shrink-0 rounded-md"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-semibold">
                  {recording.title}
                </span>
                {recording.artist && (
                  <span className="text-muted block truncate text-sm">
                    {recording.artist}
                  </span>
                )}
              </span>
              {hasSheet && (
                <span className="text-gold text-sm font-semibold">
                  Cifra pronta
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default RecordingList;
