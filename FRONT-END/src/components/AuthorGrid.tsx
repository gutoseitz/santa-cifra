import { Link } from "react-router";
import type { Author } from "../data/songs";
import AuthorImage from "./AuthorImage";

const AuthorGrid = ({ authors }: { authors: Author[] }) => {
  return (
    <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
      {authors.map((author) => (
        <li key={author.slug}>
          <Link
            to={`/author/${author.slug}`}
            className="hover:text-gold block text-center font-semibold"
          >
            <AuthorImage
              author={author}
              className="mx-auto mb-3 size-32 rounded-full"
            />
            {author.name}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default AuthorGrid;
