import { Link } from "react-router";

type Props = { title: string; artist: string; author?: string };

const SongHeading = ({ title, artist, author }: Props) => {
  return (
    <>
      <title>{`${title} | SantaCifra`}</title>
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
    </>
  );
};

export default SongHeading;
