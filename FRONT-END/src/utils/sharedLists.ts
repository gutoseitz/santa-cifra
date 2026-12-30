import { useEffect, useState, useSyncExternalStore } from "react";
import { callAccountApi } from "./account";
import { ApiError } from "./api";
import type { Setlist } from "./setlists";

// Listas de amigos. Só quem criou muda, então aqui elas são apenas lidas.
const SHARED = "santacifra:shared-lists";

export type SharedList = Setlist & {
  owner: string;
  // Músicas em que vale a cifra de quem criou a lista.
  sheetSlugs: string[];
};

const read = (): SharedList[] => {
  try {
    return JSON.parse(localStorage.getItem(SHARED) ?? "[]");
  } catch {
    return [];
  }
};

let lists = read();
const listeners = new Set<() => void>();

export const storeSharedLists = (newLists: SharedList[]) => {
  if (JSON.stringify(newLists) === JSON.stringify(lists)) return;
  lists = newLists;
  try {
    localStorage.setItem(SHARED, JSON.stringify(lists));
  } catch {
    // Sem espaço, as listas valem só enquanto a página estiver aberta.
  }
  for (const listener of listeners) listener();
};

export const useSharedLists = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => lists,
  );

type Loaded = { key: string; text: string; failed: boolean };

// A cifra vem do servidor a cada abertura: quem sai da lista deixa de ler.
export const useSharedSheet = (list: SharedList | undefined, slug: string) => {
  const path =
    list?.sheetSlugs.includes(slug) &&
    `/shared-lists/${list.id}/sheets/${encodeURIComponent(slug)}`;
  const [loaded, setLoaded] = useState<Loaded>();
  useEffect(() => {
    if (!path) return;
    let active = true;
    const finish = (text: string, failed: boolean) =>
      active && setLoaded({ key: path, text, failed });
    callAccountApi<{ text: string }>(path).then(
      ({ text }) => finish(text, false),
      (error) =>
        finish("", !(error instanceof ApiError && error.status === 404)),
    );
    return () => {
      active = false;
    };
  }, [path]);
  const current = loaded?.key === path ? loaded : undefined;
  return {
    text: current?.text ?? "",
    loading: Boolean(path) && !current,
    failed: current?.failed ?? false,
  };
};
