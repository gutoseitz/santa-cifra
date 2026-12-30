import { Link } from "react-router";
import type { Recording } from "../data/recordings";
import { usePublishedSlugs } from "../utils/publishedSheets";
import { useSheetsVersion } from "../utils/savedSheets";
import { hasSheet } from "../utils/songInfo";
import SongCover from "./SongCover";

type Props = {
  recordings: Recording[];
  // Trecho da letra em que a busca achou a música.
  excerpts?: Map<string, string | undefined>;
};

const RecordingList = ({ recordings, excerpts }: Props) => {
  useSheetsVersion();
  const publishedSlugs = usePublishedSlugs();

  return (
    <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
      {recordings.map((recording) => {
        return (
          <li key={recording.slug}>
            <Link
              to={`/song/${recording.slug}`}
              className="hover:bg-panel -mx-2 flex items-center gap-4 rounded-lg p-2"
            >
              <SongCover
                slug={recording.slug}
                title={recording.title}
                className="size-12 shrink-0 rounded-md"
              />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-semibold">
                  {recording.title}
                </span>
                {recording.artist && (
                  <span className="text-muted block truncate text-sm">
                    {recording.artist}
                  </span>
                )}
                {excerpts?.get(recording.slug) && (
                  <span className="mt-1 line-clamp-2 text-sm italic">
                    “{excerpts.get(recording.slug)}”
                  </span>
                )}
              </span>
              {hasSheet(recording.slug, publishedSlugs) && (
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
