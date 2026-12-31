# SantaCifra

Site de cifras de músicas católicas, feito com React, TypeScript, Vite e Tailwind CSS.
A API usa Node, Express e PostgreSQL.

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

Sem configuração, a API usa um PostgreSQL embutido, guardado em `BACK-END/data/postgres` e fora do GitHub.
Para usar outro servidor, preencha `DATABASE_URL`. O projeto está ligado ao Neon: `neon env pull` na pasta `BACK-END`
grava o endereço em `.env.local`, e a API passa a usar o mesmo banco do site publicado. Faça cópia da pasta do banco com a API parada.
As opções estão em `BACK-END/.env.example`. Os testes rodam com `npm test`.

## Contas e cifras

- Cada pessoa guarda as próprias cifras na conta, e só ela vê.
- Cada música tem uma cifra pública, que pertence à música: continua no ar se quem enviou mudar
  ou excluir a conta. Uma correção só substitui a atual depois de aprovada.
- Para uma cifra aparecer a todos, quem enviou declara que compôs, tem autorização ou que está em
  domínio público. Depois, quem administra o site aprova em `/review`,
  e pode tirar qualquer cifra do ar na página da música.
- Quem administra também publica várias cifras próprias de uma vez em `/saved`, só as de domínio público.
- Para administrar, crie a conta no site, preencha `ADMIN_EMAIL` com o e-mail dela e reinicie a API.
  Crie a conta antes: quem se cadastrar primeiro com aquele e-mail vira administrador.

As músicas em alta são as 5 mais vistas nos últimos 30 dias. A API guarda só o total de visitas de cada
música por dia, sem nenhum dado de quem visitou.

O site só usa a API quando `VITE_API_URL` existe no build. Sem ela, as cifras ficam apenas no navegador e o login avisa que não está disponível.

## Hospedagem da API

