import { Link, useNavigate } from "react-router";
import NewListForm from "../components/NewListForm";
import { useAccount } from "../utils/account";
import { hasApi } from "../utils/api";
import { useSetlists } from "../utils/setlists";
import { songInfo } from "../utils/songInfo";

const Lists = () => {
  const navigate = useNavigate();
  const { session } = useAccount();
  const lists = useSetlists();

  return (
    <>
      <title>Listas | SantaCifra</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Listas
      </h1>
      <p className="text-muted mt-3 max-w-2xl text-lg">
        Junte as músicas na ordem em que vai tocar e passe de uma para a outra
        sem procurar.
        {hasApi && !session && (
          <>
            {" "}
            <Link
              to="/login"
              className="text-gold underline underline-offset-4"
            >
              Entre na sua conta
            </Link>{" "}
            para usar as listas em outros aparelhos.
          </>
        )}
      </p>

      <div className="mt-6 max-w-md">
        <NewListForm onCreate={({ id }) => navigate(`/lists/${id}`)} />
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {lists.map(({ id, name, slugs }) => (
          <li key={id}>
            <Link
              to={`/lists/${id}`}
              className="bg-panel hover:bg-line block h-full rounded-2xl p-5"
            >
              <span className="block text-xl font-semibold wrap-anywhere">
                {name}
              </span>
              <span className="text-gold mt-1 block text-sm">
                {slugs.length === 1 ? "1 música" : `${slugs.length} músicas`}
              </span>
              <span className="text-muted mt-2 line-clamp-2 text-sm">
                {slugs
                  .slice(0, 5)
                  .map((slug) => songInfo(slug).title)
                  .join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

export default Lists;
