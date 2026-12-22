import { Link } from "react-router";
import { authorName } from "../data/songs";

type Props = { title: string; author: string };

const SongHeading = ({ title, author }: Props) => {
  return (
    <>
      <title>{`${title} | SantaCifra`}</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        {title}
      </h1>
      <Link
        to={`/author/${author}`}
        className="text-gold mt-2 inline-block font-semibold hover:underline"
      >
        {authorName({ author })}
      </Link>
    </>
  );
};

export default SongHeading;
