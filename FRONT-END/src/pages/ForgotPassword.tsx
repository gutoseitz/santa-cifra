import { useState } from "react";
import { Link } from "react-router";
import { callApi, errorMessage } from "../utils/api";
import { useSlowNotice } from "../utils/useSlowNotice";

const ForgotPassword = () => {
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const slowNotice = useSlowNotice(busy);

  const submit = async (email: string) => {
    setBusy(true);
    setError("");
    try {
      await callApi("/auth/forgot", { method: "POST", body: { email } });
      setSentTo(email);
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-sm pt-6">
      <title>Recuperar senha | Tom da Missa</title>
      <h1 className="font-display text-center text-4xl leading-none font-semibold">
        Recuperar senha
      </h1>

      {sentTo ? (
        <div role="status" className="mt-6 flex flex-col gap-3">
          <p className="wrap-anywhere">
            Se houver uma conta com {sentTo}, o link para criar uma nova senha
            chega em alguns minutos.
          </p>
          <p className="text-muted">
            Ele vale por 1 hora. Se não encontrar, olhe também a caixa de spam.
          </p>
        </div>
      ) : (
        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit(String(new FormData(event.currentTarget).get("email")));
          }}
        >
          <p>Informe o e-mail da sua conta para receber o link.</p>
          <label className="font-semibold">
            E-mail
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              className="border-line bg-panel mt-1 w-full rounded-lg border px-4 py-2.5"
            />
          </label>
          <button
            disabled={busy}
            className="bg-gold text-nave mt-2 rounded-lg px-5 py-2.5 font-semibold hover:bg-white disabled:opacity-60"
          >
            {busy ? "Aguarde…" : "Enviar link"}
          </button>
          <p role="status" className="text-muted text-center">
            {slowNotice}
          </p>
          <p role="alert" className="text-center text-[#ff9b8f]">
            {error}
          </p>
        </form>
      )}

      <p className="mt-6 text-center">
        <Link
          to="/login"
          className="text-gold font-semibold underline underline-offset-4"
        >
          Voltar para o login
        </Link>
      </p>
    </div>
  );
};

export default ForgotPassword;
