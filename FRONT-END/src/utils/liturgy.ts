import { fixedFeasts, type Color, type Feast, type Rank } from "../data/feasts";

export type Season =
  "Advento" | "Natal" | "Tempo Comum" | "Quaresma" | "Tríduo Pascal" | "Páscoa";

export type LiturgicalDay = {
  date: string;
  title: string;
  // Dia do tempo litúrgico, quando uma festa ou memória ocupa o título.
  weekday?: string;
  season: Season;
  rank?: Rank;
  color: Color;
  mary: boolean;
  sundayCycle: "A" | "B" | "C";
  weekdayCycle: "I" | "II";
  gloria: boolean;
};

// As datas são contadas em dias inteiros (UTC) para não sofrer com fuso ou horário de verão.
const DAY = 86_400_000;
const toDays = (year: number, month: number, day: number) =>
  Date.UTC(year, month - 1, day) / DAY;
const toIso = (days: number) => new Date(days * DAY).toISOString().slice(0, 10);
const weekdayOf = (days: number) => new Date(days * DAY).getUTCDay();
const sundayOnOrBefore = (days: number) => days - weekdayOf(days);
const sundayOnOrAfter = (days: number) => days + ((7 - weekdayOf(days)) % 7);

export const parseIsoDate = (text: string | null) => {
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return undefined;
  const [year, month, day] = text.split("-").map(Number);
  const isReal = toIso(toDays(year, month, day)) === text;
  return isReal && year >= 1970 && year <= 2199 ? text : undefined;
};

export const addDays = (date: string, amount: number) =>
  toIso(Date.parse(date) / DAY + amount);

export const todayIso = () => {
  const now = new Date();
  return toIso(toDays(now.getFullYear(), now.getMonth() + 1, now.getDate()));
};

// Algoritmo gregoriano anônimo (Meeus) para o domingo de Páscoa.
const easterOf = (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return toDays(year, month, day);
};

const keyDates = (year: number) => {
  const easter = easterOf(year);
  const epiphany = sundayOnOrAfter(toDays(year, 1, 2));
  const christmas = toDays(year, 12, 25);
  const familySunday = sundayOnOrAfter(christmas + 1);
  return {
    epiphany,
    // Epifania em 7 ou 8 de janeiro empurra o Batismo para a segunda-feira.
    baptism: epiphany + (epiphany >= toDays(year, 1, 7) ? 1 : 7),
    ashWednesday: easter - 46,
    palmSunday: easter - 7,
    easter,
    pentecost: easter + 49,
    advent: sundayOnOrBefore(christmas - 1) - 21,
    christmas,
    holyFamily:
      familySunday <= toDays(year, 12, 31)
        ? familySunday
        : toDays(year, 12, 30),
  };
};

type KeyDates = ReturnType<typeof keyDates>;

