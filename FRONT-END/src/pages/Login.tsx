import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AccountPanel from "../components/AccountPanel";
import { enter, useAccount } from "../utils/account";
import { errorMessage, hasApi } from "../utils/api";
import { useSlowNotice } from "../utils/useSlowNotice";

const inputStyle =
  "border-line bg-panel mt-1 w-full rounded-lg border px-4 py-2.5";

const Login = () => {
  const { session } = useAccount();
  const navigate = useNavigate();
  // Quem veio de um convite volta para ele depois de entrar.
  const from: string | undefined = useLocation().state?.from;
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const slowNotice = useSlowNotice(busy);

  if (session && !busy) return <AccountPanel />;

  const submit = async (data: FormData) => {
    if (!hasApi) {
      setError(
        "O login ainda não está disponível. Seus dados não foram enviados nem salvos.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      await enter(
        creating ? "/auth/register" : "/auth/login",
        Object.fromEntries(data) as Record<string, string>,
      );
      // Ao sair da conta, a pessoa volta para a tela de entrar.
      setCreating(false);
      if (from) navigate(from, { replace: true });
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-sm pt-6">
      <title>{`${creating ? "Criar conta" : "Login"} | Tom da Missa`}</title>
      <img
        src={`${import.meta.env.BASE_URL}logo.svg`}
        alt=""
        className="mx-auto size-16"
      />
      <h1 className="font-display mt-4 text-center text-4xl leading-none font-semibold">
        {creating ? "Criar conta no Tom da Missa" : "Entrar no Tom da Missa"}
      </h1>

      <form
        className="mt-8 flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit(new FormData(event.currentTarget));
        }}
      >
        {creating && (
          <label className="font-semibold">
            Nome
            <input
              name="name"
              autoComplete="name"
              required
              maxLength={80}
              className={inputStyle}
            />
          </label>
        )}
        <label className="font-semibold">
          E-mail
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            className={inputStyle}
          />
        </label>
        <label className="font-semibold">
          Senha
          {creating && (
            <span className="text-muted font-normal">
              , com pelo menos 8 caracteres
            </span>
          )}
          <input
            type="password"
            name="password"
            autoComplete={creating ? "new-password" : "current-password"}
            required
            minLength={creating ? 8 : undefined}
            className={inputStyle}
          />
        </label>
        <button
          disabled={busy}
          className="bg-gold text-nave mt-2 rounded-lg px-5 py-2.5 font-semibold hover:bg-white disabled:opacity-60"
        >
          {busy ? "Aguarde…" : creating ? "Criar conta" : "Entrar"}
        </button>
        <p role="status" className="text-muted text-center">
          {slowNotice}
        </p>
        <p role="alert" className="text-center text-[#ff9b8f]">
          {error}
        </p>
      </form>

      {hasApi && !creating && (
        <p className="mb-3 text-center">
          <Link
            to="/forgot"
            className="text-gold font-semibold underline underline-offset-4"
          >
            Esqueci minha senha
          </Link>
        </p>
      )}
      {hasApi && (
        <p className="text-muted text-center">
          {creating ? "Já tem conta?" : "Ainda não tem conta?"}{" "}
          <button
            type="button"
            onClick={() => {
              setCreating(!creating);
              setError("");
            }}
            className="text-gold font-semibold underline underline-offset-4"
          >
            {creating ? "Entrar" : "Criar conta"}
          </button>
        </p>
      )}
    </div>
  );
};

export default Login;
