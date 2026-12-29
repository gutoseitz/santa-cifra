export type Theme = {
  // Desenho do símbolo, numa área de 100 por 100, centrado em 50,50.
  symbol: string;
  // Fundo, vitral e detalhes. A música escolhe uma das combinações.
  palettes: [string, string, string][];
};

const red: Theme["palettes"][0] = ["#8e1f2f", "#d9553b", "#f6d58a"];
const wine: Theme["palettes"][0] = ["#5b1a3a", "#b0416b", "#f3c9a0"];
const orange: Theme["palettes"][0] = ["#a8431a", "#ee8f35", "#ffe3a1"];
const gold: Theme["palettes"][0] = ["#9a6a12", "#e8b23a", "#fff0c2"];
const green: Theme["palettes"][0] = ["#1d5a3c", "#58a878", "#f0d98a"];
const teal: Theme["palettes"][0] = ["#155a66", "#3fa7a5", "#f4e2b0"];
const sky: Theme["palettes"][0] = ["#22629c", "#7cbde6", "#fdf0cd"];
const blue: Theme["palettes"][0] = ["#243f94", "#5f86d8", "#f3dfa2"];
const purple: Theme["palettes"][0] = ["#46297a", "#9069c7", "#f0c65c"];
const rose: Theme["palettes"][0] = ["#94385f", "#e58fb0", "#ffeccb"];

const NOTE = "M44 33l20-4v29a7 5.5 0 1 1-4-5V40l-12 2.5V62a7 5.5 0 1 1-4-5z";
const CHURCH =
  "M48.5 27h3v4h4v3h-4v4L61 46v5l6 4v12H54v-8a4 4 0 0 0-8 0v8H33V55l6-4v-5l9.5-8v-4h-4v-3h4z";
const FISH =
  "M30 50c8-14 24-14 32-3l7-7v20l-7-7c-8 11-24 11-32-3zm9-3.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0z";

// Para os títulos que não indicam um tema, a música escolhe um destes.
const neutral = [
  // Cruz latina
  "M47 33h6v10h10v6H53v18h-6V49H37v-6h10z",
  // Cruz com anel
  "M46.5 31h7v8.5a11 11 0 0 1 7 7H67v7h-6.5a11 11 0 0 1-7 7V69h-7v-8.5a11 11 0 0 1-7-7H33v-7h6.5a11 11 0 0 1 7-7zM46.5 43.5a7 7 0 0 0-3 3h3zM53.5 43.5v3h3a7 7 0 0 0-3-3zM43.5 53.5a7 7 0 0 0 3 3v-3zM53.5 53.5v3a7 7 0 0 0 3-3z",
  // Cruz pátea
  "M42 32h16l-5 15 15-5v16l-15-5 5 15H42l5-15-15 5V42l15 5z",
  NOTE,
  CHURCH,
  FISH,
];
const neutralPalettes = [red, orange, green, teal, blue, purple, gold, wine];