1. Crie um banco no [Neon](https://neon.com), na região US East (N. Virginia), e copie o endereço de conexão.
2. No [Render](https://render.com), crie um Blueprint com este repositório. O arquivo `render.yaml` já traz a configuração.
3. Cole o endereço do banco em `DATABASE_URL` e deixe `ADMIN_EMAIL` vazio.
4. Coloque o endereço da API, sem barra no fim, em `VITE_API_URL`, nas variáveis do projeto no painel da Cloudflare.
5. Crie a sua conta no site, preencha `ADMIN_EMAIL` no Render e espere a API reiniciar.

6. Para a recuperação de senha, crie uma conta no [Brevo](https://www.brevo.com), confirme o e-mail que vai aparecer
   como remetente e gere uma chave de API. No Render, preencha `BREVO_API_KEY` com a chave e `EMAIL_FROM` com o remetente.
   O Render gratuito bloqueia SMTP, por isso o envio usa a API web. Sem as duas, a tela avisa que não está disponível.

O endereço do banco dá acesso a tudo: ele fica só no painel do Render, nunca no código.

## Publicação

Cada envio para a branch `main` publica o site em https://santacifra.pages.dev, pelo Cloudflare Pages.
A configuração fica no painel da Cloudflare: pasta `FRONT-END`, comando `npm run build`, saída `dist`
e as variáveis `NODE_VERSION` e `VITE_API_URL`.

A API só aceita os endereços listados em `ALLOWED_ORIGINS`, no `render.yaml`.

## Páginas

- `/`: início, com o calendário litúrgico, os cantos do dia escolhido, os momentos da missa, os artistas e as músicas em alta.
- `/liturgy`: liturgia diária, com as músicas de cada missa.
- `/psalm`: salmo do dia com cifra própria, gerada em `FRONT-END/src/utils/psalmSheet.ts` a partir do texto da Bíblia Figueiredo. Os acordes mudam com o tempo litúrgico.
- `/songs`: cifras litúrgicas do dia, com calendário e filtro por momento da missa. A lista completa de cada momento abre só a pedido.
- `/search`: busca por música, autor ou trecho da letra, também dentro das cifras publicadas (`BACK-END/src/sheetSearch.ts`).
- `/songs/all`: lista de músicas de A a Z, só com título e autor. Fica em `FRONT-END/src/data/songbook.json`.
- `/lists`: listas de músicas em sequência, dentro da conta. Só para quem entrou.
- `/invite`: convite para a lista de um amigo. Quem participa vê e toca, e também lê as cifras privadas de quem criou, só nas músicas da lista.
- `/tuner`: afinador de violão, com a Web Audio API e a biblioteca Pitchy. O som não sai do aparelho.
- `/saved`: cifras da pessoa, com backup em arquivo.
- `/prayers`: Santo Terço, com os mistérios do dia e um modo passo a passo. Os textos ficam em `FRONT-END/src/data/rosary.ts`.
- `/login`: entrada, criação e dados da conta.
- `/forgot` e `/reset`: pedido do link por e-mail e criação da nova senha.
- `/review`: avisos de problema dos visitantes e aprovação das cifras enviadas, só para quem administra.

## Onde editar

Cantos tradicionais com a cifra completa e autores ficam em `FRONT-END/src/data/songs.ts`.

As músicas dos artistas ficam em `FRONT-END/src/data/recordings.ts`, só com título,
porque as letras e as cifras têm direitos autorais. A página de cada música abre a busca dela no
YouTube e no Spotify. Quem usa o site pode colar a cifra ali, e ela fica salva apenas naquele navegador.

### Músicas do dia

As sugestões de cada missa vêm do [Músicas para Missa](https://musicasparamissa.com.br/) e ficam em
`FRONT-END/src/data/dailySongs.json`. O arquivo guarda só títulos, autores e links, e cobre os dias
que aquele site já publicou. O GitHub busca os novos dias toda segunda-feira, pelo fluxo
`.github/workflows/update-songs.yml`, e avisa por e-mail se algo falhar. Para buscar na hora:

```
cd FRONT-END
npm run update-songs
```

O comando só busca os dias que faltam. Para juntar opções novas aos próximos dias já salvos, use
`npm run update-songs -- --refresh`. O máximo de opções por momento fica em `MOMENTS`, no arquivo do comando.

Para completar as cifras dessas músicas, na sua conta:

```
npm run sheets -- list --backup ~/Downloads/seu-backup.json
npm run sheets -- import
```

O primeiro comando cria em `~/Downloads/cifras-txt` a `lista.csv` do que falta nos próximos 30 dias e um txt por música,
para preencher com a cifra. O segundo junta os preenchidos em `santacifra-importar.json`, para restaurar em `/saved`.
`--days` muda o período e `--folder` muda a pasta. O script não baixa cifras.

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

As leituras existem para qualquer data e ficam em `FRONT-END/public/readings`, um arquivo por celebração.
Elas são geradas por `npm run build-readings` a partir de `scripts/lectionary.json`, que tem só as passagens.

- Texto: Bíblia Figueiredo, edição Toma e Lê (tomaele.com.br), licença CC BY 4.0.
- Passagens: tabelas do Lecionário de [Felix Just, S.J.](https://catholic-resources.org/Lectionary/), conferidas com fontes do Brasil. Uso sem fins lucrativos.
- Numeração dos versículos: [Copenhagen Alliance](https://github.com/Copenhagen-Alliance/versification-specification).

Até 30 dias antes ou depois de hoje, a página usa o [leitor do Evangelizo](http://feed.evangelizo.org/v2/reader.php), que esse projeto
oferece para outros sites, por ter tradução mais atual. Se ele falhar, ou se a festa for própria do Brasil, valem as nossas.

As meditações ficam em `FRONT-END/public/meditations`, com o mesmo nome do arquivo das leituras. Cada uma tem a reflexão
(`reflection`, em parágrafos), a lição para a vida (`lesson`) e o compromisso (`commitment`). Sem o arquivo, a página avisa que ela ainda não foi escrita.

## Conteúdo

As fotos vêm do Wikimedia Commons, com autor e licença indicados na página de cada artista.
A imagem da Fraternidade São João Paulo II é a capa oficial de um álbum, carregada do Apple Music.

As letras completas são de hinos e orações tradicionais. As harmonizações são arranjos simples feitos para este projeto.