const movableFeast = (
  days: number,
  year: number,
  dates: KeyDates,
): Feast | undefined => {
  const { easter, palmSunday } = dates;
  const solemnity = (title: string, color: Color = "branco"): Feast => ({
    title,
    rank: "Solenidade",
    color,
  });

  // São José sai do domingo da Quaresma ou da Semana Santa.
  let joseph = toDays(year, 3, 19);
  if (joseph >= palmSunday) joseph = palmSunday - 1;
  else if (weekdayOf(joseph) === 0) joseph += 1;

  // A Anunciação sai do domingo, da Semana Santa e da oitava da Páscoa.
  let annunciation = toDays(year, 3, 25);
  if (annunciation >= palmSunday && annunciation <= easter + 7)
    annunciation = easter + 8;
  else if (weekdayOf(annunciation) === 0) annunciation += 1;

  // Quando Finados cai no domingo, Todos os Santos fica em 1º de novembro.
  const november1 = toDays(year, 11, 1);
  const allSaints =
    weekdayOf(november1) === 6 ? november1 : sundayOnOrAfter(november1);

  const lord = { ofTheLord: true };
  const feasts = new Map<number, Feast>([
    [
      easter + 69,
      {
        title: "Imaculado Coração de Maria",
        rank: "Memória",
        color: "branco",
        mary: true,
      },
    ],
    [
      easter + 50,
      {
        title: "Nossa Senhora, Mãe da Igreja",
        rank: "Memória",
        color: "branco",
        mary: true,
      },
    ],
    [
      dates.holyFamily,
      {
        title: "Sagrada Família de Jesus, Maria e José",
        rank: "Festa",
        color: "branco",
        ...lord,
      },
    ],
    [
      dates.baptism,
      { title: "Batismo do Senhor", rank: "Festa", color: "branco", ...lord },
    ],
    [dates.epiphany, solemnity("Epifania do Senhor")],
    [joseph, solemnity("São José, esposo da Virgem Maria")],
    [annunciation, solemnity("Anunciação do Senhor")],
    [easter + 42, solemnity("Ascensão do Senhor")],
    [dates.pentecost, solemnity("Domingo de Pentecostes", "vermelho")],
    [easter + 56, solemnity("Santíssima Trindade")],
    [easter + 60, solemnity("Santíssimo Corpo e Sangue de Cristo")],
    [easter + 68, solemnity("Sagrado Coração de Jesus")],
    // No Brasil, estas três passam para o domingo.
    [
      sundayOnOrAfter(toDays(year, 6, 28)),
      solemnity("São Pedro e São Paulo, apóstolos", "vermelho"),
    ],
    [
      sundayOnOrAfter(toDays(year, 8, 15)),
      { ...solemnity("Assunção de Nossa Senhora"), mary: true },
    ],
    [allSaints, solemnity("Todos os Santos")],
    [dates.advent - 7, solemnity("Nosso Senhor Jesus Cristo, Rei do Universo")],
  ]);
  return feasts.get(days);
};

const weekdayNames = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

type SeasonDay = {
  season: Season;
  title: string;
  color: Color;
  // Dias que nenhuma festa ou memória substitui.
  privileged?: boolean;
  gloria?: boolean;
};

const seasonDay = (days: number, dates: KeyDates): SeasonDay => {
  const weekday = weekdayOf(days);
  const name = weekdayNames[weekday];
  const sunday = sundayOnOrBefore(days);
  const inWeek = (week: number, season: string) =>
    weekday === 0
      ? `${week}º domingo ${season}`
      : `${name} da ${week}ª semana ${season}`;
  const { easter } = dates;

  if (days >= dates.christmas) {
    const octaveDay = days - dates.christmas + 1;
    return {
      season: "Natal",
      title: `${octaveDay}º dia na oitava do Natal`,
      color: "branco",
      gloria: true,
    };
  }

  if (days >= dates.advent) {
    const week = (sunday - dates.advent) / 7 + 1;
    return {
      season: "Advento",
      title: inWeek(week, "do Advento"),
      color: weekday === 0 && week === 3 ? "rosa" : "roxo",
    };
  }

  if (days <= dates.baptism) {
    return {
      season: "Natal",
      title:
        days > dates.epiphany
          ? `${name} depois da Epifania`
          : `${name} do Tempo do Natal`,
      color: "branco",
    };
  }

  if (days < dates.ashWednesday) {
    const week = (sunday - sundayOnOrBefore(dates.baptism)) / 7 + 1;
    return {
      season: "Tempo Comum",
      title: inWeek(week, "do Tempo Comum"),
      color: "verde",
      gloria: weekday === 0,
    };
  }

  if (days < easter - 3) {
    const base = { season: "Quaresma", color: "roxo" } as const;
    if (days === dates.ashWednesday)
      return { ...base, title: "Quarta-feira de Cinzas", privileged: true };
    if (days < dates.ashWednesday + 4)
      return { ...base, title: `${name} depois das Cinzas` };
    if (days === dates.palmSunday)
      return {
        ...base,
        title: "Domingo de Ramos e da Paixão do Senhor",
        color: "vermelho",
        privileged: true,
      };
    if (days > dates.palmSunday)
      return { ...base, title: `${name} da Semana Santa`, privileged: true };

    const week = (sunday - (easter - 42)) / 7 + 1;
    return {
      ...base,
      title: inWeek(week, "da Quaresma"),
      color: weekday === 0 && week === 4 ? "rosa" : "roxo",
    };
  }

  if (days < easter) {
    const triduum: SeasonDay[] = [
      {
        season: "Tríduo Pascal",
        title: "Quinta-feira da Ceia do Senhor",
        color: "branco",
        privileged: true,
        gloria: true,
      },
      {
        season: "Tríduo Pascal",
        title: "Sexta-feira da Paixão do Senhor",
        color: "vermelho",
        privileged: true,
      },
      {
        season: "Tríduo Pascal",
        title: "Sábado Santo",
        color: "roxo",
        privileged: true,
      },
    ];
    return triduum[days - (easter - 3)];
  }

  if (days <= dates.pentecost) {
    const base = { season: "Páscoa", color: "branco" } as const;
    if (days === easter)
      return {
        ...base,
        title: "Domingo de Páscoa na Ressurreição do Senhor",
        privileged: true,
        gloria: true,
      };
    if (days < easter + 7)
      return {
        ...base,
        title: `${name} na oitava da Páscoa`,
        privileged: true,
        gloria: true,
      };
    const week = (sunday - easter) / 7 + 1;
    return {
      ...base,
      title:
        days === easter + 7
          ? "2º domingo da Páscoa, da Divina Misericórdia"
          : inWeek(week, "da Páscoa"),
      gloria: weekday === 0,
    };
  }

  const week = 34 - (dates.advent - 7 - sunday) / 7;
  return {
    season: "Tempo Comum",
    title: inWeek(week, "do Tempo Comum"),
    color: "verde",
    gloria: weekday === 0,
  };
};

