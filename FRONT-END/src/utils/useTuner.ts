import { PitchDetector } from "pitchy";
import { useCallback, useEffect, useRef, useState } from "react";
import { median } from "./tuning";

const SAMPLES = 4096;
const READ_EVERY = 50;
// Clareza vai de 0 a 1: ruído e conversa ficam abaixo disto.
const MIN_CLARITY = 0.93;
const MIN_VOLUME = -45;
// Da sexta corda bem frouxa até a primeira bem esticada.
const LOWEST = 55;
const HIGHEST = 500;
// A mediana das últimas leituras tira os saltos sem atrasar o ponteiro.
const HISTORY = 5;
const KEEP_AFTER_SILENCE = 2000;

type Status = "off" | "starting" | "on";

const microphoneError = (error: unknown) => {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError")
    return "O navegador não liberou o microfone. Permita o acesso nas configurações do site e tente de novo.";
  if (name === "NotFoundError")
    return "Não encontrei um microfone neste aparelho.";
  if (name === "NotReadableError")
    return "Outro programa está usando o microfone. Feche-o e tente de novo.";
  return "Não consegui ligar o microfone. Tente de novo.";
};

// O som é analisado aqui no aparelho e não é gravado nem enviado.
export const useTuner = () => {
  const [status, setStatus] = useState<Status>("off");
  const [frequency, setFrequency] = useState<number>();
  const [error, setError] = useState("");
  const release = useRef<(() => void) | undefined>(undefined);

  const listening = useRef(false);

  const stop = useCallback(() => {
    release.current?.();
    release.current = undefined;
    listening.current = false;
    setStatus("off");
    setFrequency(undefined);
  }, []);

  const start = async () => {
    stop();
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Este navegador não permite usar o microfone.");
      return;
    }
    setStatus("starting");

    // Criado já no clique, porque o iPhone só libera o áudio nesse momento.
    const context = new AudioContext();
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    let released = false;
    release.current = () => {
      released = true;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
      context.close().catch(() => undefined);
    };

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        // Estes filtros são feitos para voz e distorcem o som das cordas.
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      // A pessoa pode ter saído da página antes de responder ao pedido.
      if (released) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      await context.resume();
    } catch (problem) {
      if (released) return;
      stop();
      setError(microphoneError(problem));
      return;
    }
    if (released) return;

    stream.getAudioTracks()[0].addEventListener("ended", () => {
      stop();
      setError("O microfone foi desligado. Ligue de novo para continuar.");
    });

    const analyser = context.createAnalyser();
    analyser.fftSize = SAMPLES;
    context.createMediaStreamSource(stream).connect(analyser);
    const detector = PitchDetector.forFloat32Array(SAMPLES);
    detector.minVolumeDecibels = MIN_VOLUME;
    const samples = new Float32Array(SAMPLES);
    let history: number[] = [];
    let lastHeard = 0;

    timer = window.setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const [pitch, clarity] = detector.findPitch(samples, context.sampleRate);
      const now = performance.now();

      if (clarity >= MIN_CLARITY && pitch >= LOWEST && pitch <= HIGHEST) {
        // Outra corda: esquece as leituras da anterior.
        const isAnotherNote =
          history.length > 0 &&
          Math.abs(Math.log2(pitch / median(history))) > 1 / 12;
        history = [...(isAnotherNote ? [] : history), pitch].slice(-HISTORY);
        lastHeard = now;
        // Duas leituras parecidas confirmam a nota.
        if (history.length > 1) setFrequency(median(history));
      } else if (now - lastHeard > KEEP_AFTER_SILENCE) {
        history = [];
        setFrequency(undefined);
      }
    }, READ_EVERY);
    listening.current = true;
    setStatus("on");
  };

  // Solta o microfone ao sair da página ou esconder a aba.
  useEffect(() => {
    const onVisibility = () => {
      // Durante o pedido de permissão não há o que soltar.
      if (document.hidden && listening.current) stop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      release.current?.();
      release.current = undefined;
    };
  }, [stop]);

  return { status, frequency, error, start, stop };
};
