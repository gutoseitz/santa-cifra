import { useEffect, useState } from "react";
import { callApi, hasApi } from "./api";

const VIEWED = "santacifra:viewed";

// Recarregar a página não conta de novo na mesma visita ao site.
const isFirstView = (slug: string) => {
  try {
    const viewed: string[] = JSON.parse(sessionStorage.getItem(VIEWED) ?? "[]");
    if (viewed.includes(slug)) return false;
    sessionStorage.setItem(VIEWED, JSON.stringify([...viewed, slug]));
    return true;
  } catch {
    return false;
  }
};

export const useCountView = (slug: string, isPublic: boolean) => {
  useEffect(() => {
    if (!hasApi || !isPublic || !isFirstView(slug)) return;
    callApi("/views", { method: "POST", body: { slug } }).catch(() => {
      // Uma visita a menos na conta não atrapalha quem está lendo a cifra.
    });
  }, [slug, isPublic]);
};

export const useTrendingSlugs = () => {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => {
    if (!hasApi) return;
    callApi<string[]>("/views/trending").then(setSlugs, () => {
      // Sem resposta, a página inicial fica sem esta parte.
    });
  }, []);
  return slugs;
};
