// Músicas com direitos autorais: o projeto guarda só título, autor e links.
// A cifra é colada por quem usa o site e fica no navegador dessa pessoa.
import dailySongs from "./dailySongs.json";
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
  cifraClubUrl?: string;
  massUrl?: string;
  listenUrl?: string;
};

type ArtistSong = {
  title: string;
  // Endereço da música na página do artista no Cifra Club.
  cifra?: string;
  // Só quando o endereço no site é diferente do título.
  slug?: string;
  listen?: string;
};

const artistSongs: Record<string, ArtistSong[]> = {
  "frei-gilson": [
    { title: "Deixa Deus Sonhar em Ti", cifra: "deixa-deus-sonhar-em-ti" },
    {
      title: "Eu Seguirei",
      cifra: "eu-seguirei",
      listen: "1840481643?i=1840481644",
    },
    {
      title: "Minha Família É uma Bênção",
      cifra: "minha-familia-e-uma-bencao",
    },
    {
      title: "Tu És o Centro",
      cifra: "tu-es-o-centro",
      listen: "1840474132?i=1840474263",
    },
    { title: "Santo", cifra: "santo" },
    { title: "De Ti Preciso", cifra: "de-ti-preciso" },
    { title: "Cordeiro", cifra: "cordeiro" },
    {
      title: "Acalma Minha Tempestade",
      cifra: "acalma-minha-tempestade",
      listen: "1840496522?i=1840496530",
    },
    {
      title: "Pescador de Homens",
      cifra: "pescador-de-homens",
      listen: "1843007538?i=1843007548",
    },
    {
      title: "Vem Queimar o Nosso Coração",
      cifra: "vem-queimar-o-nosso-coracao",
    },
    {
      title: "Colo de Mãe",
      cifra: "colo-de-mae",
      listen: "1841004618?i=1841004619",
    },
    {
      title: "Meu Coração Está Pronto pra Te Amar",
      cifra: "meu-coracao-esta-pronto-pra-te-amar",
    },
    { title: "Fogo do Céu", cifra: "fogo-do-ceu" },
    {
      title: "Eu Te Levantarei",
      cifra: "eu-te-levantarei",
      listen: "1841004618?i=1841004621",
    },
    {
      title: "Livre Serei (part. Lohane Dias)",
      cifra: "livre-serei-part-lohane-dias",
    },
  ],
  "colo-de-deus": [
    { title: "Cheiro de Rosas", cifra: "cheiro-de-rosas" },
    { title: "Gavetas", cifra: "gavetas" },
    {
      title: "Yeshua / Lindo És / Só Quero Ver Você",
      slug: "yeshua",
      cifra: "yeshua-lindo-es-so-quero-ver-voce-para-que-entre-o-rei",
      listen: "1174009335?i=1174009408",
    },
    { title: "Só", cifra: "so" },
    {
      title: "Jesus, Eu Confio em Ti (Acústico)",
      cifra: "jesus-eu-confio-em-ti-acustico",
    },
    {
      title: "Queima de Novo",
      slug: "queima-de-novo",
      listen: "1058264804?i=1058264867",
    },
    {
      title: "Jesus Meu Esposo",
      slug: "jesus-meu-esposo",
      listen: "1314330520?i=1314330742",
    },
    {
      title: "Eis-Me Aqui",
      slug: "eis-me-aqui",
      listen: "1655724099?i=1655724348",
    },
    {
      title: "Colo de Mãe",
      slug: "colo-de-mae",
      listen: "1127535344?i=1127535358",
    },
    {
      title: "Acaso Não Sabeis",
      slug: "acaso-nao-sabeis",
      listen: "967566431?i=967566443",
    },
  ],
  "fraternidade-sao-joao-paulo-ii": [
    {
      title: "Terra Seca",
      cifra: "terra-seca",
      listen: "1737829769?i=1737829771",
    },
    {
      title: "99 Ovelhas",
      cifra: "99-ovelhas",
      listen: "1884983666?i=1884983667",
    },
    { title: "Romanos 12", cifra: "romanos-12" },
    { title: "Jardim", cifra: "jardim", listen: "1566625362?i=1566625363" },
    { title: "Tu És Amor", cifra: "tu-es-amor" },
    { title: "Perfume", cifra: "perfume" },
    { title: "Banquete", cifra: "banquete" },
    { title: "Não Há Outro Além de Ti", cifra: "nao-ha-outro-alem-de-ti" },
    {
      title: "Príncipe da Paz (part. Flavio Vitor Jr.)",
      cifra: "principe-da-paz-part-flavio-vitor-jr",
    },
    { title: "Nova Forma", cifra: "nova-forma" },
    { title: "Luto Contra Mim", cifra: "luto-contra-mim" },
    { title: "O Que Existe em Mim", cifra: "o-que-existe-em-mim" },
    {
      title: "Eu Escolhi a Melhor Parte",
      cifra: "eu-escolhi-a-melhor-parte",
    },
    { title: "Todo Joelho Se Dobre", cifra: "todo-joelho-se-dobre" },
    { title: "Fome Insaciável", cifra: "fome-insaciavel" },
    {
      title: "Pra Sempre Teu Serei",
      slug: "pra-sempre-teu-serei",
      listen: "1737829769?i=1737829770",
    },
    {
      title: "Grão de Trigo",
      slug: "grao-de-trigo",
      listen: "1737829769?i=1737829773",
    },
    {
      title: "Canto de Louvor",
      slug: "canto-de-louvor",
      listen: "1563076007?i=1563076008",
    },
  ],
};

export const recordings: Recording[] = Object.entries(artistSongs).flatMap(
  ([author, songs]) =>
    songs.map(({ title, cifra, slug, listen }) => ({
      slug: `${slug ?? cifra}-${author}`,
      title,
      artist: authorName({ author }),
      author,
      cifraClubUrl: cifra && `https://www.cifraclub.com.br/${author}/${cifra}/`,
      listenUrl: listen && `https://music.apple.com/br/album/${listen}`,
    })),
);

export const massRecordings: Recording[] = Object.entries(dailySongs.songs).map(
  ([slug, [title, artist]]) => ({
    slug,
    title,
    artist,
    massUrl: `https://musicasparamissa.com.br/musica/${slug}/`,
  }),
);

// Músicas da lista pública, só com título e autor. Sem autor, ele não foi confirmado.
export const songbookRecordings: Recording[] = Object.entries(songbook)
  .map(([slug, [title, artist]]) => ({ slug, title, artist }))
  .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));

const bySlug = new Map(
  [...songbookRecordings, ...massRecordings, ...recordings].map((recording) => [
    recording.slug,
    recording,
  ]),
);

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
