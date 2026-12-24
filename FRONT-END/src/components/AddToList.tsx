import { useId } from "react";
import { syncSheets, useAccount } from "../utils/account";
import { MAX_SONGS, updateSetlist, useSetlists } from "../utils/setlists";
import NewListForm from "./NewListForm";

const AddToList = ({ slug }: { slug: string }) => {
  const id = useId();
  const lists = useSetlists();
  const { session } = useAccount();
  if (!session) return null;

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className="bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold"
      >
        Adicionar à lista
      </button>
      <div
        id={id}
        popover="auto"
        role="dialog"
        aria-label="Adicionar à lista"
        className="border-line bg-nave text-ink m-auto max-h-[80vh] w-[min(26rem,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border p-5 backdrop:bg-black/60"
      >
        <h2 className="mb-3 text-xl font-semibold">Adicionar à lista</h2>
        {lists.length > 0 && (
          <ul className="mb-4">
            {lists.map(({ id: listId, name, slugs }) => {
              const included = slugs.includes(slug);
              return (
                <li key={listId}>
                  <label className="hover:bg-panel -mx-2 flex items-center gap-3 rounded-lg p-2">
                    <input
                      type="checkbox"
                      checked={included}
                      disabled={!included && slugs.length >= MAX_SONGS}
                      onChange={() => {
                        updateSetlist(listId, {
                          slugs: included
                            ? slugs.filter((item) => item !== slug)
                            : [...slugs, slug],
                        });
                        syncSheets();
                      }}
                      className="accent-gold size-5 shrink-0"
                    />
                    <span className="min-w-0 flex-1 truncate font-semibold">
                      {name}
                    </span>
                    <span className="text-muted text-sm">{slugs.length}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        <NewListForm slugs={[slug]} />
        <button
          type="button"
          popoverTarget={id}
          popoverTargetAction="hide"
          className="bg-panel hover:bg-line mt-4 w-full rounded-lg px-4 py-2 font-semibold"
        >
          Pronto
        </button>
      </div>
    </>
  );
};

export default AddToList;
