import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { callAccountApi, syncSheets, useAccount } from "../utils/account";
import { callApi, errorMessage } from "../utils/api";
import { useSlowNotice } from "../utils/useSlowNotice";

type InviteInfo = { name: string; owner: string; songs: number };

const buttonStyle =
  "bg-gold text-nave mt-6 inline-block rounded-lg px-5 py-2.5 font-semibold hover:bg-white disabled:opacity-60";

const InviteDetails = ({ code }: { code: string }) => {
  const navigate = useNavigate();
  const { session } = useAccount();
  const [invite, setInvite] = useState<InviteInfo>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const slowNotice = useSlowNotice(busy || (!invite && !error));

  useEffect(() => {
    let active = true;
    callApi<InviteInfo>("/shared-lists/invite", {
      method: "POST",
      body: { code },
    }).then(
      (found) => active && setInvite(found),
      (problem) => active && setError(errorMessage(problem)),
    );
    return () => {
      active = false;
    };
  }, [code]);

  const join = async () => {
    setBusy(true);
    setError("");
    try {
      const { id } = await callAccountApi<{ id: string }>(
        "/shared-lists/join",
        { method: "POST", body: { code } },
      );
      if (await syncSheets()) {
        navigate(`/lists/${id}`, { replace: true });
        return;
      }
      setError("Você já está na lista, mas ela não abriu. Tente de novo.");
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
  };

  return (
    <>
      <h1 className="font-display text-4xl leading-none font-semibold wrap-anywhere">
        {invite ? invite.name : "Convite para uma lista"}
      </h1>
      {invite && (
        <>
          <p className="mt-4 wrap-anywhere">
            {invite.owner} convidou você para esta lista de{" "}
            {invite.songs === 1 ? "1 música" : `${invite.songs} músicas`}. Ela
            fica nas suas listas, pronta para tocar.
          </p>
          <p className="text-muted mt-2 wrap-anywhere">
            {invite.owner} vai ver o seu nome entre os participantes.
          </p>
          {session ? (
            <button
              type="button"
              disabled={busy}
              onClick={join}
              className={buttonStyle}
            >
              {busy ? "Aguarde…" : "Participar da lista"}
            </button>
          ) : (
            <Link
              to="/login"
              state={{ from: `/invite#${code}` }}
              className={buttonStyle}
            >
              Entrar ou criar conta
            </Link>
          )}
        </>
      )}
      <p role="status" className="text-muted mt-4">
        {!invite && !error ? "Abrindo o convite…" : ""} {slowNotice}
      </p>
      <p role="alert" className="mt-2 text-[#ff9b8f]">
        {error}
      </p>
    </>
  );
};

const Invite = () => {
  const code = useLocation().hash.slice(1);
  return (
    <div className="mx-auto max-w-md pt-6 text-center">
      <title>Convite para uma lista | Tom da Missa</title>
      {code ? (
        <InviteDetails key={code} code={code} />
      ) : (
        <p>Este link está incompleto. Peça o endereço inteiro a quem enviou.</p>
      )}
    </div>
  );
};

export default Invite;
