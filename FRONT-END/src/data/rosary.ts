// Divisão dos mistérios pelos dias da semana: carta apostólica
// Rosarium Virginis Mariae, n. 38, de São João Paulo II.
export type Mystery = {
  title: string;
  passage: string;
  meditation: string;
  fruit: string;
};

export type MysterySet = {
  id: string;
  name: string;
  days: string;
  weekdays: number[];
  mysteries: Mystery[];
};

export const mysterySets: MysterySet[] = [
  {
    id: "gozosos",
    name: "Mistérios gozosos",
    days: "Segunda-feira e sábado",
    weekdays: [1, 6],
    mysteries: [
      {
        title: "A anunciação do anjo Gabriel a Maria",
        passage: "Lc 1,26-38",
        meditation:
          "Maria escuta o anjo, acolhe a vontade de Deus e diz sim. Nela, o Filho de Deus se faz homem.",
        fruit: "humildade",
      },
      {
        title: "A visita de Maria a Isabel",
        passage: "Lc 1,39-56",
        meditation:
          "Maria vai depressa servir a prima, e leva Jesus consigo. João Batista salta de alegria no ventre da mãe.",
        fruit: "amor ao próximo",
      },
      {
        title: "O nascimento de Jesus em Belém",
        passage: "Lc 2,1-20",
        meditation:
          "O Salvador nasce pobre, em uma manjedoura. Os pastores são os primeiros a receber a boa notícia.",
        fruit: "espírito de pobreza",
      },
      {
        title: "A apresentação de Jesus no templo",
        passage: "Lc 2,22-38",
        meditation:
          "Maria e José cumprem a lei e oferecem o Menino a Deus. Simeão reconhece nele a luz das nações.",
        fruit: "obediência",
      },
      {
        title: "A perda e o encontro de Jesus no templo",
        passage: "Lc 2,41-52",
        meditation:
          "Depois de três dias de busca aflita, Maria e José encontram Jesus na casa do Pai, entre os doutores.",
        fruit: "buscar Jesus em todas as coisas",
      },
    ],
  },
  {
    id: "dolorosos",
    name: "Mistérios dolorosos",
    days: "Terça-feira e sexta-feira",
    weekdays: [2, 5],
    mysteries: [
      {
        title: "A agonia de Jesus no horto das Oliveiras",
        passage: "Mt 26,36-46",
        meditation:
          "Na angústia, Jesus reza e se entrega à vontade do Pai, enquanto os discípulos dormem.",
        fruit: "arrependimento dos pecados",
      },
      {
        title: "A flagelação de Jesus",
        passage: "Jo 19,1",
        meditation:
          "Inocente, Jesus é preso à coluna e açoitado. Ele sofre em silêncio, por amor a nós.",
        fruit: "domínio de si e pureza",
      },
      {
        title: "A coroação de espinhos",
        passage: "Mt 27,27-31",
        meditation:
          "Os soldados zombam de Jesus e põem nele uma coroa de espinhos. O Rei do universo aceita a humilhação.",
        fruit: "coragem diante do desprezo",
      },
      {
        title: "Jesus carrega a cruz até o Calvário",
        passage: "Lc 23,26-32",
        meditation:
          "Jesus leva a cruz pelas ruas de Jerusalém. Simão de Cirene o ajuda, e as mulheres choram por ele.",
        fruit: "paciência nas dificuldades",
      },
      {
        title: "A crucificação e morte de Jesus",
        passage: "Jo 19,17-30",
        meditation:
          "Da cruz, Jesus nos dá Maria por mãe e entrega a vida para a nossa salvação.",
        fruit: "amor a Deus e perdão",
      },
    ],
  },
  {
    id: "luminosos",
    name: "Mistérios luminosos",
    days: "Quinta-feira",
    weekdays: [4],
    mysteries: [
      {
        title: "O batismo de Jesus no rio Jordão",
        passage: "Mt 3,13-17",
        meditation:
          "O céu se abre, o Espírito desce sobre Jesus, e o Pai o apresenta como seu Filho amado.",
        fruit: "fidelidade ao batismo",
      },
      {
        title: "As bodas de Caná",
        passage: "Jo 2,1-12",
        meditation:
          "Atento ao pedido da mãe, Jesus transforma a água em vinho, e os discípulos creem nele.",
        fruit: "confiança na intercessão de Maria",
      },
      {
        title: "O anúncio do Reino e o convite à conversão",
        passage: "Mc 1,14-15",
        meditation:
          "Jesus anuncia que o Reino de Deus está próximo, perdoa os pecados e chama todos à conversão.",
        fruit: "conversão",
      },
      {
        title: "A transfiguração de Jesus",
        passage: "Lc 9,28-36",
        meditation:
          "No monte, a glória de Jesus brilha diante de três apóstolos. O Pai pede que o escutem.",
        fruit: "desejo de santidade",
      },
      {
        title: "A instituição da Eucaristia",
        passage: "Lc 22,14-20",
        meditation:
          "Na última ceia, Jesus se dá como alimento no pão e no vinho e pede que façamos isto em sua memória.",
        fruit: "amor à Eucaristia",
      },
    ],
  },
  {
    id: "gloriosos",
    name: "Mistérios gloriosos",
    days: "Quarta-feira e domingo",
    weekdays: [3, 0],
    mysteries: [
      {
        title: "A ressurreição de Jesus",
        passage: "Lc 24,1-12",
        meditation:
          "No primeiro dia da semana, o túmulo está vazio. Jesus venceu a morte e vive para sempre.",
        fruit: "fé",
      },
      {
        title: "A ascensão de Jesus ao céu",
        passage: "At 1,6-11",
        meditation:
          "Jesus volta para o Pai e envia os discípulos como suas testemunhas até os confins da terra.",
        fruit: "esperança",
      },
      {
        title: "A vinda do Espírito Santo",
        passage: "At 2,1-13",
        meditation:
          "Em Pentecostes, o Espírito Santo enche os discípulos de força para anunciar o Evangelho.",
        fruit: "amor a Deus e dons do Espírito",
      },
      {
        title: "A assunção de Maria ao céu",
        passage: "1Cor 15,20-26",
        meditation:
          "Ao fim da vida na terra, Maria é levada ao céu em corpo e alma, sinal do que esperamos em Cristo.",
        fruit: "graça de uma boa morte",
      },
      {
        title: "A coroação de Maria como Rainha do céu e da terra",
        passage: "Ap 12,1",
        meditation:
          "Junto do Filho, Maria reina como Mãe e intercede por toda a Igreja.",
        fruit: "confiança em Maria",
      },
    ],
  },
];

