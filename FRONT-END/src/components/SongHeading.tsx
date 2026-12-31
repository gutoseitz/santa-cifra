import { Link } from "react-router";
import SongCover from "./SongCover";

type Props = {
  slug: string;
  title: string;
  artist: string;
  author?: string;
};

const SongHeading = ({ slug, title, artist, author }: Props) => {
  return (
    <div className="flex items-start gap-4 sm:gap-6">
      <title>{`${title} | Tom da Missa`}</title>
      <SongCover
        slug={slug}
        title={title}
        className="size-20 shrink-0 rounded-lg sm:size-28"
      />
      <div className="min-w-0">
        <h1 className="font-display text-4xl leading-none font-semibold text-balance md:text-5xl">
          {title}
        </h1>
        {author ? (
          <Link
            to={`/author/${author}`}
            className="text-gold mt-2 inline-block font-semibold hover:underline"
          >
            {artist}
          </Link>
        ) : (
          artist && <p className="text-gold mt-2 font-semibold">{artist}</p>
        )}
      </div>
    </div>
  );
};

export default SongHeading;
