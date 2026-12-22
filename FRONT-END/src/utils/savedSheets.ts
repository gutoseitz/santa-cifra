// As cifras coladas ficam só no navegador de quem colou.
const PREFIX = "santacifra:sheet:";
const BACKUP_TYPE = "santacifra-cifras";

export type Sheets = Record<string, string>;

export const loadSheet = (slug: string) => {
  try {
    return localStorage.getItem(PREFIX + slug) ?? "";
  } catch {
    return "";
  }
};

export const saveSheet = (slug: string, text: string) => {
  try {
    localStorage.setItem(PREFIX + slug, text);
    return true;
  } catch {
    return false;
  }
};

export const deleteSheet = (slug: string) => {
  try {
    localStorage.removeItem(PREFIX + slug);
  } catch {
    // Sem acesso ao armazenamento não há nada salvo para apagar.
  }
};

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
