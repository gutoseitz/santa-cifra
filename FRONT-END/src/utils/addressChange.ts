import { hasSession } from "./account";
import {
  loadAllSheets,
  loadSheet,
  saveSheet,
  unsyncedSlugs,
} from "./savedSheets";
import {
  addSetlists,
  loadSetlists,
  unsyncedListIds,
  type Setlist,
} from "./setlists";

// O site saiu de santacifra.pages.dev. O navegador guarda as cifras por endereço,
// então quem chega pelo antigo é levado ao novo junto com o que estava salvo.
const OLD_SITE = "https://santacifra.pages.dev";
const NEW_SITE = "https://tomdamissa.pages.dev";
const MARK = "#mudanca=";
const MOVED = "santacifra:moved";
// O Firefox não abre endereços com mais de 1 MB.
const MAX_LENGTH = 900_000;

type Luggage = {
  account: boolean;
  sheets: Record<string, string>;
  lists: Setlist[];
};

const convert = async (
  data: BlobPart,
  stream: CompressionStream | DecompressionStream,
) => new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer();

const pack = async (luggage: Luggage) => {
  const bytes = new Uint8Array(
    await convert(JSON.stringify(luggage), new CompressionStream("gzip")),
  );
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_");
};

const isList = (list: Partial<Setlist> | null) =>
  typeof list?.id === "string" &&
  typeof list.name === "string" &&
  Array.isArray(list.slugs) &&
  list.slugs.every((slug) => typeof slug === "string");

const unpack = async (text: string): Promise<Luggage | undefined> => {
  try {
    const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = await convert(bytes, new DecompressionStream("gzip"));
    const { account, sheets, lists } = JSON.parse(
      new TextDecoder().decode(json),
    );
    const valid =
      Object.values(sheets).every((sheet) => typeof sheet === "string") &&
      lists.every(isList);
    return valid ? { account: account === true, sheets, lists } : undefined;
  } catch {
    return undefined;
  }
};

const leaveOldSite = async () => {
  const account = hasSession();
  let sheets = loadAllSheets();
  let lists = loadSetlists();
  if (account) {
    // O resto já está na conta e volta quando a pessoa entrar nela.
    const slugs = unsyncedSlugs();
    const ids = unsyncedListIds();
    sheets = Object.fromEntries(
      Object.entries(sheets).filter(([slug]) => slugs.includes(slug)),
    );
    lists = lists.filter(({ id }) => ids.includes(id));
  }
  const { pathname, search, hash } = window.location;
  let newHash = hash;
  if (account || lists.length > 0 || Object.keys(sheets).length > 0) {
    const packed = await pack({ account, sheets, lists });
    newHash = `${MARK}${packed}.${encodeURIComponent(hash)}`;
  }
  if (newHash.length > MAX_LENGTH) return false;
  // Nada é apagado aqui: se a mudança falhar, as cifras continuam neste endereço.
  window.location.replace(NEW_SITE + pathname + search + newHash);
  return true;
};

const arrive = async () => {
  const { pathname, search, hash } = window.location;
  const [packed, oldHash = ""] = hash.slice(MARK.length).split(".");
  const luggage = await unpack(packed);
  // Quem volta pelo endereço antigo traz de novo o que já veio e talvez já mudou.
  if (luggage && localStorage.getItem(MOVED) === null) {
    const { account, sheets, lists } = luggage;
    // Sem isto, um link qualquer colocaria cifras no navegador da pessoa.
    const trusted =
      document.referrer.startsWith(`${OLD_SITE}/`) ||
      window.confirm(
        "Este link traz cifras e listas para este navegador. Aceite só se você veio do endereço antigo do site. Trazer?",
      );
    if (trusted) {
      const saved = Object.entries(sheets).map(
        ([slug, text]) => loadSheet(slug) !== "" || saveSheet(slug, text),
      );
      if (addSetlists(lists) && saved.every(Boolean))
        localStorage.setItem(MOVED, account ? "account" : "browser");
    }
  }
  history.replaceState(
    null,
    "",
    pathname +
      search +
      (oldHash.startsWith("%23") ? decodeURIComponent(oldHash) : ""),
  );
  // As rotas já leram o endereço com a bagagem: começa de novo com o limpo.
  window.location.reload();
  return true;
};

// Devolve true quando a página vai abrir de novo e não deve ser montada.
export const changeAddress = async () => {
  try {
    if (window.location.origin === OLD_SITE) return await leaveOldSite();
    if (window.location.hash.startsWith(MARK)) return await arrive();
  } catch {
    // Sem armazenamento ou compressão, o site abre normalmente onde está.
  }
  return false;
};

export const loadMoved = () => {
  try {
    const moved = localStorage.getItem(MOVED);
    return moved === "account" || moved === "browser" ? moved : undefined;
  } catch {
    return undefined;
  }
};

export const dismissMoved = () => localStorage.setItem(MOVED, "seen");
