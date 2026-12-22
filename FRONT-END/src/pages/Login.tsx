import { useState } from "react";

const inputStyle =
  "border-line bg-panel mt-1 w-full rounded-lg border px-4 py-2.5";

const Login = () => {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-sm pt-6">
      <title>Login | SantaCifra</title>
      <img
        src={`${import.meta.env.BASE_URL}favicon.svg`}
        alt=""
        className="mx-auto size-16"
      />
      <h1 className="font-display mt-4 text-center text-4xl leading-none font-semibold">
        Entrar no SantaCifra
      </h1>

      {/* Sem servidor ainda: o formulário valida os campos e não guarda nem envia nada. */}
      <form
        className="mt-8 flex flex-col gap-4"
        onChange={() => setSent(false)}
        onSubmit={(event) => {
          event.preventDefault();
          event.currentTarget.reset();
          setSent(true);
        }}
      >
        <label className="font-semibold">
          E-mail
          <input
            type="email"
            autoComplete="email"
            required
            className={inputStyle}
          />
        </label>
        <label className="font-semibold">
          Senha
          <input
            type="password"
            autoComplete="current-password"
            required
            className={inputStyle}
          />
        </label>
        <button className="bg-gold text-nave mt-2 rounded-lg px-5 py-2.5 font-semibold hover:bg-white">
          Entrar
        </button>
        <p role="status" className="text-muted text-center">
          {sent &&
            "O login ainda não está disponível. Seus dados não foram enviados nem salvos."}
        </p>
      </form>
    </div>
  );
};

export default Login;
