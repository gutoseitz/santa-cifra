import type { Section } from "../data/songs";
import { isChord } from "./chords";

type Sheet = { key: string; sections: Section[] };

// Sinais que aparecem em linhas de acordes sem serem acordes: | - % ( ) x2
const isFiller = (token: string) =>
  /^([|%()\-–.:]+|\(?\d*x\d*\)?)$/i.test(token);
const cleanChord = (token: string) =>
  isChord(token) ? token : token.replace(/^[(|]+|[)|]+$/g, "");

const isTab = (line: string) => /-{2,}/.test(line) && line.includes("|");

const tokensOf = (line: string) =>
  [...line.matchAll(/\S+/g)].map((match) => ({
    text: match[0],
    column: match.index,
  }));

const isChordLine = (line: string) => {
  const tokens = tokensOf(line);
  return (
    tokens.some(({ text }) => isChord(cleanChord(text))) &&
    tokens.every(({ text }) => isChord(cleanChord(text)) || isFiller(text))
  );
};

const chordsOnly = (line: string) =>
  tokensOf(line)
    .map(({ text }) => {
      const chord = cleanChord(text);
      return isChord(chord) ? text.replace(chord, () => `[${chord}]`) : text;
    })
    .join(" ");

// Junta a linha de acordes com a letra logo abaixo, no formato [C]letra.
const mergeLines = (chordLine: string, lyric: string) => {
  let result = "";
  let position = 0;
  for (const { text, column } of tokensOf(chordLine)) {
    const chord = cleanChord(text);
    if (!isChord(chord)) continue;
    // Um acorde sobre o espaço pertence à palavra seguinte.
    let target = Math.max(column, position);
    if (lyric[target] === " " && /\S/.test(lyric[target + 1] ?? ""))
      target += 1;
    result += lyric.slice(position, target).padEnd(target - position);
    result += `[${chord}]`;
    position = target;
  }
  return (result + lyric.slice(position)).trimEnd();
};

// Colchetes que não são acordes virariam acordes inválidos.
const keepValidChords = (line: string) =>
  line.replace(/\[([^\]]*)\]/g, (whole, content: string) =>
    isChord(content) ? whole : `(${content})`,
  );

export const parseSheet = (text: string): Sheet | undefined => {
  const lines = text
    .replace(/\r/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/\t/g, "    ")
    .split("\n")
    .map((line) => line.trimEnd());
  const sections: Section[] = [];
  let key: string | undefined;
  let current: Section = { label: "Cifra", lines: [] };

  const closeSection = () => {
    if (current.lines.length > 0) sections.push(current);
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim()) continue;

    const keyLine = line.match(/^\s*tom:?\s+([A-G][#b]?m?)(?![\w#])/i);
    if (keyLine && isChord(keyLine[1])) {
      key = keyLine[1];
      continue;
    }

    const heading = line.match(/^\s*\[([^\]]+)\]\s*(.*)$/);
    if (heading && !isChord(heading[1])) {
      closeSection();
      current = { label: heading[1], lines: [] };
      if (heading[2])
        current.lines.push(
          isChordLine(heading[2])
            ? chordsOnly(heading[2])
            : keepValidChords(heading[2]),
        );
      continue;
    }

    if (!isChordLine(line)) {
      current.lines.push(keepValidChords(line));
      continue;
    }

    const next = lines[index + 1] ?? "";
    const isLyric =
      next.trim() !== "" &&
      !isChordLine(next) &&
      !isTab(next) &&
      !/^\s*\[/.test(next);
    if (isLyric) {
      current.lines.push(mergeLines(line, next));
      index += 1;
    } else {
      current.lines.push(chordsOnly(line));
    }
  }
  closeSection();

  const firstChord = sections
    .flatMap((section) => section.lines)
    .join(" ")
    .match(/\[([A-G][#b]?m?(?!aj))/)?.[1];
  if (!firstChord) return undefined;
  return { key: key ?? firstChord, sections };
};
