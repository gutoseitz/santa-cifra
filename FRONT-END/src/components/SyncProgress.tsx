import { useSyncProgress } from "../utils/account";

// Envios curtos terminam antes de a barra ser útil.
const MIN_ITEMS = 5;
// Com poucos itens enviados, a velocidade ainda não diz quanto falta.
const MIN_SENT = 5;

const timeLeft = (milliseconds: number) => {
  const minutes = Math.ceil(milliseconds / 60_000);
  return minutes <= 1 ? "menos de 1 minuto" : `cerca de ${minutes} minutos`;
};

const SyncProgress = () => {
  const progress = useSyncProgress();
  if (!progress || progress.total < MIN_ITEMS) return null;

  const { sent, total, elapsed } = progress;
  const percent = Math.floor((sent / total) * 100);
  return (
    <div className="border-line mt-6 max-w-2xl rounded-2xl border p-5">
      <p id="sync-progress" className="font-semibold">
        Enviando para a sua conta: {sent} de {total} ({percent}%)
      </p>
      <progress
        value={sent}
        max={total}
        aria-labelledby="sync-progress"
        className="[&::-moz-progress-bar]:bg-gold [&::-webkit-progress-bar]:bg-panel [&::-webkit-progress-value]:bg-gold bg-panel mt-3 block h-3 w-full appearance-none overflow-hidden rounded-full border-0"
      />
      <p className="text-muted mt-3">
        {sent === total
          ? "Terminando..."
          : sent < MIN_SENT
            ? "Calculando o tempo..."
            : `Falta ${timeLeft((elapsed / sent) * (total - sent))}.`}{" "}
        Deixe o site aberto até terminar.
      </p>
    </div>
  );
};

export default SyncProgress;