// O primeiro tema que combina com o título dá o símbolo da capa.
const themes: [RegExp, Theme][] = [
  [
    /^salmo/,
    {
      symbol:
        "M36 32c-1 8 3 12 3 19 0 9 4 15 11 15s11-6 11-15c0-7 4-11 3-19h-5c1 8-3 11-3 19 0 6-2 10-6 10s-6-4-6-10c0-8-4-11-3-19zM41 38h18v3H41zM46 41h2v17h-2zM52 41h2v17h-2z",
      palettes: [teal, blue, green, purple],
    },
  ],
  [
    /^aleluia|evangelho|palavra|^louvor (a vos|e gloria)|^salve o? ?cristo/,
    {
      symbol:
        "M49 40c-4-4-10-5-17-5v26c7 0 13 1 17 5zM51 40c4-4 10-5 17-5v26c-7 0-13 1-17 5z",
      palettes: [gold, orange, green, sky],
    },
  ],
  [
    /natal|belem|nasceu|nasce\b|noite (feliz|linda|excelsa|santa)|menino|pastor(es|inhos)\b|manjedoura|presepio|estrela|\breis\b|emanuel|vinde cristaos/,
    {
      symbol: "M50 28l4 16 15 5-15 5-4 19-4-19-15-5 15-5z",
      palettes: [blue, red, purple, green],
    },
  ],
  [
    /cordeiro|agnus/,
    {
      symbol: "M43 32h4v37h-4zM36 38h18v4H36zM49 45h18l-5 6 5 6H49z",
      palettes: [red, wine, green, gold],
    },
  ],
  [
    /^santo\b|hosana/,
    {
      symbol:
        "M50 32a10 10 0 1 1 0 20a10 10 0 1 1 0-20zM42 46a10 10 0 1 1 0 20a10 10 0 1 1 0-20zM58 46a10 10 0 1 1 0 20a10 10 0 1 1 0-20z",
      palettes: [purple, blue, gold, wine],
    },
  ],
  [
    /\b(maria|marian[ao]|mae|ave|virgem|imaculada|rainha|nossa senhora|fatima|magnificat|treze de maio)\b/,
    {
      symbol: "M35 63l-4-23 10 8 9-15 9 15 10-8-4 23z",
      palettes: [sky, blue, rose, teal],
    },
  ],
  [
    /^glorias?\b|^hino de louvor/,
    {
      symbol:
        "M50 41a9 9 0 1 1 0 18a9 9 0 1 1 0-18zM48 30h4v8h-4zM48 62h4v8h-4zM30 48h8v4h-8zM62 48h8v4h-8zM34.4 37.3l2.9-2.9 5.6 5.6-2.9 2.9zM57.1 60l2.9-2.9 5.6 5.6-2.9 2.9zM37.3 65.6l-2.9-2.9 5.6-5.6 2.9 2.9zM60 42.9l-2.9-2.9 5.6-5.6 2.9 2.9z",
      palettes: [gold, orange, sky, red],
    },
  ],
  [
    /\b(pao|paes|mesa|corpo|sangue|calice|comung\w*|eucarist\w*|banquete|vinho|hostia|ceia|alimento|ofert\w*|dons|trigo|fome)\b/,
    {
      symbol:
        "M50 29a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13zM36 45h28c0 9-5 14-11 15v5h7v4H40v-4h7v-5c-6-1-11-6-11-15z",
      palettes: [wine, gold, green, orange],
    },
  ],
  [
    /espirito|\bfogo\b|pentecostes|uncao|consolador/,
    {
      symbol:
        "M51 29c2 9 13 14 13 26a14 14 0 0 1-28 0c0-7 4-10 6-16 2 3 3 5 4 8 4-4 6-10 5-18z",
      palettes: [red, orange, wine, gold],
    },
  ],
  [
    /perdao|perdoa|piedade|misericordia|compaixao|cinzas|pecad|pequei|converte|kyrie|coracao|\bam(or|a|ar|ou)\b/,
    {
      symbol:
        "M50 68C36 58 32 51 32 44a9 9 0 0 1 18-2a9 9 0 0 1 18 2c0 7-4 14-18 24z",
      palettes: [purple, wine, rose, red],
    },
  ],
  [
    /\b(luz|vela|brilh\w*|ilumin\w*|sol)\b/,
    {
      symbol:
        "M45 47h10v22H45zM50 29c5 6 5.5 9 5.5 10.5a5.5 5.5 0 0 1-11 0C44.5 38 45 35 50 29z",
      palettes: [orange, gold, purple, blue],
    },
  ],
  [
    /\b(aguas?|batism\w*|batiza\w*|jordao|mar|rio|fonte|sede)\b/,
    {
      symbol: "M50 29c8 12 14 18 14 25a14 14 0 0 1-28 0c0-7 6-13 14-25z",
      palettes: [teal, sky, blue, green],
    },
  ],
  [
    /\b(cant\w*|louv\w*|vozes|voz|hino|musica|alegr\w*|jubilo)\b/,
    {
      symbol: NOTE,
      palettes: [orange, teal, rose, blue, green],
    },
  ],
  [
    /\b(casa|igreja|templo|povo|reunid\w*|altar|comunidade|irmaos|jerusalem|sao)\b/,
    {
      symbol: CHURCH,
      palettes: [purple, green, orange, sky, red],
    },
  ],
  [
    /\b(caminh\w*|vem|vinde|vamos|ide|envia\w*|missao|segu\w*|anda\w*|barco|pescador\w*|discipul\w*|chama\w*)\b/,
    {
      symbol: FISH,
      palettes: [teal, sky, gold, wine],
    },
  ],
];

export const coverTheme = (title: string, seed: number): Theme => {
  const plain = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return (
    themes.find(([pattern]) => pattern.test(plain))?.[1] ?? {
      symbol: neutral[(seed >>> 4) % neutral.length],
      palettes: neutralPalettes,
    }
  );
};
