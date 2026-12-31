import { useState } from "react";
import { useLocation } from "react-router";
import { christmasPhase, loadHidden, saveHidden } from "../utils/christmas";
import { todayIso } from "../utils/liturgy";
import NativityScene from "./NativityScene";

// Estas páginas têm botões fixos no rodapé, e o presépio ficaria por cima deles.
const busyPages = /^\/(song|lists|prayers|tuner)(\/|$)/;

const buttonStyle =
  "text-muted hover:text-ink pointer-events-auto rounded-lg px-3 py-2 text-sm font-semibold";

const ChristmasCorner = () => {
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(loadHidden);
  const phase = christmasPhase(todayIso());
  if (!phase || busyPages.test(pathname)) return null;

  const toggle = () => {
    saveHidden(!hidden);
    setHidden(!hidden);
  };

  // Fica no canto só quando cabe ao lado do conteúdo (72rem). Em telas menores, vai para o fim da página.
  return (
    <aside
      aria-label="Presépio de Natal"
      className="pointer-events-none -mt-36 flex flex-col items-end px-5 pb-4 min-[1400px]:fixed min-[1400px]:right-1 min-[1400px]:bottom-2 min-[1400px]:z-10 min-[1400px]:mt-0 min-[1400px]:p-0"
    >
      {!hidden && (
        <div className="w-52 overflow-x-clip min-[1400px]:w-[min(17rem,calc((100vw-72rem)/2))]">
          <NativityScene born={phase === "born"} />
        </div>
      )}
      <button type="button" onClick={toggle} className={buttonStyle}>
        {hidden ? "Mostrar presépio" : "Esconder presépio"}
      </button>
    </aside>
  );
};

export default ChristmasCorner;
