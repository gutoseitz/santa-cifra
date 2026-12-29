import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import SongCover from "../components/SongCover";
import { syncSheets } from "../utils/account";
import { usePublishedSlugs } from "../utils/publishedSheets";
import { useSheetsVersion } from "../utils/savedSheets";
import {
  deleteSetlist,
  MAX_NAME,
  MAX_SONGS,
  updateSetlist,
  useSetlists,
  type Setlist,
} from "../utils/setlists";
import { hasSheet, searchAll, songInfo } from "../utils/songInfo";
import NotFound from "./NotFound";

const MAX_RESULTS = 8;

const buttonStyle = "bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold";
const iconStyle =
  "hover:bg-line size-10 shrink-0 rounded-lg text-lg disabled:opacity-30 disabled:hover:bg-transparent";

const ListDetails = ({ list }: { list: Setlist }) => {
  const navigate = useNavigate();
  const publishedSlugs = usePublishedSlugs();
  useSheetsVersion();
  const [renaming, setRenaming] = useState(false);
  const [query, setQuery] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const { id, name, slugs } = list;

  const save = (changes: Partial<Setlist>, message: string) => {
    setAnnouncement(
      updateSetlist(id, changes)
        ? message
        : "O navegador não deixou salvar. Verifique o espaço livre.",
    );
    syncSheets();
  };

  const move = (index: number, step: 1 | -1) => {
    const newSlugs = [...slugs];
    const [slug] = newSlugs.splice(index, 1);
    newSlugs.splice(index + step, 0, slug);
    save(
      { slugs: newSlugs },
      `${songInfo(slug).title} agora é a ${index + step + 1}ª música.`,
    );
  };

  const results = searchAll(query)
    .filter(({ slug }) => !slugs.includes(slug))
    .slice(0, MAX_RESULTS);
  const isFull = slugs.length >= MAX_SONGS;

  return (
    <>
      <title>{`${name} | SantaCifra`}</title>
      <Link to="/lists" className="text-muted hover:text-ink">
        Todas as listas
      </Link>

      {renaming ? (
        <form
          className="mt-2 flex max-w-md"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const newName = String(data.get("name")).trim();
            if (!newName) return;
            save({ name: newName }, "Nome trocado.");
            setRenaming(false);
          }}
        >
          <input
            name="name"
            defaultValue={name}
            required
            autoFocus
            maxLength={MAX_NAME}
            autoComplete="off"
            aria-label="Nome da lista"
            className="border-line bg-panel min-w-0 flex-1 rounded-l-lg border px-4 py-2 text-xl"
          />
          <button className="bg-gold text-nave rounded-r-lg px-4 font-semibold hover:bg-white">
            Salvar
          </button>
        </form>
      ) : (
        <h1 className="font-display mt-2 text-4xl leading-none font-semibold wrap-anywhere md:text-5xl">
          {name}
        </h1>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {slugs.length > 0 && (
          <Link
            to={`/song/${slugs[0]}?list=${id}`}
            className="bg-gold text-nave rounded-lg px-5 py-2 font-semibold hover:bg-white"
          >
            Começar a tocar
          </Link>
        )}
        {!renaming && (
          <button
            type="button"
            onClick={() => setRenaming(true)}
            className={buttonStyle}
          >
            Trocar nome
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (
              !window.confirm(
                `Apagar a lista ${name}? As cifras continuam salvas.`,
              )
            )
              return;
            deleteSetlist(id);
            syncSheets();
            navigate("/lists", { replace: true });
          }}
          className={buttonStyle}
        >
          Apagar lista
        </button>
      </div>
      <p role="status" className="text-gold mt-3 min-h-6">
        {announcement}
      </p>

      <ol className="mt-3 max-w-3xl">
        {slugs.map((slug, index) => {
          const { title, artist } = songInfo(slug);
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
                className="mr-2 hidden size-10 shrink-0 rounded-md sm:block"
              />
              <Link
                to={`/song/${slug}?list=${id}`}
                className="hover:text-gold min-w-0 flex-1 py-1"
              >
                <span className="line-clamp-2 font-semibold">{title}</span>
                <span className="text-muted block truncate text-sm">
                  {[artist, !hasSheet(slug, publishedSlugs) && "Falta a cifra"]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </Link>
              <button
                type="button"
                aria-label={`Subir ${title}`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
                className={iconStyle}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Descer ${title}`}
                disabled={index === slugs.length - 1}
                onClick={() => move(index, 1)}
                className={iconStyle}
              >
                ↓
              </button>
              <button
                type="button"
                aria-label={`Tirar ${title} da lista`}
                onClick={() =>
                  save(
                    { slugs: slugs.filter((item) => item !== slug) },
                    `${title} saiu da lista.`,
                  )
                }
                className={iconStyle}
              >
                ×
              </button>
            </li>
          );
        })}
      </ol>

      <section className="mt-10 max-w-3xl">
        <h2 className="mb-3 text-xl font-semibold">Adicionar músicas</h2>
        {isFull ? (
          <p className="text-muted">
            A lista chegou ao limite de {MAX_SONGS} músicas.
          </p>
        ) : (
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar música para a lista"
            placeholder="Música ou autor"
            className="border-line bg-panel placeholder:text-muted w-full max-w-md rounded-lg border px-4 py-2"
          />
        )}
        {!isFull && query.trim() && results.length === 0 && (
          <p className="text-muted mt-4">Nenhuma outra música encontrada.</p>
        )}
        {!isFull && (
          <ul className="mt-3">
            {results.map(({ slug, title, artist }) => (
              <li
                key={slug}
                className="border-line flex items-center gap-4 border-b py-2"
              >
                <SongCover
                  slug={slug}
                  title={title}
                  className="size-10 shrink-0 rounded-md"
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-semibold">{title}</span>
                  <span className="text-muted block truncate text-sm">
                    {[artist, hasSheet(slug, publishedSlugs) && "Cifra pronta"]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={`Adicionar ${title}`}
                  onClick={() =>
                    save(
                      { slugs: [...slugs, slug] },
                      `${title} é a ${slugs.length + 1}ª música.`,
                    )
                  }
                  className={buttonStyle}
                >
                  Adicionar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
};

const ListPage = () => {
  const { id } = useParams();
  const list = useSetlists().find((item) => item.id === id);
  return list ? <ListDetails key={id} list={list} /> : <NotFound />;
};

export default ListPage;
