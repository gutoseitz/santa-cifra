import { useState } from "react";
import { syncSheets } from "../utils/account";
import { createSetlist, MAX_NAME, type Setlist } from "../utils/setlists";

type Props = { slugs?: string[]; onCreate?: (list: Setlist) => void };

const NewListForm = ({ slugs, onCreate }: Props) => {
  const [error, setError] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const name = String(new FormData(form).get("name")).trim();
        if (!name) return;
        const list = createSetlist(name, slugs);
        if (!list) {
          setError("O navegador não deixou salvar. Verifique o espaço livre.");
          return;
        }
        setError("");
        form.reset();
        syncSheets();
        onCreate?.(list);
      }}
    >
      <div className="flex">
        <input
          name="name"
          required
          maxLength={MAX_NAME}
          autoComplete="off"
          aria-label="Nome da nova lista"
          placeholder="Nova lista, como Missa de domingo"
          className="border-line bg-panel placeholder:text-muted min-w-0 flex-1 rounded-l-lg border px-4 py-2"
        />
        <button className="bg-gold text-nave rounded-r-lg px-4 font-semibold hover:bg-white">
          Criar
        </button>
      </div>
      <p role="alert" className="mt-2 text-[#ff9b8f] empty:hidden">
        {error}
      </p>
    </form>
  );
};

export default NewListForm;
