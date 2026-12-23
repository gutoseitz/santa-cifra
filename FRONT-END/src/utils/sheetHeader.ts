// As primeiras linhas da cifra podem dizer o título e o autor.
// Assim uma música que não está no catálogo do site também tem nome.
const headerLine = /^\s*(t[ií]tulo|autor(?:ia|es)?)\s*:\s*(.+?)\s*$/i;

export const readHeader = (text: string) => {
  const lines = text.split("\n");
  let title = "";
  let artist = "";
  let index = 0;
  for (; index < lines.length; index += 1) {
    if (!lines[index].trim()) continue;
    const match = lines[index].match(headerLine);
    if (!match) break;
    if (match[1].toLowerCase().startsWith("t")) title = match[2];
    else artist = match[2];
  }
  return { title, artist, body: lines.slice(index).join("\n") };
};
