import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router";
import { router } from "./router.tsx";
import { syncSheets } from "./utils/account.ts";
import { changeAddress } from "./utils/addressChange.ts";
import { keepUpdated } from "./utils/appUpdate.ts";
import { finishLoading } from "./utils/loading.ts";

const start = () => {
  // Traz as cifras da conta e envia o que ficou pendente.
  syncSheets();
  window.addEventListener("online", syncSheets);
  // No celular a página fica aberta por dias: ao voltar, busca o que mudou em outro aparelho.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") syncSheets();
  });

  keepUpdated(router);

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
  finishLoading();
};

changeAddress().then((leaving) => {
  if (!leaving) start();
});
