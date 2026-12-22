import { useSyncExternalStore } from "react";

// As cifras ficam no navegador e, para quem entra na conta, também no servidor.
const PREFIX = "santacifra:sheet:";
// Cifras salvas ou apagadas aqui que a conta ainda não recebeu.
const UNSYNCED = "santacifra:unsynced";
const BACKUP_TYPE = "santacifra-cifras";

export type Sheets = Record<string, string>;

const listeners = new Set<() => void>();
let version = 0;

const notify = () => {
  version += 1;
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  // Outra aba do site também pode mudar as cifras.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(PREFIX)) notify();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

// Redesenha a tela quando qualquer cifra salva muda.
export const useSheetsVersion = () =>
  useSyncExternalStore(subscribe, () => version);

export const loadSheet = (slug: string) => {
  try {
    return localStorage.getItem(PREFIX + slug) ?? "";
  } catch {
    return "";
  }
};

export const useSheet = (slug: string) =>
  useSyncExternalStore(subscribe, () => loadSheet(slug));

export const loadAllSheets = (): Sheets => {
  try {
    return Object.fromEntries(
      Object.entries(localStorage)
        .filter(([key]) => key.startsWith(PREFIX))
        .map(([key, text]) => [key.slice(PREFIX.length), String(text)]),
    );
  } catch {
    return {};
  }
};

export const unsyncedSlugs = (): string[] => {
  try {
    const saved = localStorage.getItem(UNSYNCED);
    // Cifras salvas antes de existirem contas ainda não foram para nenhuma.
    return saved ? JSON.parse(saved) : Object.keys(loadAllSheets());
  } catch {
    return [];
  }
};

const setUnsynced = (slugs: Iterable<string>) =>
  localStorage.setItem(UNSYNCED, JSON.stringify([...new Set(slugs)]));

// Sem a conta, nada garante que o servidor ainda tem estas cifras.
export const markAllUnsynced = () =>
  setUnsynced([...unsyncedSlugs(), ...Object.keys(loadAllSheets())]);

export const saveSheet = (slug: string, text: string) => {
  try {
    const pending = unsyncedSlugs();
    localStorage.setItem(PREFIX + slug, text);
    setUnsynced([...pending, slug]);
    notify();
    return true;
  } catch {
    return false;
  }
};

export const deleteSheet = (slug: string) => {
  try {
    const pending = unsyncedSlugs();
    localStorage.removeItem(PREFIX + slug);
    setUnsynced([...pending, slug]);
    notify();
  } catch {
    // Sem acesso ao armazenamento não há nada salvo para apagar.
  }
};

// Só sai da lista se a cifra não mudou enquanto era enviada.
export const markSynced = (slug: string, sentText: string) => {
  if (loadSheet(slug) === sentText)
    setUnsynced(unsyncedSlugs().filter((item) => item !== slug));
};

// Deixa o navegador igual à conta, sem tocar no que ainda não foi enviado.
export const replaceSyncedSheets = (accountSheets: Sheets) => {
  const pending = unsyncedSlugs();
  setUnsynced(pending);
  for (const slug of Object.keys(loadAllSheets()))
    if (!(slug in accountSheets) && !pending.includes(slug))
      localStorage.removeItem(PREFIX + slug);
  for (const [slug, text] of Object.entries(accountSheets))
    if (!pending.includes(slug)) localStorage.setItem(PREFIX + slug, text);
  notify();
};

export const clearSheets = () => {
  for (const slug of Object.keys(loadAllSheets()))
    localStorage.removeItem(PREFIX + slug);
  setUnsynced([]);
  notify();
};

export const createBackup = (sheets: Sheets) =>
  JSON.stringify({ type: BACKUP_TYPE, version: 1, sheets }, null, 2);

export const readBackup = (text: string): Sheets | undefined => {
  try {
    const backup = JSON.parse(text);
    const { sheets } = backup;
    if (backup.type !== BACKUP_TYPE || !sheets || typeof sheets !== "object")
      return undefined;
    const entries = Object.entries(sheets).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && entry[1].trim() !== "",
    );
    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  } catch {
    return undefined;
  }
};
