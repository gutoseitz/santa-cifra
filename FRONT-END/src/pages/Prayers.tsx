import { useState } from "react";
import RosaryGuide from "../components/RosaryGuide";
import {
  mysteriesForWeekday,
  mysterySets,
  prayers,
  rosarySteps,
} from "../data/rosary";
import { todayIso } from "../utils/liturgy";
import { loadProgress, saveProgress } from "../utils/rosaryProgress";

const weekdayName = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  timeZone: "UTC",
});

const Prayers = () => {
  const today = todayIso();
  const todayDate = new Date(`${today}T00:00:00Z`);
  const todaySet = mysteriesForWeekday(todayDate.getUTCDay());
  const [saved] = useState(() => loadProgress(today));
  const [setId, setSetId] = useState(saved?.setId ?? todaySet.id);
  const [step, setStep] = useState(saved?.step ?? 0);
  const [praying, setPraying] = useState(false);

  const set = mysterySets.find(({ id }) => id === setId) ?? todaySet;
  const steps = rosarySteps(set);
  const index = Math.min(Math.max(step, 0), steps.length - 1);

  const goTo = (next: number) => {
    setStep(next);
    saveProgress(next ? { date: today, setId: set.id, step: next } : undefined);
  };

  const choose = (id: string) => {
    if (id === set.id) return;
    setSetId(id);
    goTo(0);
  };

  const title = <title>Orações: Santo Terço | Tom da Missa</title>;

  if (praying)
    return (
      <>
        {title}
        <h1 className="sr-only">Santo Terço, {set.name.toLowerCase()}</h1>
        <RosaryGuide
          steps={steps}
          index={index}
          onChange={goTo}
          onClose={() => {
            if (index === steps.length - 1) goTo(0);
            setPraying(false);
            window.scrollTo(0, 0);
          }}
        />
      </>
    );

  return (
    <div className="mx-auto max-w-3xl">
      {title}
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Santo Terço
      </h1>
      <p className="text-muted mt-3 text-lg">
        Hoje, {weekdayName.format(todayDate)}, a Igreja medita os{" "}
        <strong className="text-gold">{todaySet.name.toLowerCase()}</strong>.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setPraying(true)}
          className="bg-gold text-nave rounded-lg px-6 py-3 text-lg font-semibold hover:bg-white"
        >
          {index > 0 ? "Continuar o terço" : "Rezar passo a passo"}
        </button>
        {index > 0 && (
          <button
            type="button"
            onClick={() => goTo(0)}
            className="bg-panel hover:bg-line rounded-lg px-5 py-3 font-semibold"
          >
            Recomeçar
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Escolher os mistérios"
        className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {mysterySets.map(({ id, name, days }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === set.id}
            onClick={() => choose(id)}
            className="bg-panel hover:bg-line aria-pressed:border-gold rounded-lg border border-transparent px-3 py-3 text-left"
          >
            <span className="block font-semibold">
              {name
                .replace("Mistérios ", "")
                .replace(/^./, (letter) => letter.toUpperCase())}
            </span>
            <span className="text-muted block text-sm">{days}</span>
          </button>
        ))}
      </div>

      <h2 className="font-display mt-8 text-3xl leading-none font-semibold">
        {set.name}
      </h2>
      <ol className="mt-4">
        {set.mysteries.map(
          ({ title, passage, meditation, fruit }, position) => (
            <li key={title} className="border-line flex gap-4 border-b py-5">
              <span className="font-display text-gold text-3xl leading-none font-bold">
                {position + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1">{meditation}</p>
                <p className="text-muted mt-1">
                  {passage}. Fruto: {fruit}.
                </p>
              </div>
            </li>
          ),
        )}
      </ol>

      <h2 className="font-display mt-10 text-3xl leading-none font-semibold">
        Como rezar
      </h2>
      <ol className="mt-4 list-decimal space-y-2 pl-6">
        <li>Faça o sinal da cruz, o oferecimento e reze o Creio.</li>
        <li>Reze um Pai-Nosso, três Ave-Marias e um Glória ao Pai.</li>
        <li>
          Em cada mistério, medite um instante e reze um Pai-Nosso, dez
          Ave-Marias, um Glória ao Pai e a Oração de Fátima.
        </li>
        <li>
          Depois do quinto mistério, reze o agradecimento e a Salve-Rainha, e
          termine com o sinal da cruz.
        </li>
      </ol>

      <h2 className="font-display mt-10 text-3xl leading-none font-semibold">
        Orações do terço
      </h2>
      <div className="mt-4">
        {Object.values(prayers).map(({ title, text }) => (
          <details key={title} className="border-line border-b py-4">
            <summary className="hover:text-gold cursor-pointer text-lg font-semibold">
              {title}
            </summary>
            <p className="mt-3 leading-relaxed whitespace-pre-line">{text}</p>
          </details>
        ))}
      </div>

      <p className="text-muted mt-8">
        Os dias de cada mistério seguem a carta{" "}
        <a
          href="https://www.vatican.va/content/john-paul-ii/pt/apost_letters/2002/documents/hf_jp-ii_apl_20021016_rosarium-virginis-mariae.html"
          target="_blank"
          rel="noreferrer"
          className="hover:text-ink underline underline-offset-4"
        >
          Rosarium Virginis Mariae
        </a>
        , de São João Paulo II.
      </p>
    </div>
  );
};

export default Prayers;
