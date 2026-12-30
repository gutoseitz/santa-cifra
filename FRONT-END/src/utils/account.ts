import { useSyncExternalStore } from "react";
import { ApiError, callApi, errorMessage, hasApi } from "./api";
import {
  clearSheets,
  loadAllSheets,
  loadSheet,
  markAllUnsynced,
  markSynced,
  replaceSyncedSheets,
  unsyncedSlugs,
} from "./savedSheets";
import {
  clearSetlists,
  findSetlist,
  markAllListsUnsynced,
  markListSynced,
  replaceSyncedLists,
  unsyncedListIds,
  type Setlist,
} from "./setlists";

import { storeSharedLists, type SharedList } from "./sharedLists";

export type User = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
};

export type SheetStatus = "private" | "pending" | "published" | "rejected";
export type Rights = "own" | "authorized" | "public-domain";

type AccountSheet = { slug: string; text: string; status: SheetStatus };
type Session = { token: string; user: User };
type State = {
  session?: Session;
  statuses: Record<string, SheetStatus>;
  syncError: string;
};

const SESSION = "santacifra:session";

const readSession = (): Session | undefined => {
  if (!hasApi) return undefined;
  try {
    return JSON.parse(localStorage.getItem(SESSION) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
};

let state: State = { session: readSession(), statuses: {}, syncError: "" };
const listeners = new Set<() => void>();

const setState = (changes: Partial<State>) => {
  state = { ...state, ...changes };
  for (const listener of listeners) listener();
};

const setSession = (session?: Session) => {
  if (session) localStorage.setItem(SESSION, JSON.stringify(session));
  else {
    localStorage.removeItem(SESSION);
    storeSharedLists([]);
  }
  setState({ session, statuses: {}, syncError: "" });
};

export const useAccount = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );

// Chama a API com a conta atual e sai dela se a sessão venceu.
export const callAccountApi = async <T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
) => {
  const { session } = state;
  if (!session) throw new ApiError(401, "Entre na sua conta para continuar.");
  try {
    return await callApi<T>(path, { ...options, token: session.token });
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      state.session?.token === session.token
    ) {
      markAllUnsynced();
      markAllListsUnsynced();
      setSession();
    }
    throw error;
  }
};

const sheetPath = (slug: string) => `/my/sheets/${encodeURIComponent(slug)}`;

const sendChanges = async () => {
  for (const slug of unsyncedSlugs()) {
    const text = loadSheet(slug);
    if (text)
      await callAccountApi(sheetPath(slug), { method: "PUT", body: { text } });
    else await callAccountApi(sheetPath(slug), { method: "DELETE" });
    markSynced(slug, text);
  }
  for (const id of unsyncedListIds()) {
    const list = findSetlist(id);
    if (list)
      await callAccountApi(`/my/lists/${id}`, {
        method: "PUT",
        body: { name: list.name, slugs: list.slugs },
      });
    else await callAccountApi(`/my/lists/${id}`, { method: "DELETE" });
    markListSynced(id, list);
  }
};

const receiveChanges = async () => {
  const token = state.session?.token;
  const [sheets, lists, sharedLists, user] = await Promise.all([
    callAccountApi<AccountSheet[]>("/my/sheets"),
    callAccountApi<Setlist[]>("/my/lists"),
    callAccountApi<SharedList[]>("/shared-lists"),
    callAccountApi<User>("/auth/me"),
  ]);
  // A pessoa pode ter saído ou trocado de conta durante a resposta.
  if (!token || state.session?.token !== token) return;
  replaceSyncedSheets(
    Object.fromEntries(sheets.map(({ slug, text }) => [slug, text])),
  );
  replaceSyncedLists(lists);
  storeSharedLists(sharedLists);
  const session = { token, user };
  localStorage.setItem(SESSION, JSON.stringify(session));
  setState({
    session,
    statuses: Object.fromEntries(
      sheets.map(({ slug, status }) => [slug, status]),
    ),
  });
};

let queue: Promise<unknown> = Promise.resolve();

// Uma sincronização por vez, para uma não desfazer a outra.
export const syncSheets = () => {
  const run = queue.then(async () => {
    if (!state.session) return false;
    try {
      await sendChanges();
      await receiveChanges();
      setState({ syncError: "" });
      return true;
    } catch (error) {
      setState({ syncError: errorMessage(error) });
      return false;
    }
  });
  queue = run;
  return run;
};

const resolveConflicts = async () => {
  const sheets = await callAccountApi<AccountSheet[]>("/my/sheets");
  const local = loadAllSheets();
  const pending = unsyncedSlugs();
  const different = sheets.filter(
    ({ slug, text }) =>
      pending.includes(slug) && local[slug] && local[slug] !== text,
  );
  const keepAccount =
    different.length > 0 &&
    window.confirm(
      `${different.length === 1 ? "1 cifra deste aparelho é diferente" : `${different.length} cifras deste aparelho são diferentes`} da sua conta. OK usa a versão da conta; Cancelar envia a deste aparelho.`,
    );
  for (const { slug, text } of sheets) {
    const wasDeletedHere = pending.includes(slug) && !local[slug];
    const isDifferent = local[slug] !== undefined && local[slug] !== text;
    // Apagar sem estar na conta vale só para este aparelho.
    if (wasDeletedHere || (isDifferent && keepAccount))
      markSynced(slug, local[slug] ?? "");
  }
};

export const enter = async (
  path: "/auth/login" | "/auth/register",
  body: Record<string, string>,
) => {
  setSession(await callApi<Session>(path, { method: "POST", body }));
  try {
    await resolveConflicts();
  } catch (error) {
    // Sem comparar as cifras, sincronizar poderia trocar a versão errada.
    setSession();
    throw error;
  }
  await syncSheets();
};

export const leave = async () => {
  if (
    !(await syncSheets()) &&
    unsyncedSlugs().length + unsyncedListIds().length > 0 &&
    !window.confirm(
      "Há cifras ou listas que ainda não foram para a sua conta. Sair e apagar deste aparelho mesmo assim?",
    )
  )
    return;
  const token = state.session?.token;
  setSession();
  clearSheets();
  clearSetlists();
  // O aparelho já esqueceu a sessão; o servidor também a encerra quando possível.
  callApi("/auth/logout", { method: "POST", token }).catch(() => undefined);
};

export const deleteAccount = async (password: string) => {
  await callAccountApi("/auth/me", { method: "DELETE", body: { password } });
  setSession();
  clearSheets();
  clearSetlists();
};

const setStatus = ({ slug, status }: AccountSheet) =>
  setState({ statuses: { ...state.statuses, [slug]: status } });

export const requestPublication = async (
  slug: string,
  rights: Rights,
  note: string,
) => {
  if (!(await syncSheets())) throw new ApiError(0, state.syncError);
  setStatus(
    await callAccountApi<AccountSheet>(`${sheetPath(slug)}/publish`, {
      method: "POST",
      body: { rights, note },
    }),
  );
};

export const publishPublicDomain = async (slugs: string[], note: string) => {
  if (!(await syncSheets())) throw new ApiError(0, state.syncError);
  const published = await callAccountApi<string[]>("/my/sheets/publish", {
    method: "POST",
    body: { slugs, note },
  });
  setState({
    statuses: {
      ...state.statuses,
      ...Object.fromEntries(
        published.map((slug) => [slug, "published" as const]),
      ),
    },
  });
  return published.length;
};

export const withdrawPublication = async (slug: string) =>
  setStatus(
    await callAccountApi<AccountSheet>(`${sheetPath(slug)}/publish`, {
      method: "DELETE",
    }),
  );
