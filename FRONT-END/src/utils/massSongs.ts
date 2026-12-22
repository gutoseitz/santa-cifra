import type { LiturgicalDay, Season } from "./liturgy";

type Moment = { label: string; slugs: string[] };

const entrance: Record<Season, string[]> = {
  Advento: ["veni-veni-emmanuel"],
  Natal: ["adeste-fideles"],
  "Tempo Comum": ["veni-creator-spiritus"],
  Quaresma: ["attende-domine"],
  "Tríduo Pascal": ["ubi-caritas"],
  Páscoa: ["victimae-paschali-laudes"],
};

const final: Record<Season, string[]> = {
  Advento: ["ave-maria"],
  Natal: ["noite-feliz"],
  "Tempo Comum": ["salve-regina"],
  Quaresma: ["stabat-mater"],
  "Tríduo Pascal": ["tantum-ergo"],
  Páscoa: ["regina-caeli"],
};

export const massSongs = (day: LiturgicalDay): Moment[] => {
  const isPentecost = day.title === "Domingo de Pentecostes";
  const isCorpusChristi = day.title === "Santíssimo Corpo e Sangue de Cristo";

  // Na Sexta-feira Santa e no Sábado Santo não se celebra a missa do dia.
  if (day.title === "Sexta-feira da Paixão do Senhor")
    return [
      { label: "Adoração da Cruz", slugs: ["stabat-mater"] },
      { label: "Comunhão", slugs: ["ave-verum-corpus"] },
    ];
  if (day.title === "Sábado Santo") return [];

  const moments: Moment[] = [
    {
      label: "Entrada",
      slugs: isPentecost ? ["veni-creator-spiritus"] : entrance[day.season],
    },
    { label: "Ato penitencial", slugs: ["kyrie-eleison"] },
    { label: "Glória", slugs: day.gloria ? ["gloria-in-excelsis-deo"] : [] },
    {
      label: "Ofertório",
      slugs: day.season === "Tríduo Pascal" ? [] : ["ubi-caritas"],
    },
    { label: "Santo", slugs: ["sanctus"] },
    { label: "Pai Nosso", slugs: ["pai-nosso"] },
    { label: "Cordeiro de Deus", slugs: ["agnus-dei"] },
    { label: "Comunhão", slugs: ["panis-angelicus", "ave-verum-corpus"] },
    {
      label: "Final",
      slugs: isCorpusChristi
        ? ["tantum-ergo"]
        : [...final[day.season], ...(day.mary ? ["a-treze-de-maio"] : [])],
    },
  ];
  return moments.filter((moment) => moment.slugs.length > 0);
};
