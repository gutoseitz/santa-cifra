import { useEffect, useState, type RefObject } from "react";

// Perto da borda da tela, a página rola sozinha enquanto a pessoa arrasta.
const EDGE = 90;
const SCROLL_STEP = 10;

export const moveItem = (items: string[], item: string, target: number) => {
  const others = items.filter((other) => other !== item);
  return [...others.slice(0, target), item, ...others.slice(target)];
};

// Cada filho da lista precisa de data-item. Funciona com mouse e com toque.
export const useDragOrder = (
  list: RefObject<HTMLElement | null>,
  onMove: (item: string, target: number) => void,
) => {
  const [dragged, setDragged] = useState<string>();

  useEffect(() => {
    if (!dragged) return;
    let y: number | undefined;
    let frame = 0;

    const place = () => {
      if (y === undefined || !list.current) return;
      const pointer = y;
      const rows = [...list.current.children] as HTMLElement[];
      const current = rows.findIndex((row) => row.dataset.item === dragged);
      const target = rows.filter((row) => {
        const { top, height } = row.getBoundingClientRect();
        return row.dataset.item !== dragged && top + height / 2 < pointer;
      }).length;
      if (current !== target) onMove(dragged, target);
    };
    const follow = () => {
      frame = requestAnimationFrame(follow);
      if (y === undefined) return;
      if (y < EDGE) window.scrollBy(0, -SCROLL_STEP);
      else if (y > window.innerHeight - EDGE) window.scrollBy(0, SCROLL_STEP);
      place();
    };
    const track = (event: PointerEvent) => {
      y = event.clientY;
    };
    // Quem solta rápido também deixa a música no lugar certo.
    const stop = () => {
      place();
      setDragged(undefined);
    };

    frame = requestAnimationFrame(follow);
    window.addEventListener("pointermove", track);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [dragged, list, onMove]);

  return { dragged, startDrag: setDragged };
};
