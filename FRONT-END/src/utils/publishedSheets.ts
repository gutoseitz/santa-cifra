import { useEffect, useState } from "react";
import type { Rights } from "./account";
import { callApi, hasApi } from "./api";

export type PublishedSheet = {
  text: string;
  rights: Rights;
  note: string;
  sender: string;
};

export const rightsLabels: Record<Rights, string> = {
  own: "Composição de quem enviou",
  authorized: "Publicada com autorização",
  "public-domain": "Domínio público",
};

let slugsRequest: Promise<Set<string>> | undefined;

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

export const forgetPublishedSlugs = () => {
  slugsRequest = undefined;
};

export const usePublishedSlugs = () => {
  const [slugs, setSlugs] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (hasApi) loadSlugs().then(setSlugs);
  }, []);
  return slugs;
};

export const usePublishedSheet = (slug: string) => {
  const [sheet, setSheet] = useState<PublishedSheet>();
  useEffect(() => {
    if (!hasApi) return;
    let active = true;
    callApi<PublishedSheet>(`/sheets/${encodeURIComponent(slug)}`).then(
      (found) => active && setSheet(found),
      // A maioria das músicas não tem cifra publicada, e isso não é um erro.
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [slug]);
  return sheet;
};
