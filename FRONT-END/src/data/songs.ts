export type Category =
  | "Santa Missa"
  | "Natal"
  | "Quaresma"
  | "Páscoa"
  | "Maria"
  | "Adoração"
  | "Espírito Santo"
  | "Orações";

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

export const categories: Category[] = [
  "Santa Missa",
  "Natal",
  "Quaresma",
  "Páscoa",
  "Maria",
  "Adoração",
  "Espírito Santo",
  "Orações",
];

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
    slug: "sao-tomas-de-aquino",
    name: "São Tomás de Aquino",
    description: "Hinos escritos para a festa de Corpus Christi.",
  },
  {
    slug: "canto-gregoriano",
    name: "Canto gregoriano",
    description: "Antífonas, hinos e partes da missa em latim.",
  },
  {
    slug: "natal-tradicional",
    name: "Natal tradicional",
    description: "Hinos em latim para o Advento e o Natal.",
  },
  {
    slug: "oracoes-da-igreja",
    name: "Orações da Igreja",
    description: "Orações do dia a dia com acompanhamento simples.",
  },
];

export const massMoments = [
  { label: "Entrada", slugs: ["veni-creator-spiritus", "adeste-fideles"] },
  { label: "Ato penitencial", slugs: ["kyrie-eleison"] },
  { label: "Glória", slugs: ["gloria-in-excelsis-deo"] },
  { label: "Ofertório", slugs: ["ubi-caritas"] },
  { label: "Santo", slugs: ["sanctus"] },
  { label: "Pai Nosso", slugs: ["pai-nosso"] },
  { label: "Cordeiro de Deus", slugs: ["agnus-dei"] },
  { label: "Comunhão", slugs: ["panis-angelicus", "ave-verum-corpus"] },
  {
    label: "Final",
    slugs: ["salve-regina", "regina-caeli", "a-treze-de-maio"],
  },
];

