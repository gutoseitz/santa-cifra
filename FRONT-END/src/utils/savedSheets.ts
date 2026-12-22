// As cifras coladas ficam só no navegador de quem colou.
const storageKey = (slug: string) => `santacifra:sheet:${slug}`;

export const loadSheet = (slug: string) => {
  try {
    return localStorage.getItem(storageKey(slug)) ?? "";
  } catch {
    return "";
  }
};

export const saveSheet = (slug: string, text: string) => {
  try {
    localStorage.setItem(storageKey(slug), text);
    return true;
  } catch {
    return false;
  }
};

export const deleteSheet = (slug: string) => {
  try {
    localStorage.removeItem(storageKey(slug));
  } catch {
    // Sem acesso ao armazenamento não há nada salvo para apagar.
  }
};
