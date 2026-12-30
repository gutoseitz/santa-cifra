import { Link } from "react-router";
import { usePublishedSlugs } from "../utils/publishedSheets";
import { useSheetsVersion } from "../utils/savedSheets";
import type { Setlist } from "../utils/setlists";
import { hasSheet, songInfo } from "../utils/songInfo";
import SongCover from "./SongCover";

type Props = { list: Setlist; sheetSlugs?: string[] };

const SetlistSongs = ({ list, sheetSlugs = [] }: Props) => {
  const publishedSlugs = usePublishedSlugs();
  useSheetsVersion();

  return (
    <ol className="mt-3 max-w-3xl">
      {list.slugs.map((slug, index) => {
        const { title, artist } = songInfo(slug);
        const ready =
          hasSheet(slug, publishedSlugs) || sheetSlugs.includes(slug);
        return (
          <li
            key={slug}
            className="border-line flex items-center gap-1 border-b py-2 sm:gap-2"
          >
            <span className="text-gold w-7 shrink-0 font-mono">
              {index + 1}
            </span>
            <SongCover
              slug={slug}
              title={title}
              className="mr-2 size-10 shrink-0 rounded-md"
            />
            <Link
              to={`/song/${slug}?list=${list.id}`}
              className="hover:text-gold min-w-0 flex-1 py-1"
            >
              <span className="line-clamp-2 font-semibold">{title}</span>
              <span className="text-muted block truncate text-sm">
                {[artist, !ready && "Falta a cifra"]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
};

export default SetlistSongs;
