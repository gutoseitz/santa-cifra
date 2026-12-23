import type { Section } from "../data/songs";
import { isChord } from "./chords";
import { guessKey } from "./guessKey";
import { readHeader } from "./sheetHeader";

type Sheet = { key: string; sections: Section[] };

// Sinais que aparecem em linhas de acordes sem serem acordes: | - % ( ) x2 (bis)
const isFiller = (token: string) =>
  /^([|%()\-–—.,:;~>/*]+|\(?(\d*x\d*|\d+|bis|vez|vezes)\)?)$/i.test(token);
const cleanChord = (token: string) =>
  isChord(token) ? token : token.replace(/^[(|*]+|[)|*,;]+$/g, "");

const isTab = (line: string) => /-{2,}/.test(line) && line.includes("|");

// "D-A-E" e "|G|D|" são vários acordes colados, e não um só.
const splitJoined = (text: string, column: number) => {
  const parts = [...text.matchAll(/[^-–—|,>~]+/g)];
  const allChords = parts.every(([part]) => isChord(cleanChord(part)));
  if (isChord(cleanChord(text)) || parts.length < 2 || !allChords)
    return [{ text, column }];
  return parts.map((part) => ({ text: part[0], column: column + part.index }));
};

const tokensOf = (line: string) =>
  [...line.matchAll(/\S+/g)].flatMap((match) =>
    splitJoined(match[0], match.index),
  );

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

// "Intro: D9 E/D" ou "Intro D9 E/D": um rótulo seguido só de acordes.
const labeledChords = (line: string) => {
  const match =
    line.match(/^\s*([^:[\]]{1,40}:)\s*(.+)$/) ??
    line.match(
      /^\s*((?:intro|introdução|introd\.?|solo|final|ponte|refrão|interlúdio|passagem))\s+(.+)$/i,
    );
  if (!match || !isChordLine(match[2])) return undefined;
  return `${match[1]} ${chordsOnly(match[2])}`;
};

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

// Acordes no meio da letra. Só os que não se confundem com palavras, como "E" e "Em".
const isUnmistakable = (token: string) =>
  isChord(token) &&
  (/[#\d/º°]/.test(token) || /^[A-G]b?m$/.test(token)) &&
  token !== "Em";

const markInlineChords = (line: string) => {
  const tokens = tokensOf(line).map(({ text }) => cleanChord(text));
  // Linha de acordes com um comentário no fim: "F C Dm Bb7 (só na 2ª vez)".
  const mostlyChords =
    tokens.some(isUnmistakable) &&
    tokens.filter(isChord).length > tokens.length / 2;
  return keepValidChords(line).replace(/\S+/g, (token) => {
    const chord = cleanChord(token);
    return isUnmistakable(chord) || (mostlyChords && isChord(chord))
      ? token.replace(chord, () => `[${chord}]`)
      : token;
  });
};

export const parseSheet = (text: string): Sheet | undefined => {
  const lines = readHeader(text.replace(/\r/g, ""))
    .body.replace(/\u00a0/g, " ")
    .replace(/\t/g, "    ")
    .replace(/♯/g, "#")
    .replace(/♭/g, "b")
    .replace(/[\u200b-\u200d\ufeff]/g, "")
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
            : markInlineChords(heading[2]),
        );
      continue;
    }

    if (!isChordLine(line)) {
      current.lines.push(labeledChords(line) ?? markInlineChords(line));
      continue;
    }

    const next = lines[index + 1] ?? "";
    const isLyric =
      next.trim() !== "" &&
      !isChordLine(next) &&
      !labeledChords(next) &&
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

  const chords = [
    ...sections
      .flatMap((section) => section.lines)
      .join(" ")
      .matchAll(/\[([^\]]+)\]/g),
  ].map((match) => match[1]);
  const guessedKey = guessKey(chords);
  if (!guessedKey) return undefined;
  return { key: key ?? guessedKey, sections };
};
