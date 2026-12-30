import type { Season } from "../utils/liturgy";

// Escolhas feitas à mão para as sugestões das missas. As da internet ficam em dailySongs.json.

// A mesma música com dois endereços: vale o que já tem a cifra publicada.
// Só entram pares em que a letra foi comparada, porque há músicas diferentes com o mesmo nome.
export const sameSong: Record<string, string> = {
  "deixa-a-luz-do-ceu-entrar": "livro-196-deixa-a-luz-do-ceu-entrar",
  "deus-e-bom-e-fiel": "livro-302-deus-e-bom-e-fiel",
  "estas-entre-nos": "estas-entre-nos-eliana-ribeiro",
  "eu-celebrarei": "livro-131-eu-celebrarei",
  "eu-e-minha-casa-serviremos-ao-senhor":
    "livro-217-eu-e-minha-casa-serviremos-ao-senhor",
  "fonte-viver": "fonte-do-viver-ministerio-amor-e-adoracao",
  "gloria-a-deus-nas-alturas-shalom": "gloria-shalom",
  "gloria-amados-por-deus": "amados-por-deus-gloria-shalom-shalom",
  "glorias-ao-rei-jesus": "livro-438-glorias-ao-rei-jesus",
  "hoje-e-tempo-de-louvar": "livro-009-hoje-e-tempo-de-louvar-a-deus",
  "igreja-reunida": "igreja-reunida-ministerio-amor-e-adoracao",
  "ja-e-tempo-de-amar": "livro-010-ja-e-tempo-de-amar",
  "licao-de-amor": "licao-de-amor-pe-fabio-de-melo",
  "no-meu-coracao-hoje-e-natal": "no-meu-coracao-hoje-e-natal-eliana-ribeiro",
  "o-senhor-e-rei": "livro-164-o-senhor-e-rei",
  "oracao-pela-familia": "livro-167-oracao-pela-familia",
  "ouro-incenso-e-mirra": "ouro-incenso-mirra-padre-zezinho",
  "pao-da-vida": "livro-172-pao-da-vida",
  "renova-me": "livro-181-renova-me",
  "reunidos-aqui": "livro-184-reunidos-aqui",
  "sabes-senhor": "livro-191-sabes-senhor",
  "segura-na-mao-de-deus": "livro-146-segura-na-mao-de-deus",
  "sobe-a-jerusalem": "sobe-a-jerusalem-eliana-ribeiro",
  "te-amarei": "livro-194-te-amarei",
  "tomado-pela-mao": "livro-195-tomado-pela-mao",
  "um-coracao-para-amar": "livro-147-um-coracao-para-amar",
  "um-novo-caminho": "livro-199-um-novo-caminho",
  "um-so-corpo": "um-so-corpo-shalom",
  "vamos-celebrar": "vamos-celebrar-ministerio-amor-e-adoracao",
  "vamos-celebrar-com-jubilo": "livro-204-vamos-celebrar-com-jubilo",
  "vem-vem-louvar": "livro-149-vem-vem-louvar",
  "vou-cantar-teu-amor": "vou-cantar-teu-amor-pe-fabio-de-melo",
};

const adoracao = "Ministério Amor e Adoração";
const shalom = "Comunidade Católica Shalom";
const fabio = "Pe. Fábio de Melo";