export const featuredSlugs = ["noite-feliz", "a-treze-de-maio", "tantum-ergo"];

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
    slug: "tantum-ergo",
    title: "Tantum Ergo",
    author: "sao-tomas-de-aquino",
    category: "Adoração",
    key: "D",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "[D]Tantum ergo [G]Sacra[D]mentum",
          "[Bm]Vene[A]remur [D]cernui,",
          "[D]Et antiquum [G]docu[D]mentum",
          "[Bm]Novo [A]cedat [D]ritui;",
          "[G]Praestet fides [D]supplementum",
          "[Em]Sensu[A7]um de[D]fectui.",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[D]Genitori, [G]Geni[D]toque",
          "[Bm]Laus et [A]iubi[D]latio,",
          "[D]Salus, honor, [G]virtus [D]quoque",
          "[Bm]Sit et [A]bene[D]dictio;",
          "[G]Procedenti ab [D]utroque",
          "[Em]Compar [A7]sit lau[D]datio.",
          "[G]A[D]men.",
        ],
      },
    ],
  },
  {
    slug: "adeste-fideles",
    title: "Adeste Fideles",
    author: "natal-tradicional",
    category: "Natal",
    key: "G",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "A[G]deste, fi[D]deles, [G]laeti [C]trium[G]phan[D]tes,",
          "Ve[Em]nite, ve[A7]nite in [D]Beth[A7]le[D]hem.",
          "[G]Natum vi[D]dete [Em]Regem [D]angelorum.",
        ],
      },
      {
        label: "Refrão",
        lines: [
          "Ve[G]nite, adoremus,",
          "Ve[G]nite, ado[D]remus,",
          "Ve[C]nite, ado[A7]re[D]mus",
          "[G]Do[D7]mi[G]num.",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[G]Deum de [D]Deo, [G]lumen [C]de [G]lumi[D]ne,",
          "[Em]Gestant pu[A7]ellae [D]vis[A7]ce[D]ra.",
          "[G]Deum [D]verum, [Em]genitum [D]non factum.",
        ],
      },
    ],
  },
  {
    slug: "salve-regina",
    title: "Salve Regina",
    author: "canto-gregoriano",
    category: "Maria",
    key: "C",
    sections: [
      {
        label: "Antífona",
        lines: [
          "[C]Salve, Re[F]gina, [C]Mater miseri[G]cordiae,",
          "[Am]Vita, dul[Em]cedo et [F]spes nostra, [G]sal[C]ve.",
          "Ad te cla[F]mamus, [C]exsules filii [G]Hevae.",
          "Ad te suspi[Am]ramus, ge[Em]mentes et flentes",
          "In [F]hac lacri[G]marum [C]valle.",
          "[F]Eia ergo, advo[C]cata nostra,",
          "Illos [Dm]tuos miseri[Am]cordes oculos",
          "Ad [G]nos converte.",
          "Et [C]Iesum, bene[F]dictum fructum [C]ventris tui,",
          "[Am]Nobis post hoc ex[F]silium os[G]tende.",
          "O [C]clemens, o [F]pia,",
          "O [Dm]dulcis [G]Virgo Ma[C]ria.",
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
    slug: "veni-creator-spiritus",
    title: "Veni Creator Spiritus",
    author: "canto-gregoriano",
    category: "Espírito Santo",
    key: "G",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "[G]Veni, Cre[C]ator [G]Spiritus,",
          "[G]Mentes tu[Am]orum [D]visita,",
          "[G]Imple su[C]perna [Am]gra[D]tia",
          "[C]Quae tu cre[D]asti [G]pectora.",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[G]Qui dice[C]ris Pa[G]raclitus,",
          "[G]Altissi[Am]mi donum [D]Dei,",
          "[G]Fons vivus, [C]ignis, [Am]cari[D]tas",
          "[C]Et spiri[D]talis [G]unctio.",
        ],
      },
    ],
  },
  {
    slug: "panis-angelicus",
    title: "Panis Angelicus",
    author: "sao-tomas-de-aquino",
    category: "Adoração",
    key: "A",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "[A]Panis an[E7]geli[A]cus",
          "Fit [D]panis [A]homi[E]num;",
          "[A]Dat panis [E7]caeli[A]cus",
          "Fi[D]guris [E7]termi[A]num.",
          "O [F#m]res mi[Bm]rabilis!",
          "Man[E7]ducat [A]Dominum",
          "[D]Pauper, [A]servus et [E7]humi[A]lis.",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[A]Te, trina [E7]Dei[A]tas",
          "U[D]naque, [A]posci[E]mus:",
          "[A]Sic nos tu [E7]visi[A]ta,",
          "Si[D]cut te [E7]coli[A]mus;",
          "Per [F#m]tuas [Bm]semitas",
          "Duc [E7]nos quo [A]tendimus,",
          "Ad [D]lucem [A]quam in[E7]habi[A]tas.",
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
    slug: "veni-veni-emmanuel",
    title: "Veni, Veni, Emmanuel",
    author: "natal-tradicional",
    category: "Natal",
    key: "Em",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "[Em]Veni, [G]veni, Em[D]manu[G]el,",
          "Cap[Am]tivum [Em]solve [Bm]Isra[Em]el,",
          "Qui [Am]gemit in ex[D]silio,",
          "Pri[Em]vatus [Am]Dei [Bm]Fili[Em]o.",
        ],
      },
      {
        label: "Refrão",
        lines: [
          "[G]Gaude! [D]Gaude! Em[Em]manuel",
          "Nas[Am]cetur [Em]pro te, [D]Isra[Em]el.",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[Em]Veni, o [G]Iesse [D]Virgu[G]la,",
          "Ex [Am]hostis [Em]tuos [Bm]ungu[Em]la,",
          "De [Am]specu tuos [D]tartari",
          "E[Em]duc et [Am]antro [Bm]bara[Em]thri.",
        ],
      },
    ],
  },
  {
    slug: "regina-caeli",
    title: "Regina Caeli",
    author: "canto-gregoriano",
    category: "Maria",
    key: "F",
    sections: [
      {
        label: "Antífona",
        lines: [
          "Re[F]gina caeli, lae[Bb]tare, alle[C]lu[F]ia!",
          "Quia quem meru[Dm]isti por[Bb]tare, alle[C]lu[F]ia!",
          "Resur[Bb]rexit, sicut [F]dixit, alle[C]luia!",
          "Ora pro [Dm]nobis [Bb]Deum, alle[C]lu[F]ia!",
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
  {
    slug: "kyrie-eleison",
    title: "Kyrie Eleison",
    author: "canto-gregoriano",
    category: "Santa Missa",
    key: "Am",
    sections: [
      {
        label: "Ato penitencial",
        lines: [
          "[Am]Kyrie, e[G]leison. [F]Kyrie, e[E]leison.",
          "[F]Christe, e[C]leison. [Dm]Christe, e[E]leison.",
          "[Am]Kyrie, e[G]leison. [F]Kyrie, [E]elei[Am]son.",
        ],
      },
    ],
  },
  {
    slug: "gloria-in-excelsis-deo",
    title: "Gloria in Excelsis Deo",
    author: "canto-gregoriano",
    category: "Santa Missa",
    key: "D",
    sections: [
      {
        label: "Início",
        lines: [
          "[D]Gloria in ex[A]celsis [D]Deo",
          "et in [G]terra pax ho[D]minibus",
          "[Em]bonae [A]volun[D]tatis.",
          "Lau[D]damus te, bene[G]dicimus te,",
          "ado[D]ramus te, glorifi[A]camus te,",
          "[Bm]gratias agimus [G]tibi",
          "propter [Em]magnam gloriam [A]tuam,",
          "[D]Domine Deus, Rex cae[G]lestis,",
          "Deus [A]Pater om[D]nipotens.",
        ],
      },
      {
        label: "Meio",
        lines: [
          "[Bm]Domine Fili uni[F#m]genite, [G]Iesu [D]Christe,",
          "[Bm]Domine Deus, Agnus [F#m]Dei, [G]Filius [A]Patris,",
          "qui [Bm]tollis peccata [G]mundi, mise[D]rere [A]nobis;",
          "qui [Bm]tollis peccata [G]mundi,",
          "[D]suscipe deprecationem [A]nostram.",
          "Qui [Bm]sedes ad dexteram [G]Patris, mise[D]rere [A]nobis.",
        ],
      },
      {
        label: "Final",
        lines: [
          "[D]Quoniam tu solus [G]Sanctus, tu [D]solus [A]Dominus,",
          "tu [Bm]solus Al[G]tissimus, [D]Iesu [A]Christe,",
          "cum [D]Sancto [G]Spiritu:",
          "in [D]gloria Dei [A]Patris. [G]A[D]men.",
        ],
      },
    ],
  },
  {
    slug: "ubi-caritas",
    title: "Ubi Caritas",
    author: "canto-gregoriano",
    category: "Santa Missa",
    key: "G",
    sections: [
      {
        label: "Antífona",
        lines: ["[G]Ubi [D]caritas et [Em]amor, [C]Deus [D]ibi [G]est."],
      },
      {
        label: "Estrofe",
        lines: [
          "[G]Congregavit [C]nos in [G]unum",
          "[Am]Christi [D]amor.",
          "[Em]Exsultemus et in [C]ipso iucun[D]demur.",
          "[G]Timeamus et a[C]memus Deum [D]vivum.",
          "[Em]Et ex corde dili[C]gamus [D]nos sin[G]cero.",
        ],
      },
    ],
  },
  {
    slug: "sanctus",
    title: "Sanctus",
    author: "canto-gregoriano",
    category: "Santa Missa",
    key: "G",
    sections: [
      {
        label: "Santo",
        lines: [
          "[G]Sanctus, [C]Sanctus, [G]Sanctus",
          "[Em]Dominus Deus [D]Sabaoth.",
          "[C]Pleni sunt caeli et [G]terra [Am]gloria [D]tua.",
          "Ho[G]sanna [C]in ex[D]cel[G]sis.",
        ],
      },
      {
        label: "Bendito",
        lines: [
          "Bene[Em]dictus qui venit in [C]nomine [D]Domini.",
          "Ho[G]sanna [C]in ex[D]cel[G]sis.",
        ],
      },
    ],
  },
  {
    slug: "agnus-dei",
    title: "Agnus Dei",
    author: "canto-gregoriano",
    category: "Santa Missa",
    key: "F",
    sections: [
      {
        label: "Cordeiro",
        lines: [
          "[F]Agnus Dei, qui [Bb]tollis peccata [F]mundi,",
          "mise[C]rere [F]nobis.",
          "[Dm]Agnus Dei, qui [Bb]tollis peccata [F]mundi,",
          "mise[Gm]rere [C]nobis.",
          "[F]Agnus Dei, qui [Bb]tollis peccata [F]mundi,",
          "dona [C]nobis [F]pacem.",
        ],
      },
    ],
  },
  {
    slug: "ave-verum-corpus",
    title: "Ave Verum Corpus",
    author: "canto-gregoriano",
    category: "Adoração",
    key: "D",
    sections: [
      {
        label: "Hino",
        lines: [
          "[D]Ave verum [G]Corpus [D]natum",
          "de Ma[Em]ria [A]Virgi[D]ne,",
          "[Bm]vere passum, [Em]immolatum",
          "in [A]cruce pro [D]homine,",
          "cuius [G]latus perfo[D]ratum",
          "[Em]fluxit aqua et [A]sanguine,",
          "[D]esto nobis [G]praegus[D]tatum",
          "[Em]mortis [A]in e[D]xamine.",
          "O [G]Iesu dulcis, o [D]Iesu pie,",
          "o [Em]Iesu [A]Fili Ma[D]riae.",
        ],
      },
    ],
  },
  {
    slug: "attende-domine",
    title: "Attende Domine",
    author: "canto-gregoriano",
    category: "Quaresma",
    key: "Am",
    sections: [
      {
        label: "Refrão",
        lines: [
          "At[Am]tende, [G]Domi[Am]ne, et [F]mise[G]re[Am]re,",
          "quia pec[Dm]cavi[E]mus ti[Am]bi.",
        ],
      },
      {
        label: "Estrofe 1",
        lines: [
          "Ad [Am]te, Rex [G]summe, [F]omnium Re[C]demptor,",
          "[Dm]oculos [Am]nostros suble[G]vamus [Am]flentes:",
          "ex[F]audi, [C]Christe, suppli[Dm]cantum [E]preces.",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[Am]Dextera [G]Patris, [F]lapis angu[C]laris,",
          "[Dm]via sa[Am]lutis, ianua [G]caeles[Am]tis,",
          "[F]ablue [C]nostri maculas [Dm]de[E]licti.",
        ],
      },
    ],
  },
  {
    slug: "stabat-mater",
    title: "Stabat Mater",
    author: "canto-gregoriano",
    category: "Quaresma",
    key: "Dm",
    sections: [
      {
        label: "Estrofe 1",
        lines: [
          "[Dm]Stabat Mater [A]dolo[Dm]rosa",
          "[F]iuxta crucem [C]lacri[F]mosa,",
          "[Gm]dum pen[Dm]debat [A]Fili[Dm]us.",
        ],
      },
      {
        label: "Estrofe 2",
        lines: [
          "[Dm]Cuius animam [A]ge[Dm]mentem,",
          "[F]contristatam et [C]do[F]lentem,",
          "[Gm]pertran[Dm]sivit [A]gladi[Dm]us.",
        ],
      },
      {
        label: "Estrofe 3",
        lines: [
          "[Dm]O quam tristis et [A]af[Dm]flicta",
          "[F]fuit illa [C]bene[F]dicta",
          "[Gm]Mater [Dm]Uni[A]geni[Dm]ti.",
        ],
      },
    ],
  },
  {
    slug: "victimae-paschali-laudes",
    title: "Victimae Paschali Laudes",
    author: "canto-gregoriano",
    category: "Páscoa",
    key: "Dm",
    sections: [
      {
        label: "Início",
        lines: [
          "[Dm]Victimae pas[C]chali [Dm]laudes",
          "[F]immolent [C]Christi[Dm]ani.",
          "[F]Agnus redemit [C]oves:",
          "[Dm]Christus innocens [Am]Patri",
          "reconcili[Gm]avit [Am]pecca[Dm]tores.",
        ],
      },
      {
        label: "Meio",
        lines: [
          "[F]Mors et vita du[C]ello",
          "[Dm]conflixere mi[Am]rando:",
          "[F]dux vitae [C]mortuus",
          "[Gm]regnat [Am]vi[Dm]vus.",
        ],
      },
      {
        label: "Final",
        lines: [
          "[F]Scimus Christum surre[C]xisse",
          "a [Dm]mortuis [Am]vere:",
          "tu [F]nobis, victor [C]Rex, mise[Dm]rere.",
          "[Gm]A[Am]men. Alle[C]lu[Dm]ia.",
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
