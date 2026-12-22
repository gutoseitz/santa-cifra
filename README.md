# SantaCifra

Site de cifras de músicas católicas, feito com React, TypeScript, Vite e Tailwind CSS.
A API usa Node, Express e SQLite.

## Como rodar

```
cd FRONT-END
npm install
npm run dev
```

Para ter contas e cifras no banco, abra outro terminal e rode a API (Node 24 ou mais novo):

```
cd BACK-END
npm install
npm run dev
```

O banco fica em `BACK-END/data/santa-cifra.db`, fora do GitHub. Faça cópia dessa pasta com a API parada.
As opções estão em `BACK-END/.env.example`. Os testes rodam com `npm test`.

## Contas e cifras

- Cada pessoa guarda as próprias cifras na conta, e só ela vê.
- Para uma cifra aparecer a todos, quem enviou declara que compôs, tem autorização ou que está em
  domínio público. Depois, quem administra o site aprova em `/review`.
- Para administrar, crie a conta no site e rode na pasta `BACK-END`: `npm run make-admin -- seu@email.com`.

O site só usa a API quando `VITE_API_URL` existe no build. Sem ela, como hoje no GitHub Pages,
as cifras ficam apenas no navegador e o login avisa que não está disponível.

## Publicação

Cada envio para a branch `main` publica o site em https://gutoseitz.github.io/santa-cifra/,
pelo fluxo `.github/workflows/deploy.yml`.

## Páginas

- `/`: início, com a liturgia, os cantos do dia, os momentos da missa e os artistas.
- `/liturgy`: liturgia diária, com as músicas de cada missa.
- `/songs`: cifras litúrgicas, por momento da missa e tempo litúrgico.
- `/saved`: cifras da pessoa, com backup em arquivo.
- `/login`: entrada, criação e dados da conta.
- `/review`: aprovação das cifras enviadas, só para quem administra.

## Onde editar

Cantos tradicionais com a cifra completa e autores ficam em `FRONT-END/src/data/songs.ts`.

As músicas dos artistas ficam em `FRONT-END/src/data/recordings.ts`, só com título e links,
porque as letras e as cifras têm direitos autorais. A página de cada música leva ao Cifra Club
ou ao Músicas para Missa. Quem usa o site pode colar a cifra ali, e ela fica salva apenas naquele navegador.

### Músicas do dia

As sugestões de cada missa vêm do [Músicas para Missa](https://musicasparamissa.com.br/) e ficam em
`FRONT-END/src/data/dailySongs.json`. O arquivo guarda só títulos, autores e links, e cobre os dias
que aquele site já publicou. Para buscar os próximos dias:

```
cd FRONT-END
npm run update-songs
```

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
- `FRONT-END/src/utils/dailyMasses.ts`: músicas de cada missa, a partir de `dailySongs.json`.

As leituras têm direitos autorais, por isso a página leva ao Vatican News.

## Conteúdo

As fotos vêm do Wikimedia Commons, com autor e licença indicados na página de cada artista.
A imagem da Fraternidade São João Paulo II é a capa oficial de um álbum, carregada do Apple Music.

As letras completas são de hinos e orações tradicionais. As harmonizações são arranjos simples feitos para este projeto.
