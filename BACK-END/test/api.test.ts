import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.ts";
import { openDatabase, promoteAdmin } from "../src/database.ts";
import type { Email } from "../src/email.ts";

const ORIGIN = "http://localhost:5173";
// TEST_DATABASE_URL roda os mesmos testes em um PostgreSQL vazio.
const database = await openDatabase({ url: process.env.TEST_DATABASE_URL });
const sent: Email[] = [];
const start = (attemptLimit: number) =>
  createApp({
    database,
    allowedOrigins: [ORIGIN],
    attemptLimit,
    // Os testes veem cada mudança na hora.
    searchInterval: -1,
    siteUrl: "https://site.exemplo",
    sendEmail: async (email) => void sent.push(email),
  }).listen(0);
const server = start(1000);
let base = "";

before(async () => {
  if (!server.listening)
    await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
after(async () => {
  server.close();
  await database.close();
});

const call = async (
  method: string,
  path: string,
  { token, body }: { token?: string; body?: unknown } = {},
) => {
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : undefined };
};

const register = async (name: string) => {
  const { status, data } = await call("POST", "/auth/register", {
    body: { name, email: `${name}@exemplo.com`, password: "senha-de-teste" },
  });
  assert.equal(status, 201);
  return data.token as string;
};

const text = "Tom: G\n\nG   D\nlinha de teste";

test("cria a conta, entra e sai", async () => {
  await register("ana");
  const repeated = await call("POST", "/auth/register", {
    body: { name: "x", email: "ANA@exemplo.com", password: "senha-de-teste" },
  });
  assert.equal(repeated.status, 409);

  const wrong = { email: "ana@exemplo.com", password: "outra-senha" };
  const unknown = { email: "ninguem@exemplo.com", password: "outra-senha" };
  const answers = await Promise.all(
    [wrong, unknown].map((body) => call("POST", "/auth/login", { body })),
  );
  assert.deepEqual(answers[0], answers[1]);
  assert.equal(answers[0].status, 401);

  const { data } = await call("POST", "/auth/login", {
    body: { email: "Ana@exemplo.com", password: "senha-de-teste" },
  });
  assert.equal(data.user.password_hash, undefined);
  assert.equal((await call("GET", "/auth/me", data)).data.name, "ana");
  await call("POST", "/auth/logout", data);
  assert.equal((await call("GET", "/auth/me", data)).status, 401);
});

test("não guarda senha nem token em texto puro", async () => {
  const saved = JSON.stringify([
    await database.query("SELECT * FROM users"),
    await database.query("SELECT * FROM sessions"),
  ]);
  assert.ok(!saved.includes("senha-de-teste"));
});

test("recusa dados inválidos", async () => {
  const token = await register("bia");
  const cases: [string, string, unknown][] = [
    ["POST", "/auth/register", { name: "c", email: "c", password: "12345678" }],
    [
      "POST",
      "/auth/register",
      { name: "c", email: "c@d.com", password: "123" },
    ],
    ["PUT", "/my/sheets/musica", { text: "  " }],
    ["PUT", "/my/sheets/musica", { text: "G".repeat(50_001) }],
    ["PUT", "/my/sheets/..%2Fx", { text }],
    ["PUT", "/my/sheets/musica", undefined],
  ];
  for (const [method, path, body] of cases) {
    const { status, data } = await call(method, path, { token, body });
    assert.equal(status, 400, `${method} ${path}`);
    assert.ok(data.message);
  }
  const large = { token, body: { text: "G".repeat(300_000) } };
  assert.equal((await call("PUT", "/my/sheets/musica", large)).status, 413);
});

test("cada pessoa só vê e muda as próprias cifras", async () => {
  const [caio, davi] = [await register("caio"), await register("davi")];
  await call("PUT", "/my/sheets/canção", { token: caio, body: { text } });

  assert.equal((await call("GET", "/my/sheets")).status, 401);
  assert.deepEqual((await call("GET", "/my/sheets", { token: davi })).data, []);
  await call("DELETE", "/my/sheets/canção", { token: davi });
  const { data } = await call("GET", "/my/sheets", { token: caio });
  assert.equal(data.length, 1);
  assert.equal(data[0].text, text);
  assert.equal(data[0].status, "private");
  assert.equal((await call("GET", "/sheets/canção")).status, 404);
});

test("só publica depois da declaração e da revisão", async () => {
  const [author, admin] = [await register("eva"), await register("adm")];
  const path = "/my/sheets/hino";
  await call("PUT", path, { token: author, body: { text } });

  assert.equal(
    (await call("POST", `${path}/publish`, { token: author, body: {} })).status,
    400,
  );
  const rights = { rights: "own", note: "Eu compus esta música." };
  await call("POST", `${path}/publish`, { token: author, body: rights });
  assert.equal((await call("GET", "/sheets/hino")).status, 404);

  assert.equal((await call("GET", "/review", { token: author })).status, 403);
  assert.equal(await promoteAdmin(database, "ninguem@exemplo.com"), false);
  assert.equal(await promoteAdmin(database, " ADM@exemplo.com"), true);
  const [pending] = (await call("GET", "/review", { token: admin })).data;
  const review = (body: unknown) =>
    call("POST", `/review/${pending.id}`, { token: admin, body });
  assert.equal((await review({ approve: true, text: "outro" })).status, 409);
  assert.equal((await review({ approve: true, text })).status, 204);
  assert.equal((await call("GET", "/sheets/hino")).data.sender, "eva");
  assert.deepEqual((await call("GET", "/sheets")).data, ["hino"]);

  // A música mantém a versão aprovada até a mudança passar pela revisão.
  const changed = { token: author, body: { text: `${text} nova` } };
  assert.equal((await call("PUT", path, changed)).data.status, "pending");
  assert.equal((await call("GET", "/sheets/hino")).data.text, text);
});

test("aprovar outra cifra da mesma música substitui a anterior", async () => {
  const [one, two] = [await register("fabio"), await register("gil")];
  const { token: admin } = (
    await call("POST", "/auth/login", {
      body: { email: "adm@exemplo.com", password: "senha-de-teste" },
    })
  ).data;
  for (const [token, own] of [
    [one, "G\num"],
    [two, "D\ndois"],
  ]) {
    await call("PUT", "/my/sheets/salmo", { token, body: { text: own } });
    await call("POST", "/my/sheets/salmo/publish", {
      token,
      body: { rights: "public-domain", note: "Hino de 1800." },
    });
    const list = (await call("GET", "/review", { token: admin })).data;
    const item = list.find((sheet: { slug: string }) => sheet.slug === "salmo");
    assert.equal(item.replacesOther, own === "D\ndois");
    const body = { approve: true, text: own };
    await call("POST", `/review/${item.id}`, { token: admin, body });
  }
  assert.equal((await call("GET", "/sheets/salmo")).data.text, "D\ndois");
});

test("excluir a conta apaga cifras e sessões", async () => {
  const token = await register("hugo");
  await call("PUT", "/my/sheets/musica", { token, body: { text } });
  const wrong = { token, body: { password: "errada" } };
  assert.equal((await call("DELETE", "/auth/me", wrong)).status, 403);
  const right = { token, body: { password: "senha-de-teste" } };
  assert.equal((await call("DELETE", "/auth/me", right)).status, 204);
  assert.equal((await call("GET", "/auth/me", { token })).status, 401);
  const [{ total }] = await database.query<{ total: number }>(
    "SELECT count(*)::int AS total FROM sheets WHERE slug = 'musica'",
  );
  assert.equal(total, 0);
});

test("libera só os endereços do site e limita tentativas", async () => {
  const allowed = await fetch(`${base}/health`, {
    headers: { Origin: ORIGIN },
  });
  assert.equal(allowed.headers.get("access-control-allow-origin"), ORIGIN);
  const other = await fetch(`${base}/health`, {
    headers: { Origin: "https://outro.com" },
  });
  assert.equal(other.headers.get("access-control-allow-origin"), null);

  const limited = start(2);
  await new Promise((resolve) => limited.once("listening", resolve));
  const { port } = limited.address() as AddressInfo;
  const statuses: number[] = [];
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(`http://localhost:${port}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "z@exemplo.com", password: "x" }),
    });
    statuses.push(response.status);
  }
  limited.close();
  assert.deepEqual(statuses, [401, 401, 429]);
});

test("cadastros simultâneos com o mesmo e-mail criam uma conta só", async () => {
  const body = {
    name: "igor",
    email: "igor@exemplo.com",
    password: "senha-de-teste",
  };
  const answers = await Promise.all(
    [1, 2, 3].map(() => call("POST", "/auth/register", { body })),
  );
  assert.deepEqual(answers.map(({ status }) => status).sort(), [201, 409, 409]);
});

test("guarda as listas na ordem escolhida, separadas por conta", async () => {
  const [joana, lia] = [await register("joana"), await register("lia")];
  const id = crypto.randomUUID();
  const path = `/my/lists/${id}`;
  const save = (token: string, body: unknown) =>
    call("PUT", path, { token, body });

  await save(joana, { name: " Missa ", slugs: ["santo", "canção", "abencoa"] });
  await save(joana, { name: "Missa", slugs: ["abencoa", "santo"] });
  // O mesmo identificador em outra conta é outra lista.
  await save(lia, { name: "Ensaio", slugs: [] });
  assert.deepEqual((await call("GET", "/my/lists", { token: joana })).data, [
    { id, name: "Missa", slugs: ["abencoa", "santo"] },
  ]);

  for (const body of [
    { name: "", slugs: [] },
    { name: "x", slugs: ["a", "a"] },
    { name: "x", slugs: ["../x"] },
    { name: "x" },
  ])
    assert.equal((await save(joana, body)).status, 400);
  const wrongId = { token: joana, body: { name: "x", slugs: [] } };
  assert.equal((await call("PUT", "/my/lists/abc", wrongId)).status, 400);
  assert.equal((await call("GET", "/my/lists")).status, 401);

  await call("DELETE", path, { token: joana });
  assert.deepEqual((await call("GET", "/my/lists", { token: joana })).data, []);
  assert.equal((await call("GET", "/my/lists", { token: lia })).data.length, 1);
});

test("o convite abre a lista só para quem participa", async () => {
  const [owner, friend, stranger] = [
    await register("paula"),
    await register("quirino"),
    await register("sara"),
  ];
  const id = crypto.randomUUID();
  const path = `/my/lists/${id}`;
  const slugs = ["convite-minha", "convite-sem-cifra"];
  for (const slug of ["convite-minha", "convite-fora"])
    await call("PUT", `/my/sheets/${slug}`, { token: owner, body: { text } });
  await call("PUT", path, { token: owner, body: { name: "Ensaio", slugs } });

  const none = { code: null, members: [] };
  const share = (token: string) => call("GET", `${path}/share`, { token });
  assert.deepEqual((await share(owner)).data, none);
  assert.equal(
    (await call("POST", `${path}/share`, { token: friend })).status,
    404,
  );
  const { code } = (await call("POST", `${path}/share`, { token: owner })).data;
  const again = await call("POST", `${path}/share`, { token: owner });
  assert.equal(again.data.code, code);

  const invite = (body: unknown) =>
    call("POST", "/shared-lists/invite", { body });
  assert.deepEqual((await invite({ code })).data, {
    name: "Ensaio",
    owner: "paula",
    songs: 2,
  });
  assert.equal((await invite({ code: "x" })).status, 400);
  assert.equal((await invite({ code: "x".repeat(22) })).status, 404);

  const join = (token?: string, body: unknown = { code }) =>
    call("POST", "/shared-lists/join", { token, body });
  assert.equal((await join()).status, 401);
  assert.equal((await join(owner)).status, 409);
  const { id: shared } = (await join(friend)).data;
  assert.equal((await join(friend)).data.id, shared);

  const lists = async (token: string) =>
    (await call("GET", "/shared-lists", { token })).data;
  assert.deepEqual(await lists(friend), [
    {
      id: shared,
      name: "Ensaio",
      slugs,
      owner: "paula",
      sheetSlugs: ["convite-minha"],
    },
  ]);
  assert.deepEqual(await lists(stranger), []);

  const read = async (token: string, slug: string) =>
    (await call("GET", `/shared-lists/${shared}/sheets/${slug}`, { token }))
      .status;
  assert.equal(await read(friend, "convite-minha"), 200);
  assert.equal(await read(friend, "convite-fora"), 404);
  assert.equal(await read(stranger, "convite-minha"), 404);
  // Quem participa não muda a lista de quem criou.
  await call("PUT", path, {
    token: friend,
    body: { name: "Outra", slugs: [] },
  });
  await call("DELETE", path, { token: friend });
  assert.equal((await lists(friend))[0].name, "Ensaio");

  // Tirar a música da lista fecha a cifra dela.
  const smaller = { name: "Ensaio", slugs: ["convite-sem-cifra"] };
  await call("PUT", path, { token: owner, body: smaller });
  assert.equal(await read(friend, "convite-minha"), 404);
  await call("PUT", path, { token: owner, body: { name: "Ensaio", slugs } });

  // Remover alguém troca o link, para a pessoa não voltar por ele.
  const [member] = (await share(owner)).data.members;
  assert.equal(member.name, "quirino");
  const remove = `${path}/share/members/${member.id}`;
  await call("DELETE", remove, { token: stranger });
  assert.equal((await lists(friend)).length, 1);
  const after = (await call("DELETE", remove, { token: owner })).data;
  assert.deepEqual(after.members, []);
  assert.deepEqual(await lists(friend), []);
  assert.equal(await read(friend, "convite-minha"), 404);
  assert.equal((await join(friend)).status, 404);

  await join(friend, { code: after.code });
  await call("DELETE", `/shared-lists/${shared}`, { token: friend });
  assert.deepEqual(await lists(friend), []);
  await join(friend, { code: after.code });
  await call("DELETE", `${path}/share`, { token: owner });
  assert.deepEqual(await lists(friend), []);
  assert.deepEqual((await share(owner)).data, none);

  // Apagar a lista encerra o convite.
  const last = (await call("POST", `${path}/share`, { token: owner })).data;
  await join(friend, { code: last.code });
  await call("DELETE", path, { token: owner });
  assert.deepEqual(await lists(friend), []);
  assert.equal((await invite({ code: last.code })).status, 404);
});

const enterAsAdmin = async () =>
  (
    await call("POST", "/auth/login", {
      body: { email: "adm@exemplo.com", password: "senha-de-teste" },
    })
  ).data.token as string;

const declared = { rights: "authorized", note: "Autorizada pelo autor." };

test("a cifra aprovada pertence à música, não à conta", async () => {
  const [author, admin] = [await register("kaio"), await enterAsAdmin()];
  const publish = async (slug: string) => {
    const path = `/my/sheets/${slug}`;
    await call("PUT", path, { token: author, body: { text } });
    await call("POST", `${path}/publish`, { token: author, body: declared });
    const list = (await call("GET", "/review", { token: admin })).data;
    const { id } = list.find((sheet: { slug: string }) => sheet.slug === slug);
    const body = { approve: true, text };
    await call("POST", `/review/${id}`, { token: admin, body });
  };
  await publish("gloria");
  await publish("retirada");

  // Apagar a cópia da conta não mexe na música; pedir para retirar, sim.
  await call("DELETE", "/my/sheets/gloria", { token: author });
  assert.equal((await call("GET", "/sheets/gloria")).data.sender, "kaio");
  await call("DELETE", "/my/sheets/retirada/publish", { token: author });
  assert.equal((await call("GET", "/sheets/retirada")).status, 404);

  // Outra pessoa não retira a cifra de quem enviou.
  const other = await register("lara");
  await call("PUT", "/my/sheets/gloria", { token: other, body: { text } });
  await call("DELETE", "/my/sheets/gloria/publish", { token: other });
  assert.equal((await call("GET", "/sheets/gloria")).status, 200);
  assert.equal(
    (await call("DELETE", "/sheets/gloria", { token: other })).status,
    403,
  );

  const password = { token: author, body: { password: "senha-de-teste" } };
  await call("DELETE", "/auth/me", password);
  const { data } = await call("GET", "/sheets/gloria");
  assert.equal(data.text, text);
  assert.equal(data.sender, null);

  await call("DELETE", "/sheets/gloria", { token: admin });
  assert.equal((await call("GET", "/sheets/gloria")).status, 404);
});

test("quem administra publica e corrige sem fila, com declaração", async () => {
  const admin = await enterAsAdmin();
  const path = "/my/sheets/direta";
  await call("PUT", path, { token: admin, body: { text } });
  assert.equal(
    (await call("POST", `${path}/publish`, { token: admin, body: {} })).status,
    400,
  );
  const { data } = await call("POST", `${path}/publish`, {
    token: admin,
    body: declared,
  });
  assert.equal(data.status, "published");
  await call("PUT", path, { token: admin, body: { text: "D\nnova" } });
  assert.equal((await call("GET", "/sheets/direta")).data.text, "D\nnova");
});

test("quem administra publica várias em domínio público de uma vez", async () => {
  const [admin, other] = [await enterAsAdmin(), await register("mauro")];
  const slugs = ["lote-a", "lote-b"];
  for (const token of [admin, other])
    for (const slug of [...slugs, "lote-fora"])
      await call("PUT", `/my/sheets/${slug}`, { token, body: { text } });
  const publish = (token: string, body: unknown) =>
    call("POST", "/my/sheets/publish", { token, body });
  const note = "Hinos de autores mortos há mais de 70 anos.";

  assert.equal((await publish(other, { slugs, note })).status, 403);
  assert.equal((await publish(admin, { slugs })).status, 400);
  assert.equal((await publish(admin, { slugs: [], note })).status, 400);
  // Com uma cifra que não existe, nenhuma vai ao ar.
  const missing = { slugs: [...slugs, "lote-inexistente"], note };
  assert.equal((await publish(admin, missing)).status, 404);
  assert.equal((await call("GET", "/sheets/lote-a")).status, 404);

  await call("POST", "/my/sheets/lote-a/publish", {
    token: admin,
    body: declared,
  });
  assert.deepEqual((await publish(admin, { slugs, note })).data, ["lote-b"]);
  assert.equal((await call("GET", "/sheets/lote-a")).data.note, declared.note);
  const { data } = await call("GET", "/sheets/lote-b");
  assert.deepEqual([data.rights, data.note], ["public-domain", note]);
  assert.equal((await call("GET", "/sheets/lote-fora")).status, 404);
});

test("qualquer pessoa avisa um problema e só o administrador lê", async () => {
  const [admin, visitor] = [await enterAsAdmin(), await register("rute")];
  const path = "/my/sheets/com-aviso";
  await call("PUT", path, { token: admin, body: { text } });
  await call("POST", `${path}/publish`, { token: admin, body: declared });

  const report = { slug: "com-aviso", message: "O refrão está errado." };
  const send = (body: unknown) => call("POST", "/reports", { body });
  assert.equal((await send({ ...report, message: " " })).status, 400);
  assert.equal((await send({ ...report, contact: "abc" })).status, 400);
  assert.equal((await send({ ...report, slug: "sem-cifra" })).status, 404);
  assert.equal((await send({ ...report, contact: "" })).status, 201);
  const contact = "autor@exemplo.com";
  assert.equal((await send({ ...report, contact })).status, 201);

  assert.equal((await call("GET", "/reports")).status, 401);
  assert.equal((await call("GET", "/reports", { token: visitor })).status, 403);
  const { data } = await call("GET", "/reports", { token: admin });
  assert.deepEqual(
    data.map((item: { contact: string | null }) => item.contact),
    [null, contact],
  );
  assert.equal(data[0].message, report.message);

  const item = `/reports/${data[0].id}`;
  assert.equal((await call("DELETE", item, { token: visitor })).status, 403);
  assert.equal((await call("DELETE", item, { token: admin })).status, 204);
  const left = (await call("GET", "/reports", { token: admin })).data;
  assert.deepEqual(left, [data[1]]);
});

test("a busca acha trechos dentro das cifras publicadas", async () => {
  const admin = await enterAsAdmin();
  const publish = async (slug: string, sheet: string) => {
    const path = `/my/sheets/${slug}`;
    await call("PUT", path, { token: admin, body: { text: sheet } });
    await call("POST", `${path}/publish`, { token: admin, body: declared });
  };
  await publish(
    "busca-um",
    "Título: Canção do teste\nAutor: Fulano\nTom: G\n\n[Refrão]\nG    D/F#\nA coragem da manhã\nEm      C7M(9)\n\u200bacende o farol\n[G]no [D]cais azul",
  );
  await publish("busca-dois", "Tom: C\n\nC  G\noutra letra qualquer");
  const privateSheet = { text: "C  G\num segredo guardado aqui" };
  await call("PUT", "/my/sheets/busca-privada", {
    token: admin,
    body: privateSheet,
  });
  const search = async (query: string) =>
    (await call("GET", `/search?q=${encodeURIComponent(query)}`)).data;

  const found = {
    slug: "busca-um",
    title: "Canção do teste",
    artist: "Fulano",
  };
  assert.deepEqual(await search("CORAGEM da manha"), [
    { ...found, excerpt: "A coragem da manhã" },
  ]);
  // O trecho passa de uma linha para outra e ignora os acordes do meio.
  assert.deepEqual(await search("da manhã acende o farol, no cais"), [
    { ...found, excerpt: "A coragem da manhã" },
  ]);
  assert.deepEqual(await search("canção do teste"), [found]);
  assert.equal((await search("busca dois"))[0].slug, "busca-dois");
  // Só no começo de palavra: "agem" não acha "coragem".
  assert.deepEqual(await search("agem"), []);
  assert.deepEqual(await search("refrão"), []);
  assert.deepEqual(await search("segredo guardado"), []);
  assert.equal((await call("GET", "/search?q=a")).status, 400);
  assert.equal((await call("GET", "/search")).status, 400);

  await call("PUT", "/my/sheets/busca-um", {
    token: admin,
    body: { text: "Tom: G\n\nG  D\nletra corrigida agora" },
  });
  assert.deepEqual(await search("acende o farol"), []);
  assert.equal((await search("letra corrigida")).length, 1);
  await call("DELETE", "/sheets/busca-um", { token: admin });
  assert.deepEqual(await search("letra corrigida"), []);
});

const waitForEmails = async (count: number) => {
  for (let i = 0; i < 100 && sent.length < count; i += 1)
    await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(sent.length, count);
};
const forgot = (email: string) =>
  call("POST", "/auth/forgot", { body: { email } });
const tokenIn = ({ text }: Email) =>
  text.match(/https:\/\/site\.exemplo\/reset#(\S+)/)?.[1];

test("troca a senha pelo link do e-mail, uma única vez", async () => {
  const oldSession = await register("nina");
  const known = await forgot("Nina@exemplo.com");
  await waitForEmails(1);
  const unknown = await forgot("ninguem@exemplo.com");
  assert.deepEqual(known, unknown);
  assert.equal(sent[0].to, "nina@exemplo.com");

  const token = tokenIn(sent[0]);
  const saved = await database.query("SELECT * FROM password_resets");
  assert.ok(token && !JSON.stringify(saved).includes(token));

  const reset = (body: object) => call("POST", "/auth/reset", { body });
  assert.equal((await reset({ token, password: "curta" })).status, 400);
  const password = "senha-bem-nova";
  assert.equal((await reset({ token: "errado", password })).status, 400);
  assert.equal((await reset({ token, password })).status, 204);
  assert.equal((await reset({ token, password })).status, 400);

  const login = (attempt: string) =>
    call("POST", "/auth/login", {
      body: { email: "nina@exemplo.com", password: attempt },
    });
  assert.equal((await login("senha-de-teste")).status, 401);
  assert.equal((await login(password)).status, 200);
  assert.equal(
    (await call("GET", "/auth/me", { token: oldSession })).status,
    401,
  );
  assert.equal(sent.length, 1);
});

test("o link de senha vence e os pedidos têm limite por conta", async () => {
  await register("olga");
  sent.length = 0;
  for (let count = 1; count <= 3; count += 1) {
    await forgot("olga@exemplo.com");
    await waitForEmails(count);
  }
  await forgot("olga@exemplo.com");
  await new Promise((resolve) => setTimeout(resolve, 200));
  assert.equal(sent.length, 3);

  await database.query(
    "UPDATE password_resets SET expires_at = now() - interval '1 minute'",
  );
  const body = { token: tokenIn(sent[0]), password: "senha-bem-nova" };
  assert.equal((await call("POST", "/auth/reset", { body })).status, 400);
});

test("sem serviço de e-mail, avisa que não está disponível", async () => {
  const plain = createApp({ database, allowedOrigins: [ORIGIN] }).listen(0);
  if (!plain.listening)
    await new Promise((resolve) => plain.once("listening", resolve));
  const { port } = plain.address() as AddressInfo;
  const response = await fetch(`http://localhost:${port}/auth/forgot`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "ana@exemplo.com" }),
  });
  assert.equal(response.status, 503);
  plain.close();
});

test("as músicas em alta somam as visitas dos últimos 30 dias", async () => {
  const view = (slug: string) => call("POST", "/views", { body: { slug } });
  await Promise.all(["alta", "alta", "alta", "media", "media"].map(view));
  assert.equal((await view("alta")).status, 204);
  assert.equal((await view("com espaço")).status, 400);
  await database.query(
    `INSERT INTO song_views (slug, day, total) VALUES
     ('antiga', current_date - 30, 99), ('recente', current_date - 29, 5)`,
  );
  const { data } = await call("GET", "/views/trending");
  assert.deepEqual(data, ["recente", "alta", "media"]);
});

test("limita as visitas seguidas do mesmo endereço", async () => {
  const limited = createApp({
    database,
    allowedOrigins: [ORIGIN],
    viewLimit: 1,
  }).listen(0);
  if (!limited.listening)
    await new Promise((resolve) => limited.once("listening", resolve));
  const { port } = limited.address() as AddressInfo;
  const view = async () => {
    const response = await fetch(`http://localhost:${port}/views`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: "limite" }),
    });
    return response.status;
  };
  assert.equal(await view(), 204);
  assert.equal(await view(), 429);
  limited.close();
});
