import { Link } from "react-router";
import type { Setlist } from "../utils/setlists";
import { songInfo } from "../utils/songInfo";

const linkStyle =
  "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold whitespace-nowrap";

const ListNavigator = ({ list, slug }: { list: Setlist; slug: string }) => {
  const index = list.slugs.indexOf(slug);

  const step = (target: string | undefined, label: string) =>
    target ? (
      <Link
        to={`/song/${target}?list=${list.id}`}
        title={songInfo(target).title}
        className={linkStyle}
      >
        {label}
      </Link>
    ) : (
      <span aria-hidden="true" className={`${linkStyle} invisible`}>
        {label}
      </span>
    );

  return (
    <nav
      aria-label={`Lista ${list.name}`}
      className="bg-nave border-line sticky top-0 z-10 -mx-5 -mt-8 mb-8 flex items-center justify-between gap-3 border-b px-5 py-3"
    >
      {step(list.slugs[index - 1], "Anterior")}
      <Link
        to={`/lists/${list.id}`}
        className="hover:text-gold min-w-0 text-center leading-tight"
      >
        <span className="block truncate font-semibold">{list.name}</span>
        <span className="text-muted block text-sm">
          {index + 1} de {list.slugs.length}
        </span>
      </Link>
      {step(list.slugs[index + 1], "Próxima")}
    </nav>
  );
};

export default ListNavigator;
