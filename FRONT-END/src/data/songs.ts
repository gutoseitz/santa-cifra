export type Category = "Natal" | "Maria" | "Orações";

export type Section = {
  label: string;
  lines: string[];
};

export type Photo = {
  src: string;
  position: string;
  credit: string;
  source: string;
  // Ausente quando a imagem é a capa oficial, usada com link para a loja.
  license?: { name: string; url: string };
};

export type Author = {
  slug: string;
  name: string;
  description: string;
  contemporary?: boolean;
  photo?: Photo;
};

export type Song = {
  slug: string;
  title: string;
  author: string;
  category: Category;
  key: string;
  sections: Section[];
};

export const authors: Author[] = [
  {
    slug: "frei-gilson",
    name: "Frei Gilson",
    description: "Sacerdote e cantor, à frente do ministério Som do Monte.",
    contemporary: true,
    photo: {
      src: `${import.meta.env.BASE_URL}authors/frei-gilson.jpg`,
      position: "50% 25%",
      credit: "Thiago Brado",
      source: "https://commons.wikimedia.org/wiki/File:Frei_Gilson.jpg",
      license: {
        name: "CC BY 3.0",
        url: "https://creativecommons.org/licenses/by/3.0/",
      },
    },
  },
  {
    slug: "colo-de-deus",
    name: "Colo de Deus",
    description: "Banda da Comunidade Católica Colo de Deus.",
    contemporary: true,
    photo: {
      src: `${import.meta.env.BASE_URL}authors/colo-de-deus.jpg`,
      position: "50% 50%",
      credit: "Chris2441",
      source:
        "https://commons.wikimedia.org/wiki/File:Comunidad_Colo_de_Deus_-_Brasil.jpg",
      license: {
        name: "CC BY-SA 4.0",
        url: "https://creativecommons.org/licenses/by-sa/4.0/",
      },
    },
  },
  {
    slug: "fraternidade-sao-joao-paulo-ii",
    name: "Fraternidade São João Paulo II",
    description: "Fraternidade católica com músicas de louvor e oração.",
    contemporary: true,
    photo: {
      src: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/2e/eb/4d/2eeb4d8a-d729-76ea-0dfe-0f8db26d20cc/0.jpg/600x600bb.jpg",
      position: "50% 50%",
      credit: "capa de Terra Seca (Especial 12 Anos), no Apple Music",
      source: "https://music.apple.com/br/album/1737829769",
    },
  },
  {
    slug: "franz-gruber",
    name: "Franz Gruber",
    description: "Organista austríaco, autor da melodia de Noite Feliz.",
  },
  {
    slug: "tradicao-de-fatima",
    name: "Tradição de Fátima",
    description: "Cantos das procissões e peregrinações a Fátima.",
  },
  {
    slug: "oracoes-da-igreja",
    name: "Orações da Igreja",
    description: "Orações do dia a dia com acompanhamento simples.",
  },
];

