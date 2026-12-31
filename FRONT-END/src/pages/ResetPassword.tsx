import { useState } from "react";
import { Link, useLocation } from "react-router";
import { callApi, errorMessage } from "../utils/api";
import { useSlowNotice } from "../utils/useSlowNotice";

const linkStyle = "text-gold font-semibold underline underline-offset-4";

const ResetPassword = () => {
  const token = useLocation().hash.slice(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const slowNotice = useSlowNotice(busy);

  const submit = async (password: string) => {
    setBusy(true);
    setError("");
    try {
      await callApi("/auth/reset", {
        method: "POST",
        body: { token, password },
      });
      setDone(true);
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-sm pt-6">
      <title>Nova senha | Tom da Missa</title>
      <h1 className="font-display text-center text-4xl leading-none font-semibold">
        Criar nova senha
      </h1>

      {done ? (
        <p role="status" className="mt-6">
          Senha trocada. Por segurança, sua conta saiu de todos os aparelhos.{" "}
          <Link to="/login" className={linkStyle}>
            Entrar com a nova senha
          </Link>
        </p>
      ) : !token ? (
        <p className="mt-6">
          Este link está incompleto. Abra o endereço inteiro do e-mail ou{" "}
          <Link to="/forgot" className={linkStyle}>
            peça um novo
          </Link>
          .
        </p>
      ) : (
        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit(String(new FormData(event.currentTarget).get("password")));
          }}
        >
          <label className="font-semibold">
            Nova senha
            <span className="text-muted font-normal">
              , com pelo menos 8 caracteres
            </span>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={200}
              className="border-line bg-panel mt-1 w-full rounded-lg border px-4 py-2.5"
            />
          </label>
          <button
            disabled={busy}
            className="bg-gold text-nave mt-2 rounded-lg px-5 py-2.5 font-semibold hover:bg-white disabled:opacity-60"
          >
            {busy ? "Aguarde…" : "Salvar nova senha"}
          </button>
          <p role="status" className="text-muted text-center">
            {slowNotice}
          </p>
          {error && (
            <p role="alert" className="text-center text-[#ff9b8f]">
              {error}{" "}
              <Link to="/forgot" className="underline underline-offset-4">
                Pedir outro link
              </Link>
            </p>
          )}
        </form>
      )}
    </div>
  );
};

export default ResetPassword;
