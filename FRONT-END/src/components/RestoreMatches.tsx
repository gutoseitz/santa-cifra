import { useState, type FormEvent } from "react";
import type { SongMatch } from "../utils/matchSongs";

type Props = {
  matches: SongMatch[];
  onConfirm: (choices: Record<string, string>) => void;
  onCancel: () => void;
};

const RestoreMatches = ({ matches, onConfirm, onCancel }: Props) => {
  const [error, setError] = useState("");

  const confirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const choices = Object.fromEntries(
      matches.map(({ song }) => [song.slug, String(form.get(song.slug))]),
    );
    const chosen = Object.values(choices).filter(Boolean);
    if (new Set(chosen).size < chosen.length) {
      setError("Duas cifras estão na mesma música. Mude uma delas.");
      return;
    }
    onConfirm(choices);
  };

  return (
    <form
      onSubmit={confirm}
      className="border-line max-w-2xl rounded-2xl border p-5"
    >
      <h2 className="text-2xl font-semibold">Estas músicas já existem?</h2>
      <p className="text-muted mt-2">
        O site tem músicas com o mesmo título. Escolha onde guardar cada cifra.
      </p>
      <ul className="border-line mt-4 max-h-96 overflow-y-auto border-y py-2">
        {matches.map(({ song, options, suggested }) => (
          <li key={song.slug} className="px-1 py-3">
            <label>
              <span className="font-semibold">{song.title}</span>
              {song.artist && (
                <span className="text-muted"> ({song.artist})</span>
              )}
              <select
                name={song.slug}
                defaultValue={suggested}
                className="border-line bg-panel mt-2 block w-full rounded-lg border px-3 py-2.5"
              >
                <option value="">Guardar como música separada</option>
                {options.map(({ slug, title, artist }) => (
                  <option key={slug} value={slug}>
                    {title} ({artist || "sem autor no site"})
                  </option>
                ))}
              </select>
            </label>
          </li>
        ))}
      </ul>
      <p role="alert" className="mt-2 text-[#ff9b8f]">
        {error}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button className="bg-gold text-nave rounded-lg px-5 py-2.5 font-semibold hover:bg-white">
          Restaurar cifras
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default RestoreMatches;
