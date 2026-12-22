// Músicas com direitos autorais: o projeto guarda só título, álbum e link oficial.
// A cifra é colada por quem usa o site e fica no navegador dessa pessoa.
export type Recording = {
  slug: string;
  title: string;
  album: string;
  author: string;
  url: string;
};

const apple = "https://music.apple.com/br/album";

export const recordings: Recording[] = [
  {
    slug: "eu-seguirei-frei-gilson",
    title: "Eu Seguirei",
    album: "Salvos pela Cruz (Ao Vivo)",
    author: "frei-gilson",
    url: `${apple}/1840481643?i=1840481644`,
  },
  {
    slug: "acalma-minha-tempestade-frei-gilson",
    title: "Acalma Minha Tempestade",
    album: "Eu Vou Crer Em Ti (Ao Vivo)",
    author: "frei-gilson",
    url: `${apple}/1840496522?i=1840496530`,
  },
  {
    slug: "colo-de-mae-frei-gilson",
    title: "Colo de Mãe",
    album: "Redenção",
    author: "frei-gilson",
    url: `${apple}/1841004618?i=1841004619`,
  },
  {
    slug: "eu-te-levantarei-frei-gilson",
    title: "Eu Te Levantarei",
    album: "Redenção",
    author: "frei-gilson",
    url: `${apple}/1841004618?i=1841004621`,
  },
  {
    slug: "tu-es-o-centro-frei-gilson",
    title: "Tu És o Centro",
    album: "Acoustic Som do Monte (Ao Vivo)",
    author: "frei-gilson",
    url: `${apple}/1840474132?i=1840474263`,
  },
  {
    slug: "pescador-de-homens-frei-gilson",
    title: "Pescador de Homens",
    album: "Santo Sacrifício",
    author: "frei-gilson",
    url: `${apple}/1843007538?i=1843007548`,
  },
  {
    slug: "queima-de-novo-colo-de-deus",
    title: "Queima de Novo",
    album: "Fogo Santo",
    author: "colo-de-deus",
    url: `${apple}/1058264804?i=1058264867`,
  },
  {
    slug: "jesus-meu-esposo-colo-de-deus",
    title: "Jesus Meu Esposo",
    album: "Esdras (Ao Vivo)",
    author: "colo-de-deus",
    url: `${apple}/1314330520?i=1314330742`,
  },
  {
    slug: "eis-me-aqui-colo-de-deus",
    title: "Eis-Me Aqui",
    album: "Resiliência (Ao Vivo)",
    author: "colo-de-deus",
    url: `${apple}/1655724099?i=1655724348`,
  },
  {
    slug: "colo-de-mae-colo-de-deus",
    title: "Colo de Mãe",
    album: "Casa de Maria (Ao Vivo)",
    author: "colo-de-deus",
    url: `${apple}/1127535344?i=1127535358`,
  },
  {
    slug: "yeshua-colo-de-deus",
    title: "Yeshua",
    album: "O Cordeiro, o Leão e o Trono, Parte 1 (Ao Vivo)",
    author: "colo-de-deus",
    url: `${apple}/1174009335?i=1174009408`,
  },
  {
    slug: "acaso-nao-sabeis-colo-de-deus",
    title: "Acaso Não Sabeis",
    album: "Ser Mais do Que Ter (Ao Vivo)",
    author: "colo-de-deus",
    url: `${apple}/967566431?i=967566443`,
  },
  {
    slug: "99-ovelhas-fraternidade-sao-joao-paulo-ii",
    title: "99 Ovelhas",
    album: "99 Ovelhas (Ao Vivo)",
    author: "fraternidade-sao-joao-paulo-ii",
    url: `${apple}/1884983666?i=1884983667`,
  },
  {
    slug: "terra-seca-fraternidade-sao-joao-paulo-ii",
    title: "Terra Seca",
    album: "Terra Seca (Especial 12 Anos)",
    author: "fraternidade-sao-joao-paulo-ii",
    url: `${apple}/1737829769?i=1737829771`,
  },
  {
    slug: "pra-sempre-teu-serei-fraternidade-sao-joao-paulo-ii",
    title: "Pra Sempre Teu Serei",
    album: "Terra Seca (Especial 12 Anos)",
    author: "fraternidade-sao-joao-paulo-ii",
    url: `${apple}/1737829769?i=1737829770`,
  },
  {
    slug: "grao-de-trigo-fraternidade-sao-joao-paulo-ii",
    title: "Grão de Trigo",
    album: "Terra Seca (Especial 12 Anos)",
    author: "fraternidade-sao-joao-paulo-ii",
    url: `${apple}/1737829769?i=1737829773`,
  },
  {
    slug: "jardim-fraternidade-sao-joao-paulo-ii",
    title: "Jardim",
    album: "Jardim (feat. Ir. Samuel Maria)",
    author: "fraternidade-sao-joao-paulo-ii",
    url: `${apple}/1566625362?i=1566625363`,
  },
  {
    slug: "canto-de-louvor-fraternidade-sao-joao-paulo-ii",
    title: "Canto de Louvor",
    album: "Terra Seca (Ao Vivo)",
    author: "fraternidade-sao-joao-paulo-ii",
    url: `${apple}/1563076007?i=1563076008`,
  },
];

export const findRecording = (slug?: string) =>
  recordings.find((recording) => recording.slug === slug);
