import type { ReactNode } from "react";
import { Link } from "react-router";
import { useAccount } from "../utils/account";

const RequireAccount = ({ children }: { children: ReactNode }) => {
  const { session } = useAccount();
  if (session) return children;
  return (
    <div className="mx-auto max-w-sm pt-6 text-center">
      <title>Minhas listas | Tom da Missa</title>
      <h1 className="font-display text-4xl leading-none font-semibold">
        Minhas listas
      </h1>
      <p className="mt-4">
        Entre na sua conta para montar listas de músicas e abri-las em qualquer
        aparelho.
      </p>
      <Link
        to="/login"
        className="bg-gold text-nave mt-6 inline-block rounded-lg px-5 py-2.5 font-semibold hover:bg-white"
      >
        Entrar ou criar conta
      </Link>
    </div>
  );
};

export default RequireAccount;
