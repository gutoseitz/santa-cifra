export type Rank = "Solenidade" | "Festa" | "Memória";
export type Color = "verde" | "roxo" | "rosa" | "branco" | "vermelho";

export type Feast = {
  title: string;
  rank: Rank;
  color: Color;
  // Festas do Senhor, que tomam o lugar do domingo do Tempo Comum.
  ofTheLord?: boolean;
  mary?: boolean;
};

const memorial = (title: string, color: Color = "branco"): Feast => ({
  title,
  rank: "Memória",
  color,
});

const marian = (title: string, rank: Rank): Feast => ({
  title,
  rank,
  color: "branco",
  mary: true,
});

const feast = (title: string, color: Color = "branco"): Feast => ({
  title,
  rank: "Festa",
  color,
});

const lordFeast = (title: string, color: Color = "branco"): Feast => ({
  title,
  rank: "Festa",
  color,
  ofTheLord: true,
});

// Datas fixas do calendário do Brasil (mês-dia). As móveis ficam em utils/liturgy.ts.
// Só entram solenidades, festas e memórias obrigatórias.
export const fixedFeasts: Record<string, Feast> = {
  "01-01": marian("Santa Maria, Mãe de Deus", "Solenidade"),
  "01-02": memorial("São Basílio Magno e São Gregório de Nazianzo"),
  "01-17": memorial("Santo Antão"),
  "01-21": memorial("Santa Inês", "vermelho"),
  "01-24": memorial("São Francisco de Sales"),
  "01-25": feast("Conversão de São Paulo"),
  "01-26": memorial("São Timóteo e São Tito"),
  "01-28": memorial("São Tomás de Aquino"),
  "01-31": memorial("São João Bosco"),
  "02-02": lordFeast("Apresentação do Senhor"),
  "02-05": memorial("Santa Águeda", "vermelho"),
  "02-06": memorial("São Paulo Miki e companheiros", "vermelho"),
  "02-10": memorial("Santa Escolástica"),
  "02-14": memorial("São Cirilo e São Metódio"),
  "02-22": feast("Cátedra de São Pedro"),
  "02-23": memorial("São Policarpo", "vermelho"),
  "03-07": memorial("Santa Perpétua e Santa Felicidade", "vermelho"),
  "04-07": memorial("São João Batista de La Salle"),
  "04-11": memorial("Santo Estanislau", "vermelho"),
  "04-25": feast("São Marcos, evangelista", "vermelho"),
  "04-29": memorial("Santa Catarina de Sena"),
  "05-02": memorial("Santo Atanásio"),
  "05-03": feast("São Filipe e São Tiago, apóstolos", "vermelho"),
  "05-14": feast("São Matias, apóstolo", "vermelho"),
  "05-26": memorial("São Filipe Néri"),
  "05-31": marian("Visitação de Nossa Senhora", "Festa"),
  "06-01": memorial("São Justino", "vermelho"),
  "06-03": memorial("São Carlos Lwanga e companheiros", "vermelho"),
  "06-05": memorial("São Bonifácio", "vermelho"),
  "06-09": memorial("São José de Anchieta"),
  "06-11": memorial("São Barnabé, apóstolo", "vermelho"),
  "06-13": memorial("Santo Antônio de Pádua"),
  "06-21": memorial("São Luís Gonzaga"),
  "06-24": {
    title: "Nascimento de São João Batista",
    rank: "Solenidade",
    color: "branco",
  },
  "06-28": memorial("Santo Irineu", "vermelho"),
  "07-03": feast("São Tomé, apóstolo", "vermelho"),
  "07-09": memorial("Santa Paulina"),
  "07-11": memorial("São Bento"),
  "07-15": memorial("São Boaventura"),
  "07-16": marian("Nossa Senhora do Carmo", "Festa"),
  "07-17": memorial(
    "Bem-aventurado Inácio de Azevedo e companheiros",
    "vermelho",
  ),
  "07-22": feast("Santa Maria Madalena"),
  "07-25": feast("São Tiago, apóstolo", "vermelho"),
  "07-26": memorial("São Joaquim e Santa Ana"),
  "07-29": memorial("Santa Marta, Santa Maria e São Lázaro"),
  "07-31": memorial("Santo Inácio de Loyola"),
  "08-01": memorial("Santo Afonso Maria de Ligório"),
  "08-04": memorial("São João Maria Vianney"),
  "08-06": lordFeast("Transfiguração do Senhor"),
  "08-08": memorial("São Domingos"),
  "08-10": feast("São Lourenço", "vermelho"),
  "08-11": memorial("Santa Clara"),
  "08-13": memorial("Santa Dulce dos Pobres"),
  "08-14": memorial("São Maximiliano Maria Kolbe", "vermelho"),
  "08-20": memorial("São Bernardo"),
  "08-21": memorial("São Pio X"),
  "08-22": marian("Nossa Senhora Rainha", "Memória"),
  "08-23": feast("Santa Rosa de Lima"),
  "08-24": feast("São Bartolomeu, apóstolo", "vermelho"),
  "08-27": memorial("Santa Mônica"),
  "08-28": memorial("Santo Agostinho"),
  "08-29": memorial("Martírio de São João Batista", "vermelho"),
  "09-03": memorial("São Gregório Magno"),
  "09-08": marian("Natividade de Nossa Senhora", "Festa"),
  "09-13": memorial("São João Crisóstomo"),
  "09-14": lordFeast("Exaltação da Santa Cruz", "vermelho"),
  "09-15": marian("Nossa Senhora das Dores", "Memória"),
  "09-16": memorial("São Cornélio e São Cipriano", "vermelho"),
  "09-20": memorial(
    "Santo André Kim Taegon, São Paulo Chong Hasang e companheiros",
    "vermelho",
  ),
  "09-21": feast("São Mateus, apóstolo e evangelista", "vermelho"),
  "09-23": memorial("São Pio de Pietrelcina"),
  "09-27": memorial("São Vicente de Paulo"),
  "09-29": feast("São Miguel, São Gabriel e São Rafael, arcanjos"),
  "09-30": memorial("São Jerônimo"),
  "10-01": memorial("Santa Teresinha do Menino Jesus"),
  "10-02": memorial("Santos Anjos da Guarda"),
  "10-03": memorial(
    "Santo André de Soveral, Santo Ambrósio Francisco Ferro e companheiros",
    "vermelho",
  ),
  "10-04": memorial("São Francisco de Assis"),
  "10-07": marian("Nossa Senhora do Rosário", "Memória"),
  "10-12": marian("Nossa Senhora da Conceição Aparecida", "Solenidade"),
  "10-15": memorial("Santa Teresa de Jesus"),
  "10-17": memorial("Santo Inácio de Antioquia", "vermelho"),
  "10-18": feast("São Lucas, evangelista", "vermelho"),
  "10-25": memorial("Santo Antônio de Sant’Ana Galvão"),
  "10-28": feast("São Simão e São Judas Tadeu, apóstolos", "vermelho"),
  "11-04": memorial("São Carlos Borromeu"),
  "11-09": lordFeast("Dedicação da Basílica do Latrão"),
  "11-10": memorial("São Leão Magno"),
  "11-11": memorial("São Martinho de Tours"),
  "11-12": memorial("São Josafá", "vermelho"),
  "11-17": memorial("Santa Isabel da Hungria"),
  "11-19": memorial(
    "São Roque González, Santo Afonso Rodríguez e São João del Castillo",
    "vermelho",
  ),
  "11-21": marian("Apresentação de Nossa Senhora", "Memória"),
  "11-22": memorial("Santa Cecília", "vermelho"),
  "11-24": memorial("Santo André Dung-Lac e companheiros", "vermelho"),
  "11-30": feast("Santo André, apóstolo", "vermelho"),
  "12-03": memorial("São Francisco Xavier"),
  "12-07": memorial("Santo Ambrósio"),
  "12-08": marian("Imaculada Conceição de Nossa Senhora", "Solenidade"),
  "12-12": marian("Nossa Senhora de Guadalupe", "Festa"),
  "12-13": memorial("Santa Luzia", "vermelho"),
  "12-14": memorial("São João da Cruz"),
  "12-25": { title: "Natal do Senhor", rank: "Solenidade", color: "branco" },
  "12-26": feast("Santo Estêvão, primeiro mártir", "vermelho"),
  "12-27": feast("São João, apóstolo e evangelista"),
  "12-28": feast("Santos Inocentes, mártires", "vermelho"),
};