// O acorde entre colchetes fica logo antes da sílaba em que ele entra.
export const songs: Song[] = [
  {
    slug: "noite-feliz",
    title: "Noite Feliz",
    author: "franz-gruber",
    category: "Natal",
    key: "C",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "[C]Noite feliz! Noite feliz!",
          "[G]Ó Senhor, [C]Deus de amor,",
          "[F]Pobrezinho nas[C]ceu em Belém.",
          "[F]Eis na lapa Je[C]sus, nosso bem!",
          "[G7]Dorme em paz, ó Je[C]sus!",
          "[C]Dorme em [G7]paz, ó Je[C]sus!",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[C]Noite feliz! Noite feliz!",
          "[G]Ó Jesus, [C]Deus da luz,",
          "[F]Quão afável é [C]teu coração",
          "[F]Que quiseste nas[C]cer nosso irmão",
          "[G7]E a nós todos sal[C]var!",
          "[C]E a nós [G7]todos sal[C]var!",
        ],
      },
      {
        label: "Estrofe 3",
        lines: [
          "[C]Noite feliz! Noite feliz!",
          "[G]Eis que no ar [C]vêm cantar",
          "[F]Aos pastores os [C]anjos dos céus,",
          "[F]Anunciando a che[C]gada de Deus,",
          "[G7]De Jesus Salva[C]dor!",
          "[C]De Je[G7]sus Salva[C]dor!",
        ],
      },
    ],
  },
  {
    slug: "a-treze-de-maio",
    title: "A Treze de Maio",
    author: "tradicao-de-fatima",
    category: "Maria",
    key: "G",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "A [G]treze de maio",
          "Na [D7]Cova da I[G]ria,",
          "No [G]céu aparece",
          "A [D7]Virgem Ma[G]ria.",
        ],
      },
      {
        label: "Refrão",
        lines: [
          "[C]Ave, [G]Ave, [D7]Ave Ma[G]ria!",
          "[C]Ave, [G]Ave, [D7]Ave Ma[G]ria!",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "A [G]Virgem Maria,",
          "Cer[D7]cada de [G]luz,",
          "Nossa [G]Mãe bendita",
          "E [D7]Mãe de Je[G]sus.",
        ],
      },
      {
        label: "Estrofe 3",
        lines: [
          "Foi [G]aos pastorinhos",
          "Que a [D7]Virgem fa[G]lou.",
          "Desde en[G]tão nas almas",
          "Nova [D7]luz bri[G]lhou.",
        ],
      },
      {
        label: "Estrofe 4",
        lines: [
          "Com [G]doces palavras",
          "Man[D7]dou-nos re[G]zar",
          "A [G]Virgem Maria",
          "Para [D7]nos sal[G]var.",
        ],
      },
    ],
  },
  {
    slug: "pai-nosso",
    title: "Pai Nosso",
    author: "oracoes-da-igreja",
    category: "Orações",
    key: "G",
    sections: [
      {
        label: "Oração",
        lines: [
          "Pai [G]nosso, que es[D]tais nos céus,",
          "santifi[Em]cado seja o [C]vosso nome;",
          "venha a [G]nós o vosso [D]Reino,",
          "seja [Em]feita a vossa von[C]tade",
          "assim na [G]terra como no [D]céu.",
        ],
      },
      {
        label: "Continuação",
        lines: [
          "O pão [G]nosso de cada dia nos [D]dai hoje;",
          "perdoai-[Em]nos as nossas o[C]fensas,",
          "assim como nós perdo[G]amos a quem nos tem ofen[D]dido;",
          "e não nos dei[Em]xeis cair em tenta[C]ção,",
          "mas li[G]vrai-nos do [D]mal. A[G]mém.",
        ],
      },
    ],
  },
  {
    slug: "ave-maria",
    title: "Ave Maria",
    author: "oracoes-da-igreja",
    category: "Orações",
    key: "C",
    sections: [
      {
        label: "Oração",
        lines: [
          "Ave Ma[C]ria, cheia de [G]graça,",
          "o Se[Am]nhor é con[F]vosco;",
          "bendita sois [C]vós entre as mu[G]lheres,",
          "e bendito é o [Am]fruto do vosso [F]ventre, Je[C]sus.",
        ],
      },
      {
        label: "Resposta",
        lines: [
          "Santa Ma[C]ria, Mãe de [G]Deus,",
          "rogai por [Am]nós, peca[F]dores,",
          "agora e na [C]hora da nossa [G]morte. A[C]mém.",
        ],
      },
    ],
  },
  {
    slug: "santo-anjo-do-senhor",
    title: "Santo Anjo do Senhor",
    author: "oracoes-da-igreja",
    category: "Orações",
    key: "D",
    sections: [
      {
        label: "Oração",
        lines: [
          "Santo [D]Anjo do Senhor,",
          "meu zeloso [G]guarda[D]dor,",
          "se a [D]ti me confiou",
          "a pie[G]dade di[A]vina,",
          "sempre me [D]rege, me guarda,",
          "me go[G]verna, me i[A]lumina. A[D]mém.",
        ],
      },
    ],
  },
];

export const findSong = (slug?: string) =>
  songs.find((song) => song.slug === slug);

export const findAuthor = (slug?: string) =>
  authors.find((author) => author.slug === slug);

export const authorName = (item: { author: string }) =>
  findAuthor(item.author)?.name ?? "";
