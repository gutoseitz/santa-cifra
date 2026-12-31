import { useState } from "react";
import TunerMeter from "../components/TunerMeter";
import {
  centsFrom,
  guitarStrings,
  IN_TUNE_CENTS,
  nearestString,
} from "../utils/tuning";
import { useTuner } from "../utils/useTuner";

const advice = (cents: number) => {
  if (Math.abs(cents) <= IN_TUNE_CENTS) return "Afinada";
  if (cents < -100) return "Muito frouxa. Aperte a corda";
  if (cents > 100) return "Muito apertada. Afrouxe a corda";
  return cents < 0 ? "Aperte a corda" : "Afrouxe a corda";
};

const Tuner = () => {
  const { status, frequency, error, start, stop } = useTuner();
  // Sem escolha, o afinador descobre a corda pelo som.
  const [chosen, setChosen] = useState<number>();

  const string =
    guitarStrings.find(({ number }) => number === chosen) ??
    (frequency === undefined ? undefined : nearestString(frequency));
  const cents =
    string && frequency !== undefined
      ? centsFrom(frequency, string.frequency)
      : undefined;
  const isOn = status === "on";

  return (
    <div className="mx-auto max-w-md text-center">
      <title>Afinador de violão | Tom da Missa</title>
      <h1 className="font-display text-4xl leading-none font-semibold md:text-5xl">
        Afinador de violão
      </h1>

      <div className="mt-6">
        <TunerMeter cents={cents} />
        <p className="font-display mt-3 text-6xl leading-none font-bold">
          {string ? string.letter : "–"}
        </p>
        <p className="text-muted mt-2">
          {string ? `${string.name}, ${string.number}ª corda` : "Nenhuma corda"}
        </p>
        <p
          role="status"
          className={`mt-3 text-2xl font-semibold ${
            cents !== undefined && Math.abs(cents) <= IN_TUNE_CENTS
              ? "text-[#5fd08a]"
              : ""
          }`}
        >
          {!isOn
            ? "Microfone desligado"
            : cents === undefined
              ? "Toque uma corda"
              : advice(cents)}
        </p>
        <p className="text-muted mt-1 min-h-6 font-mono text-sm">
          {frequency !== undefined &&
            `${frequency.toFixed(1).replace(".", ",")} Hz`}
        </p>
      </div>

      <div
        role="group"
        aria-label="Corda"
        className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-7"
      >
        <button
          type="button"
          aria-pressed={chosen === undefined}
          onClick={() => setChosen(undefined)}
          className="bg-panel hover:bg-line aria-pressed:bg-ink aria-pressed:text-nave rounded-lg py-2 font-semibold"
        >
          Auto
        </button>
        {guitarStrings.map(({ number, name, letter }) => (
          <button
            key={number}
            type="button"
            aria-pressed={chosen === number}
            aria-label={`${name}, ${number}ª corda`}
            onClick={() => setChosen(number)}
            className="bg-panel hover:bg-line aria-pressed:bg-ink aria-pressed:text-nave rounded-lg py-2 font-semibold"
          >
            {number}ª {letter}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={status === "starting"}
        onClick={isOn ? stop : start}
        className={`mt-6 w-full rounded-lg px-5 py-3 font-semibold disabled:opacity-60 ${
          isOn ? "bg-panel hover:bg-line" : "bg-gold text-nave hover:bg-white"
        }`}
      >
        {isOn
          ? "Desligar microfone"
          : status === "starting"
            ? "Aguardando permissão…"
            : "Ligar microfone"}
      </button>
      <p role="alert" className="mt-3 text-[#ff9b8f]">
        {error}
      </p>
      <p className="text-muted mt-3">
        Toque uma corda por vez, perto do aparelho. O som é analisado aqui mesmo
        e não é gravado nem enviado.
      </p>
    </div>
  );
};

export default Tuner;
