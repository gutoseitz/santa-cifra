import { Link, useNavigate } from "react-router";
import NewListForm from "../components/NewListForm";
import { useSetlists, type Setlist } from "../utils/setlists";
import { useSharedLists } from "../utils/sharedLists";
import { songInfo } from "../utils/songInfo";

type CardsProps = { lists: (Setlist & { owner?: string })[] };

const ListCards = ({ lists }: CardsProps) => (
  <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {lists.map(({ id, name, slugs, owner }) => (
      <li key={id}>
        <Link
          to={`/lists/${id}`}
          className="bg-panel hover:bg-line block h-full rounded-2xl p-5"
        >
          <span className="block text-xl font-semibold wrap-anywhere">
            {name}
          </span>
          <span className="text-gold mt-1 block text-sm wrap-anywhere">
            {slugs.length === 1 ? "1 música" : `${slugs.length} músicas`}
            {owner && `, de ${owner}`}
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
);

const Lists = () => {
  const navigate = useNavigate();
  const lists = useSetlists();
  const sharedLists = useSharedLists();

  return (
    <>
      <title>Minhas listas | Tom da Missa</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Minhas listas
      </h1>
      <p className="text-muted mt-3 max-w-2xl text-lg">
        Junte as músicas na ordem em que vai tocar e passe de uma para a outra
        sem procurar.
      </p>

      <div className="mt-6 max-w-md">
        <NewListForm onCreate={({ id }) => navigate(`/lists/${id}`)} />
      </div>

      <ListCards lists={lists} />

      {sharedLists.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Listas de amigos</h2>
          <ListCards lists={sharedLists} />
        </section>
      )}
    </>
  );
};

export default Lists;