export const mysteriesForWeekday = (weekday: number) =>
  mysterySets.find(({ weekdays }) => weekdays.includes(weekday)) ??
  mysterySets[0];

export type Prayer = { title: string; text: string };

export const prayers = {
  sign: {
    title: "Sinal da cruz",
    text: "Em nome do Pai, e do Filho, e do Espírito Santo. Amém.",
  },
  offering: {
    title: "Oferecimento",
    text: "Divino Jesus, eu vos ofereço este terço que vou rezar, contemplando os mistérios da nossa redenção. Concedei-me, pela intercessão de Maria, vossa Mãe santíssima, a quem me dirijo, as virtudes necessárias para bem rezá-lo e a graça de ganhar as indulgências desta santa devoção.",
  },
  creed: {
    title: "Creio",
    text: "Creio em Deus Pai todo-poderoso, criador do céu e da terra. E em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo, nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado, desceu à mansão dos mortos, ressuscitou ao terceiro dia, subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.\n\nCreio no Espírito Santo, na santa Igreja católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.",
  },
  ourFather: {
    title: "Pai-Nosso",
    text: "Pai nosso que estais nos céus, santificado seja o vosso nome, venha a nós o vosso reino, seja feita a vossa vontade, assim na terra como no céu.\n\nO pão nosso de cada dia nos dai hoje, perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido, e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  },
  hailMary: {
    title: "Ave-Maria",
    text: "Ave Maria, cheia de graça, o Senhor é convosco, bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus.\n\nSanta Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.",
  },
  glory: {
    title: "Glória ao Pai",
    text: "Glória ao Pai, e ao Filho, e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
  },
  fatima: {
    title: "Oração de Fátima",
    text: "Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.",
  },
  thanks: {
    title: "Agradecimento",
    text: "Infinitas graças vos damos, soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais. Dignai-vos, agora e para sempre, tomar-nos debaixo do vosso poderoso amparo, e, para mais vos obrigar, vos saudamos com uma Salve-Rainha.",
  },
  hailQueen: {
    title: "Salve-Rainha",
    text: "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei, e, depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria.\n\nRogai por nós, santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.",
  },
} satisfies Record<string, Prayer>;

export type RosaryStep = Prayer & {
  part: string;
  mystery?: Mystery;
  // Posição na sequência de Ave-Marias, para acompanhar pelas contas.
  bead?: { number: number; total: number };
};

const hailMarys = (part: string, total: number, mystery?: Mystery) =>
  Array.from({ length: total }, (_, index): RosaryStep => ({
    ...prayers.hailMary,
    part,
    mystery,
    bead: { number: index + 1, total },
  }));

export const rosarySteps = ({ mysteries }: MysterySet): RosaryStep[] => {
  const start = "Início";
  const end = "Final";
  return [
    { ...prayers.sign, part: start },
    { ...prayers.offering, part: start },
    { ...prayers.creed, part: start },
    { ...prayers.ourFather, part: start },
    ...hailMarys(start, 3),
    { ...prayers.glory, part: start },
    ...mysteries.flatMap((mystery, index) => {
      const part = `${index + 1}º mistério`;
      return [
        { ...prayers.ourFather, part, mystery },
        ...hailMarys(part, 10, mystery),
        { ...prayers.glory, part, mystery },
        { ...prayers.fatima, part, mystery },
      ];
    }),
    { ...prayers.thanks, part: end },
    { ...prayers.hailQueen, part: end },
    { ...prayers.sign, part: end },
  ];
};
