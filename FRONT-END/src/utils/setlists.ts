import { useSyncExternalStore } from "react";

// Listas de músicas em sequência. Como as cifras, ficam no navegador e na conta.
const LISTS = "santacifra:lists";
// Listas mudadas ou apagadas aqui que a conta ainda não recebeu.
const UNSYNCED = "santacifra:unsynced-lists";

export const MAX_NAME = 80;
export const MAX_SONGS = 200;

export type Setlist = { id: string; name: string; slugs: string[] };

const read = <T>(key: string): T[] => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
};

let lists = read<Setlist>(LISTS);
const listeners = new Set<() => void>();

const refresh = () => {
  lists = read<Setlist>(LISTS);
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  // Outra aba do site também pode mudar as listas.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LISTS) refresh();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

export const useSetlists = () => useSyncExternalStore(subscribe, () => lists);

export const loadSetlists = () => lists;

export const findSetlist = (id: string | null | undefined) =>
  lists.find((list) => list.id === id);

export const unsyncedListIds = () => read<string>(UNSYNCED);

const setUnsynced = (ids: Iterable<string>) =>
  localStorage.setItem(UNSYNCED, JSON.stringify([...new Set(ids)]));

const store = (newLists: Setlist[]) => {
  localStorage.setItem(LISTS, JSON.stringify(newLists));
  refresh();
};

const change = (id: string, newLists: Setlist[]) => {
  try {
    store(newLists);
    setUnsynced([...unsyncedListIds(), id]);
    return true;
  } catch {
    return false;
  }
};

export const createSetlist = (name: string, slugs: string[] = []) => {
  const list = { id: crypto.randomUUID(), name: name.trim(), slugs };
  return change(list.id, [...lists, list]) ? list : undefined;
};

// Traz listas de outro endereço do site, sem trocar as que já estão aqui.
export const addSetlists = (newLists: Setlist[]) =>
  newLists
    .filter(({ id }) => !findSetlist(id))
    .every((list) => change(list.id, [...lists, list]));

export const updateSetlist = (
  id: string,
  changes: Partial<Omit<Setlist, "id">>,
) =>
  change(
    id,
    lists.map((list) => (list.id === id ? { ...list, ...changes } : list)),
  );

export const deleteSetlist = (id: string) =>
  change(
    id,
    lists.filter((list) => list.id !== id),
  );

const isSame = (a?: Setlist, b?: Setlist) =>
  JSON.stringify(a) === JSON.stringify(b);

// Só sai da espera se a lista não mudou enquanto era enviada.
export const markListSynced = (id: string, sent?: Setlist) => {
  if (isSame(findSetlist(id), sent))
    setUnsynced(unsyncedListIds().filter((item) => item !== id));
};

export const markAllListsUnsynced = () =>
  setUnsynced([...unsyncedListIds(), ...lists.map(({ id }) => id)]);

// Deixa o navegador igual à conta, sem tocar no que ainda não foi enviado.
export const replaceSyncedLists = (accountLists: Setlist[]) => {
  const pending = unsyncedListIds();
  const fromAccount = accountLists.flatMap((list) =>
    pending.includes(list.id) ? (findSetlist(list.id) ?? []) : list,
  );
  const onlyHere = lists.filter(
    ({ id }) =>
      pending.includes(id) && !accountLists.some((list) => list.id === id),
  );
  const newLists = [...fromAccount, ...onlyHere];
  if (JSON.stringify(newLists) !== JSON.stringify(lists)) store(newLists);
};

export const clearSetlists = () => {
  store([]);
  setUnsynced([]);
};
