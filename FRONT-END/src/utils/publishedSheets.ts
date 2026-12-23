import { useEffect, useState, useSyncExternalStore } from "react";
import type { Rights } from "./account";
import { ApiError, callApi, hasApi } from "./api";

export type PublishedSheet = {
  text: string;
  rights: Rights;
  note: string;
  // Vazio quando quem enviou excluiu a conta. A cifra continua na música.
  sender: string | null;
};

export const rightsLabels: Record<Rights, string> = {
  own: "Composição de quem enviou",
  authorized: "Publicada com autorização",
  "public-domain": "Domínio público",
};

let slugsRequest: Promise<Set<string>> | undefined;
let version = 0;
const listeners = new Set<() => void>();

const loadSlugs = () => {
  slugsRequest ??= callApi<string[]>("/sheets").then(
    (slugs) => new Set(slugs),
    () => {
      // Sem resposta, a lista fica vazia agora e a próxima página tenta de novo.
      slugsRequest = undefined;
      return new Set<string>();
    },
  );
  return slugsRequest;
};

// Busca de novo depois de publicar, corrigir ou tirar uma cifra do ar.
export const refreshPublished = () => {
  slugsRequest = undefined;
  version += 1;
  for (const listener of listeners) listener();
};

const usePublishedVersion = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => version,
  );

export const usePublishedSlugs = () => {
  const currentVersion = usePublishedVersion();
  const [slugs, setSlugs] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (hasApi) loadSlugs().then(setSlugs);
  }, [currentVersion]);
  return slugs;
};

export const usePublishedSheet = (slug: string) => {
  const currentVersion = usePublishedVersion();
  const [sheet, setSheet] = useState<PublishedSheet>();
  useEffect(() => {
    if (!hasApi) return;
    let active = true;
    callApi<PublishedSheet>(`/sheets/${encodeURIComponent(slug)}`).then(
      (found) => active && setSheet(found),
      (error) => {
        // A maioria das músicas não tem cifra publicada, e isso não é um erro.
        if (active && error instanceof ApiError && error.status === 404)
          setSheet(undefined);
      },
    );
    return () => {
      active = false;
    };
  }, [slug, currentVersion]);
  return sheet;
};
