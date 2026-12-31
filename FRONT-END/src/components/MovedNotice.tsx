import { useState } from "react";
import { Link } from "react-router";
import { useAccount } from "../utils/account";
import { dismissMoved, loadMoved } from "../utils/addressChange";

const MovedNotice = () => {
  const { session } = useAccount();
  const [moved, setMoved] = useState(loadMoved);
  if (!moved) return null;

  return (
    <div role="status" className="bg-panel border-line border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3">
        <p className="min-w-0 flex-1 basis-72">
          <strong>O site mudou de nome e de endereço.</strong>{" "}
          {moved === "browser" ? (
            "Suas cifras e listas vieram junto."
          ) : session ? (
            "Suas cifras e listas estão na sua conta."
          ) : (
            <>
              <Link to="/login" className="text-gold underline">
                Entre de novo na sua conta
              </Link>{" "}
              para ver suas cifras e listas.
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            dismissMoved();
            setMoved(undefined);
          }}
          className="border-line hover:border-gold rounded-lg border px-4 py-2 font-semibold"
        >
          Entendi
        </button>
      </div>
    </div>
  );
};

export default MovedNotice;
