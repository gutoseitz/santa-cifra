import { useCallback, useRef, useState } from "react";
import { songInfo } from "../utils/songInfo";
import { moveItem, useDragOrder } from "../utils/useDragOrder";

const iconStyle =
  "hover:bg-line size-10 shrink-0 rounded-lg text-lg disabled:opacity-30 disabled:hover:bg-transparent";

type Props = {
  slugs: string[];
  onSave: (slugs: string[]) => void;
  onCancel: () => void;
};

const SetlistEditor = ({ slugs, onSave, onCancel }: Props) => {
  // A lista só muda de verdade ao salvar.
  const [draft, setDraft] = useState(slugs);
  const [announcement, setAnnouncement] = useState("");
  const list = useRef<HTMLOListElement>(null);

  const move = useCallback((slug: string, target: number) => {
    setDraft((current) => moveItem(current, slug, target));
    setAnnouncement(`${songInfo(slug).title} agora é a ${target + 1}ª música.`);
  }, []);
  const { dragged, startDrag } = useDragOrder(list, move);

  return (
    <section aria-label="Editar músicas" className="mt-3 max-w-3xl">
      <p className="text-muted">
        Arraste pelo ⠿ ou use as setas para mudar a ordem.
      </p>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <ol ref={list} className="mt-3">
        {draft.map((slug, index) => {
          const { title, artist } = songInfo(slug);
          return (
            <li
              key={slug}
              data-item={slug}
              className={`border-line flex items-center gap-1 border-b py-2 ${dragged === slug ? "bg-panel" : ""}`}
            >
              {/* No teclado e no leitor de tela, as setas fazem o mesmo. */}
              <span
                aria-hidden="true"
                title="Arrastar"
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  event.preventDefault();
                  startDrag(slug);
                }}
                className={`text-muted hover:text-ink flex size-10 shrink-0 touch-none items-center justify-center text-xl select-none ${dragged ? "cursor-grabbing" : "cursor-grab"}`}
              >
                ⠿
              </span>
              <span className="text-gold w-7 shrink-0 font-mono">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 py-1">
                <span className="line-clamp-2 font-semibold">{title}</span>
                <span className="text-muted block truncate text-sm">
                  {artist}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Subir ${title}`}
                disabled={index === 0}
                onClick={() => move(slug, index - 1)}
                className={iconStyle}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Descer ${title}`}
                disabled={index === draft.length - 1}
                onClick={() => move(slug, index + 1)}
                className={iconStyle}
              >
                ↓
              </button>
              <button
                type="button"
                aria-label={`Tirar ${title} da lista`}
                onClick={() => {
                  setDraft(draft.filter((item) => item !== slug));
                  setAnnouncement(`${title} vai sair da lista ao salvar.`);
                }}
                className={iconStyle}
              >
                ×
              </button>
            </li>
          );
        })}
      </ol>
      <div className="bg-nave sticky bottom-0 flex gap-2 py-4">
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="bg-gold text-nave rounded-lg px-5 py-2 font-semibold hover:bg-white"
        >
          Salvar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold"
        >
          Cancelar
        </button>
      </div>
    </section>
  );
};

export default SetlistEditor;
