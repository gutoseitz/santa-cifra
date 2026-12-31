// A tela fica no index.html, para aparecer antes de o programa chegar.
// Com internet rápida ela só piscaria, então dura pelo menos este tempo.
const MIN_TIME = 1200;
const FADE_TIME = 300;

export const finishLoading = () => {
  const screen = document.getElementById("loading");
  if (!screen) return;
  setTimeout(
    () => {
      screen.classList.add("done");
      setTimeout(() => screen.remove(), FADE_TIME);
    },
    Math.max(0, MIN_TIME - performance.now()),
  );
};