// Músicas com cifra publicada que não estão nas outras listas do site.
export const publishedSongs: Record<string, [title: string, artist: string]> = {
  "a-barca-padre-zezinho": ["A barca", "Padre Zezinho"],
  "amados-por-deus-gloria-shalom-shalom": ["Glória (Amados por Deus)", shalom],
  "ao-partir-do-pao-pe-fabio-de-melo": ["Ao partir do pão", fabio],
  "confesso-a-deus-part-vinni-mattos-e-suellen-felix-colo-de-deus": [
    "Confesso a Deus",
    "Colo de Deus",
  ],
  "cordeiro-de-deus-capella": ["Cordeiro de Deus", "Capella"],
  "cordeiro-de-deus-ministerio-amor-e-adoracao": ["Cordeiro de Deus", adoracao],
  "cordeiro-de-deus-padre-marcelo-rossi": [
    "Cordeiro de Deus",
    "Padre Marcelo Rossi",
  ],
  "e-natal-shalom": ["É Natal", shalom],
  "estas-entre-nos-eliana-ribeiro": ["Estás entre nós", "Eliana Ribeiro"],
  "fonte-do-viver-ministerio-amor-e-adoracao": ["Fonte do viver", adoracao],
  "gloria-a-deus-nas-alturas-frei-gilson": [
    "Glória a Deus nas alturas",
    "Frei Gilson",
  ],
  "gloria-a-deus-nas-alturas-ministerio-amor-e-adoracao": [
    "Glória a Deus nas alturas",
    adoracao,
  ],
  "gloria-shalom": ["Glória a Deus nas alturas", shalom],
  "igreja-reunida-ministerio-amor-e-adoracao": ["Igreja reunida", adoracao],
  "licao-de-amor-pe-fabio-de-melo": ["Lição de amor", fabio],
  "livro-172-pao-da-vida": ["Pão da vida", ""],
  "minha-vida-tem-sentido-padre-zezinho": [
    "Minha vida tem sentido",
    "Padre Zezinho",
  ],
  "nasceu-para-nos-salmo-95-shalom": ["Nasceu para nós", shalom],
  "no-meu-coracao-hoje-e-natal-eliana-ribeiro": [
    "No meu coração hoje é Natal",
    "Eliana Ribeiro",
  ],
  "oferta-de-louvor-ministerio-amor-e-adoracao": ["Oferta de louvor", adoracao],
  "oracao-de-sao-francisco-padre-marcelo-rossi": [
    "Oração de São Francisco",
    "Padre Marcelo Rossi",
  ],
  "ouro-incenso-mirra-padre-zezinho": [
    "Ouro, incenso e mirra",
    "Padre Zezinho",
  ],
  "santo-2-ministerio-amor-e-adoracao": ["Santo 2", adoracao],
  "santo-capella": ["Santo", "Capella"],
  "santo-santo-santo-senhor-deus-do-universo-ministerio-amor-e-adoracao": [
    "Santo, santo, santo, Senhor Deus do universo",
    adoracao,
  ],
  "senhor-tende-piedade-ministerio-amor-e-adoracao": [
    "Ó Senhor, tende piedade",
    adoracao,
  ],
  "sobe-a-jerusalem-eliana-ribeiro": ["Sobe a Jerusalém", "Eliana Ribeiro"],
  "tende-piedade-ministerio-amor-e-adoracao": ["Tende piedade", adoracao],
  "um-so-corpo-shalom": ["Um só corpo", shalom],
  "vamos-celebrar-ministerio-amor-e-adoracao": ["Vamos celebrar", adoracao],
  "vem-senhor-jesus-capella": ["Vem, Senhor Jesus", "Capella"],
  "verbum-panis-ministerio-amor-e-adoracao": ["Verbum panis", adoracao],
  "vou-cantar-teu-amor-pe-fabio-de-melo": ["Vou cantar teu amor", fabio],
};

// Cantos conhecidos nas paróquias, que passam na frente dos outros do mesmo dia.
export const wellKnown = new Set([
  "a-alegria-esta-coracao",
  "a-edificar-a-igreja",
  "a-mesa-santa-que-preparamos",
  "agora-e-tempo-de-ser-igreja",
  "agora-o-tempo-se-cumpriu",
  "alegres-vamos-a-casa-do-pai",
  "bem-aventurados",
  "bendito-és-tu-o-deus-criador",
  "bendito-seja-deus-pai",
  "cantai-ao-senhor-um-cantico-novo-padre-jonas",
  "criai-em-nos-um-coracao-que-seja-puro",
  "cristaos-vinde",
  "da-cepa-brotou-rama",
  "daqui-do-meu-lugar",
  "de-maos-estendidas",
  "eis-aqui-senhor",
  "eis-o-tempo-de-conversao",
  "eis-que-sou-o-pao-da-vida-agnus-dei",
  "faz-chover",
  "gloria-a-deus-nos-altos-ceus-paz-na-terra",
  "gloria-gloria-gloria-a-deus-nos-ceus",
  "lembra-senhor-o-teu-amor",
  "momento-novo",
  "muitos-graos-de-trigo",
  "noite-feliz",
  "o-senhor-fez-em-mim-maravilhas",
  "o-senhor-necessitou-de-bracos",
  "o-vosso-coracao-de-pedra-paulus",
  "os-dons-que-trago-aqui",
  "povo-de-deus-foi-assim",
  "quando-o-dia-da-paz-renascer",
  "salve-rainha-gen-verde",
  "senhor-eis-aqui-o-teu-povo",
  "sinos-de-belem",
  "toda-a-terra-te-adore-2-domingo",
  "vejam-eu-andei-pelas-vilas",
  "vem-o-meu-povo-partilhar-da-minha-mesa",
  "vinde-cristaos-vinde-porfia",
  "vocacao-procuro-abrigo-nos-coracoes",
  "volta-meu-povo-ao-teu-senhor",
]);

// Da Epifania ao Batismo do Senhor, os cantos do nascimento já não combinam.
export type Period = Season | "Epifania";
export type Extra = { moment: string; periods: Period[]; slugs: string[] };

const always: Period[] = [
  "Advento",
  "Natal",
  "Epifania",
  "Tempo Comum",
  "Quaresma",
  "Páscoa",
];

