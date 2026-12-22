# SantaCifra

Site de cifras de músicas católicas, feito com React, TypeScript, Vite e Tailwind CSS.

## Como rodar

```
cd FRONT-END
npm install
npm run dev
```

## Publicação

Cada envio para a branch `main` publica o site em https://gutoseitz.github.io/santa-cifra/,
pelo fluxo `.github/workflows/deploy.yml`.

## Onde editar

Músicas, autores e categorias ficam em `FRONT-END/src/data/songs.ts`.

Artistas atuais ficam no mesmo arquivo, e as músicas deles em `FRONT-END/src/data/recordings.ts`,
só com título, álbum e link oficial, porque as letras têm direitos autorais.
Quem usa o site cola a cifra na página da música, e ela fica salva apenas naquele navegador.

Os acordes são escritos entre colchetes, logo antes da sílaba em que entram:

```
[C]Noite feliz! [G]Ó Senhor, [C]Deus de amor
```

A troca de tom e os desenhos dos acordes são gerados a partir desse texto.
Os acordes aceitos são maiores, menores, com sétima e menores com sétima (`C`, `Cm`, `C7`, `Cm7`).

## Liturgia diária

A página `/liturgy` calcula o tempo, a cor e a celebração de cada dia pelo calendário do Brasil, sem depender de internet.

- `FRONT-END/src/data/feasts.ts`: solenidades, festas e memórias obrigatórias de data fixa.
- `FRONT-END/src/utils/liturgy.ts`: tempos litúrgicos e celebrações móveis, a partir da Páscoa.
- `FRONT-END/src/utils/massSongs.ts`: cantos sugeridos para cada tempo e momento da missa.

As leituras têm direitos autorais, por isso a página leva ao Vatican News.

## Conteúdo

As fotos vêm do Wikimedia Commons, com autor e licença indicados na página de cada artista.
A imagem da Fraternidade São João Paulo II é a capa oficial de um álbum, carregada do Apple Music.

As letras são hinos e orações tradicionais. As harmonizações são arranjos simples feitos para este projeto.
