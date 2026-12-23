import type { createBrowserRouter } from "react-router";

// O atalho na tela de início do celular fica aberto por dias e não tem botão de
// atualizar. Por isso o próprio site confere se foi publicada uma versão nova.
const RELOADED_FOR = "santacifra:reloaded-for";
const LONG_ABSENCE = 5 * 60_000;
const scriptPattern = /assets\/index-[\w-]+\.js/;

const currentScript = [...document.scripts]
  .map(({ src }) => src.match(scriptPattern)?.[0])
  .find(Boolean);

let updateReady = false;

const reload = (version: string) => {
  try {
    // Se a página já recarregou por esta versão e continua antiga, não insiste.
    if (sessionStorage.getItem(RELOADED_FOR) === version) return;
    sessionStorage.setItem(RELOADED_FOR, version);
  } catch {
    return;
  }
  window.location.reload();
};

const isWriting = () =>
  [...document.querySelectorAll("textarea, input")].some(
    (field) =>
      (field instanceof HTMLTextAreaElement ||
        (field instanceof HTMLInputElement &&
          ["text", "email", "password"].includes(field.type))) &&
      field.value !== field.defaultValue,
  );

let newVersion = "";

const findUpdate = async () => {
  if (!currentScript || updateReady) return updateReady;
  try {
    // "reload" também troca a página guardada pelo navegador.
    const response = await fetch(import.meta.env.BASE_URL, { cache: "reload" });
    const published = (await response.text()).match(scriptPattern)?.[0];
    if (response.ok && published && published !== currentScript) {
      newVersion = published;
      updateReady = true;
    }
  } catch {
    // Sem internet, continua com a versão aberta.
  }
  return updateReady;
};

export const keepUpdated = (router: ReturnType<typeof createBrowserRouter>) => {
  const updateNow = async () => {
    if ((await findUpdate()) && !isWriting()) reload(newVersion);
  };
  updateNow();

  let hiddenAt = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      return;
    }
    // Numa saída rápida a pessoa pode estar tocando: a troca espera a próxima página.
    if (Date.now() - hiddenAt > LONG_ABSENCE) updateNow();
    else findUpdate();
  });

  router.subscribe(({ navigation }) => {
    if (updateReady && navigation.state === "idle") reload(newVersion);
  });
};
