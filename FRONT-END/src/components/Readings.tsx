import { useState } from "react";
import { evangelizoPage, useReadings } from "../utils/readings";

const linkStyle = "text-gold underline underline-offset-4";

const Credit = ({ source, date }: { source: string; date: string }) =>
  source === "evangelizo" ? (
    <>
      Leituras de{" "}
      <a
        href={evangelizoPage(date)}
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        Evangelizo.org
      </a>
      , na tradução de Portugal.
    </>
  ) : (
    <>
      Texto da Bíblia Figueiredo, edição Toma e Lê (
      <a
        href="https://tomaele.com.br"
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        tomaele.com.br
      </a>
      ), licença{" "}
      <a
        href="https://creativecommons.org/licenses/by/4.0/deed.pt-br"
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        CC BY 4.0
      </a>
      . É uma tradução católica do século XVIII, com ortografia atual. Passagens
      conforme a tabela de{" "}
      <a
        href="https://catholic-resources.org/Lectionary/"
        target="_blank"
        rel="noreferrer"
        className={linkStyle}
      >
        Felix Just, S.J.
      </a>
    </>
  );

const LoadedReadings = ({ date }: { date: string }) => {
  const { day, failed, retry } = useReadings(date);
  const [chosen, setChosen] = useState(0);

  if (failed)
    return (
      <p role="alert">
        Não consegui buscar as leituras agora.{" "}
        <button type="button" onClick={retry} className={linkStyle}>
          Tentar de novo
        </button>
      </p>
    );
  if (!day)
    return (
      <p role="status" className="text-muted">
        Buscando as leituras…
      </p>
    );

  const { readings, source } = day;
  const reading = readings[chosen] ?? readings[0];

  return (
    <>
      <div
        role="group"
        aria-label="Escolha a leitura"
        className="flex flex-wrap gap-2"
      >
        {readings.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={reading === readings[index]}
            onClick={() => setChosen(index)}
            className="bg-panel hover:bg-line aria-pressed:bg-ink aria-pressed:text-nave rounded-lg px-4 py-2 font-semibold"
          >
            {label}
          </button>
        ))}
      </div>
      <article aria-live="polite" className="mt-6 max-w-[65ch]">
        <h3 className="text-gold text-xl font-semibold">{reading.reference}</h3>
        {/* As estrofes do salmo precisam de mais espaço que os versículos. */}
        <div
          className={`mt-3 text-lg leading-normal ${reading.label === "Salmo" ? "space-y-5" : "space-y-1.5"}`}
        >
          {reading.blocks.map((block, index) => (
            <p key={index} className="whitespace-pre-line">
              {block}
            </p>
          ))}
        </div>
      </article>
      <p className="text-muted mt-6 max-w-[65ch] text-sm">
        <Credit source={source} date={date} /> Na missa, siga o Lecionário do
        Brasil, que tem palavras diferentes.
      </p>
    </>
  );
};

// Outra data começa sempre pela primeira leitura.
const Readings = ({ date }: { date: string }) => (
  <LoadedReadings key={date} date={date} />
);

export default Readings;
