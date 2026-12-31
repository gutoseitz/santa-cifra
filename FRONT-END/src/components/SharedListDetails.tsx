import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { callAccountApi, syncSheets } from "../utils/account";
import { errorMessage } from "../utils/api";
import type { SharedList } from "../utils/sharedLists";
import SetlistSongs from "./SetlistSongs";

const SharedListDetails = ({ list }: { list: SharedList }) => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { id, name, owner, slugs, sheetSlugs } = list;

  const leaveList = async () => {
    if (
      !window.confirm(`Sair da lista ${name}? Para voltar, use o link de novo.`)
    )
      return;
    setError("");
    try {
      await callAccountApi(`/shared-lists/${id}`, { method: "DELETE" });
      navigate("/lists", { replace: true });
      syncSheets();
    } catch (problem) {
      setError(errorMessage(problem));
    }
  };

  return (
    <>
      <title>{`${name} | Tom da Missa`}</title>
      <Link to="/lists" className="text-muted hover:text-ink">
        Todas as listas
      </Link>
      <h1 className="font-display mt-2 text-4xl leading-none font-semibold wrap-anywhere md:text-5xl">
        {name}
      </h1>
      <p className="text-muted mt-3 max-w-2xl wrap-anywhere">
        Lista de {owner}. Quando {owner} muda as músicas, a lista muda aqui
        também.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {slugs.length > 0 && (
          <Link
            to={`/song/${slugs[0]}?list=${id}`}
            className="bg-gold text-nave rounded-lg px-5 py-2 font-semibold hover:bg-white"
          >
            Começar a tocar
          </Link>
        )}
        <button
          type="button"
          onClick={leaveList}
          className="bg-panel hover:bg-line rounded-lg px-4 py-2 font-semibold"
        >
          Sair da lista
        </button>
      </div>
      <p role="alert" className="mt-3 text-[#ff9b8f] empty:hidden">
        {error}
      </p>
      {slugs.length > 0 ? (
        <SetlistSongs list={list} sheetSlugs={sheetSlugs} />
      ) : (
        <p className="text-muted mt-6">A lista ainda não tem músicas.</p>
      )}
    </>
  );
};

export default SharedListDetails;
