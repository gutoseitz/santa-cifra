import { Link } from "react-router";
import { findAuthor } from "../data/songs";
import type { Recording } from "../data/recordings";
import { loadSheet } from "../utils/savedSheets";
import AuthorImage from "./AuthorImage";

const RecordingList = ({ recordings }: { recordings: Recording[] }) => {
  return (
    <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
      {recordings.map((recording) => {
        const author = findAuthor(recording.author);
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
                <span className="block truncate font-semibold">
                  {recording.title}
                </span>
                <span className="text-muted block truncate text-sm">
                  {author?.name}, {recording.album}
                </span>
              </span>
              <span className="text-gold text-sm font-semibold">
                {loadSheet(recording.slug) ? "Ver cifra" : "Colar cifra"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default RecordingList;