// Completam o momento quando o dia tem menos de cinco sugestões.
// Sem Tríduo Pascal: as celebrações dele têm cantos próprios.
export const extras: Extra[] = [
  {
    moment: "Entrada",
    periods: ["Advento"],
    slugs: [
      "vem-senhor-jesus-capella",
      "ouve-se-a-terra-um-grito",
      "quando-vira-senhor-louvores-ao-santissimo",
      "das-alturas-orvalhem-os-ceus",
      "o-senhor-vai-falar-nos-de-paz",
    ],
  },
  {
    moment: "Entrada",
    periods: ["Natal"],
    slugs: [
      "no-meu-coracao-hoje-e-natal-eliana-ribeiro",
      "nasceu-para-nos-salmo-95-shalom",
      "cristaos-vinde",
      "vinde-cristaos-vinde-porfia",
      "nasceu-nos-hoje",
    ],
  },
  {
    moment: "Entrada",
    periods: ["Epifania", "Tempo Comum", "Páscoa"],
    slugs: [
      "igreja-reunida-ministerio-amor-e-adoracao",
      "vamos-celebrar-ministerio-amor-e-adoracao",
      "alegres-vamos-a-casa-do-pai",
      "senhor-eis-aqui-o-teu-povo",
      "cantai-ao-senhor-um-cantico-novo-padre-jonas",
    ],
  },
  {
    moment: "Entrada",
    periods: ["Quaresma"],
    slugs: [
      "volta-meu-povo-ao-teu-senhor",
      "eis-o-tempo-de-conversao",
      "lembra-senhor-o-teu-amor",
      "e-agora-o-tempo-favoravel",
      "canto-da-conversao",
    ],
  },
  {
    moment: "Ato penitencial",
    periods: always,
    slugs: [
      "livro-076-senhor-que-vieste-salvar",
      "muito-perdoais",
      "confesso-a-deus-part-vinni-mattos-e-suellen-felix-colo-de-deus",
      "tende-piedade-ministerio-amor-e-adoracao",
      "senhor-tende-piedade-ministerio-amor-e-adoracao",
    ],
  },
  {
    moment: "Glória",
    periods: always,
    slugs: [
      "paz-na-terra",
      "gloria-a-deus-nas-alturas",
      "gloria-a-deus-nas-alturas-frei-gilson",
      "gloria-a-deus-nas-alturas-ministerio-amor-e-adoracao",
      "amados-por-deus-gloria-shalom-shalom",
    ],
  },
  {
    moment: "Ofertório",
    periods: always,
    slugs: [
      "minha-vida-tem-sentido-padre-zezinho",
      "livro-147-um-coracao-para-amar",
      "oferta-de-louvor-ministerio-amor-e-adoracao",
      "licao-de-amor-pe-fabio-de-melo",
      "pao-e-vinho",
      "a-mesa-santa-que-preparamos",
    ],
  },
  {
    moment: "Santo",
    periods: always,
    slugs: [
      "santo-ministerio-amor-e-adoracao",
      "santo-capella",
      "santo-santo-santo-senhor-deus-do-universo-ministerio-amor-e-adoracao",
      "livro-366-santo",
      "santo-2-ministerio-amor-e-adoracao",
    ],
  },
  {
    moment: "Cordeiro de Deus",
    periods: always,
    slugs: [
      "cordeiro-com-shalom",
      "cordeiro-ministerio-amor-e-adoracao",
      "cordeiro-de-deus-capella",
      "cordeiro-de-deus-padre-marcelo-rossi",
      "cordeiro-de-deus-ministerio-amor-e-adoracao",
    ],
  },
  {
    moment: "Comunhão",
    periods: ["Epifania", "Tempo Comum", "Páscoa"],
    slugs: ["a-barca-padre-zezinho"],
  },
  {
    moment: "Comunhão",
    periods: always,
    slugs: [
      "um-so-corpo-shalom",
      "ao-partir-do-pao-pe-fabio-de-melo",
      "verbum-panis-ministerio-amor-e-adoracao",
      "livro-172-pao-da-vida",
      "vou-cantar-teu-amor-pe-fabio-de-melo",
      "fonte-do-viver-ministerio-amor-e-adoracao",
    ],
  },
  {
    moment: "Final",
    periods: ["Advento"],
    slugs: [
      "toquem-trombetas",
      "da-cepa-brotou-rama",
      "vem-senhor-jesus-o-mundo-precisa-de-ti",
      "luz-do-advento",
      "livro-195-tomado-pela-mao",
    ],
  },
  {
    moment: "Final",
    periods: ["Natal"],
    slugs: [
      "noite-feliz",
      "e-natal-shalom",
      "vinde-cristaos-vinde-porfia",
      "cristaos-vinde",
      "e-natal-de-jesus",
    ],
  },
  {
    moment: "Final",
    periods: ["Epifania", "Tempo Comum", "Páscoa"],
    slugs: [
      "livro-195-tomado-pela-mao",
      "livro-196-deixa-a-luz-do-ceu-entrar",
      "livro-131-eu-celebrarei",
      "livro-217-eu-e-minha-casa-serviremos-ao-senhor",
      "agora-e-tempo-de-ser-igreja",
    ],
  },
  {
    moment: "Final",
    periods: ["Quaresma"],
    slugs: [
      "livro-146-segura-na-mao-de-deus",
      "oracao-de-sao-francisco-padre-marcelo-rossi",
      "livro-195-tomado-pela-mao",
      "salve-rainha-gen-verde",
      "lembra-senhor-o-teu-amor",
    ],
  },
];