export const liturgicalDay = (date: string): LiturgicalDay => {
  const days = Date.parse(date) / DAY;
  const year = Number(date.slice(0, 4));
  const monthDay = date.slice(5);
  const dates = keyDates(year);
  const base = seasonDay(days, dates);
  const isSunday = weekdayOf(days) === 0;

  // O ano litúrgico começa no 1º domingo do Advento.
  const liturgicalYear = days >= dates.advent ? year + 1 : year;
  const day: LiturgicalDay = {
    date,
    title: base.title,
    season: base.season,
    color: base.color,
    mary: false,
    sundayCycle: (["C", "A", "B"] as const)[liturgicalYear % 3],
    weekdayCycle: liturgicalYear % 2 === 0 ? "II" : "I",
    gloria: base.gloria ?? false,
  };
  if (base.privileged) return day;

  // Finados não é solenidade, mas prevalece até sobre o domingo.
  if (monthDay === "11-02")
    return {
      ...day,
      title: "Comemoração de Todos os Fiéis Defuntos",
      color: "roxo",
      gloria: false,
    };

  const outranksSunday = (feast: Feast) =>
    feast.rank === "Solenidade" ||
    (feast.ofTheLord === true && base.season !== "Quaresma");
  // Na Quaresma e de 17 a 24 de dezembro, memórias viram comemoração facultativa.
  const allowsMemorials =
    base.season !== "Quaresma" && !(monthDay >= "12-17" && monthDay <= "12-24");

  const isAllowed = (feast: Feast) => {
    if (isSunday) return outranksSunday(feast);
    return feast.rank !== "Memória" || allowsMemorials;
  };
  const priority: Record<Rank, number> = {
    Solenidade: 3,
    Festa: 2,
    Memória: 1,
  };
  const [feast] = [movableFeast(days, year, dates), fixedFeasts[monthDay]]
    .filter((item) => item !== undefined)
    .filter(isAllowed)
    .sort((a, b) => priority[b.rank] - priority[a.rank]);
  if (!feast) return day;

  return {
    ...day,
    title: feast.title,
    weekday: isSunday ? undefined : base.title,
    rank: feast.rank,
    color: feast.color,
    mary: feast.mary ?? false,
    gloria: day.gloria || feast.rank !== "Memória",
  };
};
