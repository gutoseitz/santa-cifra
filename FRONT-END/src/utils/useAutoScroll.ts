import { useEffect, useState } from "react";

const PIXELS_PER_SECOND = 10;

export const useAutoScroll = (speed: number) => {
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    if (!scrolling) return;

    let frame = 0;
    let last = performance.now();
    let pending = 0;

    const step = (now: number) => {
      pending += ((now - last) / 1000) * speed * PIXELS_PER_SECOND;
      last = now;

      // O navegador ignora frações de pixel, então elas se acumulam aqui.
      const pixels = Math.floor(pending);
      pending -= pixels;
      window.scrollBy({ top: pixels, behavior: "instant" });

      const page = document.documentElement;
      if (window.scrollY + window.innerHeight >= page.scrollHeight - 1) {
        setScrolling(false);
        return;
      }
      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [scrolling, speed]);

  return { scrolling, toggle: () => setScrolling((value) => !value) };
};
