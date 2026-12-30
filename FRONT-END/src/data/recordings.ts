// Músicas com direitos autorais: o projeto guarda só título e autor.
// A cifra é colada por quem usa o site e fica no navegador dessa pessoa.
import dailySongs from "./dailySongs.json";
import { publishedSongs } from "./massChoices";
import songbook from "./songbook.json";
import { loadSheet } from "../utils/savedSheets";
import { readHeader } from "../utils/sheetHeader";
import { authorName } from "./songs";

export type Recording = {
  slug: string;
  title: string;
  artist: string;
  // Só os artistas com página própria no site têm author.
  author?: string;
};

type ArtistSong = { title: string; slug: string };

const artistSongs: Record<string, ArtistSong[]> = {
  "frei-gilson": [
    { title: "Deixa Deus Sonhar em Ti", slug: "deixa-deus-sonhar-em-ti" },
    {
      title: "Eu Seguirei",
      slug: "eu-seguirei",
    },
    {
      title: "Minha Família É uma Bênção",
      slug: "minha-familia-e-uma-bencao",
    },
    {
      title: "Tu És o Centro",
      slug: "tu-es-o-centro",
    },
    { title: "Santo", slug: "santo" },
    { title: "De Ti Preciso", slug: "de-ti-preciso" },
    { title: "Cordeiro", slug: "cordeiro" },
    {
      title: "Acalma Minha Tempestade",
      slug: "acalma-minha-tempestade",
    },
    {
      title: "Pescador de Homens",
      slug: "pescador-de-homens",
    },
    {
      title: "Vem Queimar o Nosso Coração",
      slug: "vem-queimar-o-nosso-coracao",
    },
    {
      title: "Colo de Mãe",
      slug: "colo-de-mae",
    },
    {
      title: "Meu Coração Está Pronto pra Te Amar",
      slug: "meu-coracao-esta-pronto-pra-te-amar",
    },
    { title: "Fogo do Céu", slug: "fogo-do-ceu" },
    {
      title: "Eu Te Levantarei",
      slug: "eu-te-levantarei",
    },
    {
      title: "Livre Serei (part. Lohane Dias)",
      slug: "livre-serei-part-lohane-dias",
    },
  ],
  "colo-de-deus": [
    { title: "Cheiro de Rosas", slug: "cheiro-de-rosas" },
    { title: "Gavetas", slug: "gavetas" },
    {
      title: "Yeshua / Lindo És / Só Quero Ver Você",
      slug: "yeshua",
    },
    { title: "Só", slug: "so" },
    {
      title: "Jesus, Eu Confio em Ti (Acústico)",
      slug: "jesus-eu-confio-em-ti-acustico",
    },
    {
      title: "Queima de Novo",
      slug: "queima-de-novo",
    },
    {
      title: "Jesus Meu Esposo",
      slug: "jesus-meu-esposo",
    },
    {
      title: "Eis-Me Aqui",
      slug: "eis-me-aqui",
    },
    {
      title: "Colo de Mãe",
      slug: "colo-de-mae",
    },
    {
      title: "Acaso Não Sabeis",
      slug: "acaso-nao-sabeis",
    },
  ],
  "fraternidade-sao-joao-paulo-ii": [
    {
      title: "Terra Seca",
      slug: "terra-seca",
    },
    {
      title: "99 Ovelhas",
      slug: "99-ovelhas",
    },
    { title: "Romanos 12", slug: "romanos-12" },
    { title: "Jardim", slug: "jardim" },
    { title: "Tu És Amor", slug: "tu-es-amor" },
    { title: "Perfume", slug: "perfume" },
    { title: "Banquete", slug: "banquete" },
    { title: "Não Há Outro Além de Ti", slug: "nao-ha-outro-alem-de-ti" },
    {
      title: "Príncipe da Paz (part. Flavio Vitor Jr.)",
      slug: "principe-da-paz-part-flavio-vitor-jr",
    },
    { title: "Nova Forma", slug: "nova-forma" },
    { title: "Luto Contra Mim", slug: "luto-contra-mim" },
    { title: "O Que Existe em Mim", slug: "o-que-existe-em-mim" },
    {
      title: "Eu Escolhi a Melhor Parte",
      slug: "eu-escolhi-a-melhor-parte",
    },
    { title: "Todo Joelho Se Dobre", slug: "todo-joelho-se-dobre" },
    { title: "Fome Insaciável", slug: "fome-insaciavel" },
    {
      title: "Pra Sempre Teu Serei",
      slug: "pra-sempre-teu-serei",
    },
    {
      title: "Grão de Trigo",
      slug: "grao-de-trigo",
    },
    {
      title: "Canto de Louvor",
      slug: "canto-de-louvor",
    },
  ],
};

export const recordings: Recording[] = Object.entries(artistSongs).flatMap(
  ([author, songs]) =>
    songs.map(({ title, slug }) => ({
      slug: `${slug}-${author}`,
      title,
      artist: authorName({ author }),
      author,
    })),
);

export const massRecordings: Recording[] = Object.entries(dailySongs.songs).map(
  ([slug, [title, artist]]) => ({
    slug,
    title,
    artist,
  }),
);

// Músicas da lista pública, só com título e autor. Sem autor, ele não foi confirmado.
export const songbookRecordings: Recording[] = Object.entries(songbook)
  .map(([slug, [title, artist]]) => ({ slug, title, artist }))
  .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));

const publishedRecordings: Recording[] = Object.entries(publishedSongs).map(
  ([slug, [title, artist]]) => ({ slug, title, artist }),
);

const bySlug = new Map(
  [
    ...publishedRecordings,
    ...songbookRecordings,
    ...massRecordings,
    ...recordings,
  ].map((recording) => [recording.slug, recording]),
);

export const allRecordings = [...bySlug.values()];

export const findRecording = (slug = "") => bySlug.get(slug);

// Músicas fora do catálogo: o nome vem da cifra ou, na falta dele, do endereço.
export const findSavedRecording = (
  slug: string,
  text = loadSheet(slug),
): Recording => {
  const known = bySlug.get(slug);
  if (known) return known;
  const { title, artist } = readHeader(text);
  return {
    slug,
    title:
      title ||
      slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll("-", " "),
    artist,
  };
};
