import { useState, type FormEvent } from "react";
import { callApi, errorMessage } from "../utils/api";

const fieldStyle =
  "border-line bg-panel text-ink mt-1 w-full rounded-lg border px-4 py-2.5 font-normal";

type Props = { slug: string; onClose: () => void };

const ReportForm = ({ slug, onClose }: Props) => {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await callApi("/reports", {
        method: "POST",
        body: {
          slug,
          message: data.get("message"),
          contact: data.get("contact"),
        },
      });
      setSent(true);
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  if (sent)
    return (
      <p role="status" className="text-gold mt-3">
        Aviso enviado. Obrigado! Quem administra o site vai conferir.
      </p>
    );

  return (
    <form
      onSubmit={send}
      className="border-line text-ink mt-3 max-w-xl rounded-2xl border p-5"
    >
      <label className="block font-semibold">
        Qual é o problema?
        <textarea
          name="message"
          required
          minLength={5}
          maxLength={1000}
          rows={4}
          placeholder="Um acorde errado, um trecho que falta ou um pedido de retirada."
          className={`${fieldStyle} placeholder:text-muted`}
        />
      </label>
      <label className="mt-4 block font-semibold">
        Seu e-mail (opcional)
        <span className="text-muted block font-normal">
          Só para responder a você. Apenas quem administra o site vê.
        </span>
        <input
          type="email"
          name="contact"
          maxLength={200}
          autoComplete="email"
          className={fieldStyle}
        />
      </label>
      <div className="mt-4 flex gap-3">
        <button
          disabled={busy}
          className="bg-gold text-nave rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
        >
          {busy ? "Enviando..." : "Enviar aviso"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="bg-panel hover:bg-line rounded-lg px-5 py-2.5 font-semibold"
        >
          Cancelar
        </button>
      </div>
      <p role="alert" className="mt-2 text-[#ff9b8f]">
        {error}
      </p>
    </form>
  );
};

export default ReportForm;
