import { useEffect, useRef } from "react";
import type { RosaryStep } from "../data/rosary";

type Props = {
  steps: RosaryStep[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

const RosaryGuide = ({ steps, index, onChange, onClose }: Props) => {
  const { part, title, text, mystery, bead } = steps[index];
  const isLast = index === steps.length - 1;
  const top = useRef<HTMLElement>(null);

  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [index]);

  return (
    <section
      ref={top}
      aria-label="Terço passo a passo"
      className="mx-auto max-w-xl scroll-mt-4"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-gold font-semibold">{part}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-muted hover:text-ink underline underline-offset-4"
        >
          Parar
        </button>
      </div>
      <progress
        value={index + 1}
        max={steps.length}
        aria-label="Andamento do terço"
        className="bg-line [&::-moz-progress-bar]:bg-gold [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-gold mt-2 h-2 w-full appearance-none overflow-hidden rounded-full"
      />

      {mystery && (
        <div className="border-line mt-5 border-b pb-5">
          <h2 className="font-display text-2xl leading-tight font-semibold">
            {mystery.title}
          </h2>
          <p className="text-muted mt-1">{mystery.meditation}</p>
        </div>
      )}

      <div aria-live="polite" className="mt-5 min-h-72">
        <h3 className="font-display text-3xl leading-none font-semibold">
          {title}
          {bead && (
            <span className="text-gold">
              {" "}
              {bead.number} de {bead.total}
            </span>
          )}
        </h3>
        {bead && (
          <div aria-hidden="true" className="mt-4 flex gap-2">
            {Array.from({ length: bead.total }, (_, position) => (
              <span
                key={position}
                className={`size-4 rounded-full ${position < bead.number ? "bg-gold" : "bg-line"}`}
              />
            ))}
          </div>
        )}
        <p className="mt-4 text-xl leading-relaxed whitespace-pre-line">
          {text}
        </p>
      </div>

      <div className="bg-nave sticky bottom-0 flex gap-3 py-4">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onChange(index - 1)}
          className="bg-panel hover:bg-line rounded-lg px-5 py-4 font-semibold disabled:opacity-40"
        >
          Voltar
        </button>
        <button
          type="button"
          onClick={() => (isLast ? onClose() : onChange(index + 1))}
          className="bg-gold text-nave grow rounded-lg px-5 py-4 text-lg font-semibold hover:bg-white"
        >
          {isLast ? "Concluir o terço" : "Próxima"}
        </button>
      </div>
    </section>
  );
};

export default RosaryGuide;
