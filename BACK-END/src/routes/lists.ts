import { randomBytes } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { currentUser, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";
import { slugParam } from "./sheets.ts";

const MAX_LISTS = 100;

// O site cria o identificador, para a lista existir antes de chegar ao servidor.
export const idParam = z.uuid("Lista inválida.");
const memberParam = z.coerce
  .number("Participante inválido.")
  .int("Participante inválido.")
  .positive("Participante inválido.")
  .max(2 ** 31 - 1, "Participante inválido.");
const listBody = z.object({
  name: z
    .string("Informe o nome da lista.")
    .trim()
    .min(1, "Informe o nome da lista.")
    .max(80, "Nome longo demais."),
  slugs: z
    .array(slugParam, "Envie as músicas da lista.")
    .max(200, "O limite é de 200 músicas por lista.")
    .refine(
      (slugs) => new Set(slugs).size === slugs.length,
      "A lista tem músicas repetidas.",
    ),
});

const newCode = () => randomBytes(16).toString("base64url");

export const listRoutes = (database: Database) => {
  const router = Router();
  router.use(requireUser(database));

  router.get("/", async (_request, response) => {
    response.json(
      await database.query(
        "SELECT id, name, slugs FROM lists WHERE user_id = $1 ORDER BY created_at, id",
        [currentUser(response).id],
      ),
    );
  });

  router.put("/:id", async (request, response) => {
    const id = idParam.parse(request.params.id);
    const { name, slugs } = listBody.parse(request.body);
    const userId = currentUser(response).id;
    const [{ others }] = await database.query<{ others: number }>(
      "SELECT count(*)::int AS others FROM lists WHERE user_id = $1 AND id <> $2",
      [userId, id],
    );
    if (others >= MAX_LISTS)
      throw new HttpError(409, `O limite é de ${MAX_LISTS} listas por conta.`);
    const [list] = await database.query(
      `INSERT INTO lists (user_id, id, name, slugs) VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, id) DO UPDATE SET
         name = excluded.name, slugs = excluded.slugs
       RETURNING id, name, slugs`,
      [userId, id, name, slugs],
    );
    response.json(list);
  });

  router.delete("/:id", async (request, response) => {
    await database.query("DELETE FROM lists WHERE user_id = $1 AND id = $2", [
      currentUser(response).id,
      idParam.parse(request.params.id),
    ]);
    response.status(204).end();
  });

  const findShare = async (ownerId: number, listId: string) => {
    const [share] = await database.query<{ id: string; code: string }>(
      "SELECT id, code FROM list_shares WHERE owner_id = $1 AND list_id = $2",
      [ownerId, listId],
    );
    if (!share) return { code: null, members: [] };
    const members = await database.query<{ id: number; name: string }>(
      `SELECT users.id, name FROM list_members JOIN users ON users.id = user_id
       WHERE share_id = $1 ORDER BY joined_at, users.id`,
      [share.id],
    );
    return { code: share.code, members };
  };

  router.get("/:id/share", async (request, response) => {
    const id = idParam.parse(request.params.id);
    response.json(await findShare(currentUser(response).id, id));
  });

  router.post("/:id/share", async (request, response) => {
    const id = idParam.parse(request.params.id);
    const userId = currentUser(response).id;
    // Pedir de novo devolve o mesmo convite, para os links já enviados valerem.
    await database.query(
      `INSERT INTO list_shares (owner_id, list_id, code)
       SELECT user_id, id, $3 FROM lists WHERE user_id = $1 AND id = $2
       ON CONFLICT (owner_id, list_id) DO NOTHING`,
      [userId, id, newCode()],
    );
    const share = await findShare(userId, id);
    if (!share.code) throw new HttpError(404, "Lista não encontrada.");
    response.json(share);
  });

  router.delete("/:id/share", async (request, response) => {
    await database.query(
      "DELETE FROM list_shares WHERE owner_id = $1 AND list_id = $2",
      [currentUser(response).id, idParam.parse(request.params.id)],
    );
    response.status(204).end();
  });

  router.delete("/:id/share/members/:member", async (request, response) => {
    const id = idParam.parse(request.params.id);
    const member = memberParam.parse(request.params.member);
    const userId = currentUser(response).id;
    await database.transaction(async (query) => {
      const removed = await query(
        `DELETE FROM list_members USING list_shares
         WHERE share_id = list_shares.id AND owner_id = $1 AND list_id = $2
           AND list_members.user_id = $3
         RETURNING share_id`,
        [userId, id, member],
      );
      // Com o link antigo a pessoa voltaria, então ele deixa de valer.
      if (removed.length > 0)
        await query(
          "UPDATE list_shares SET code = $3 WHERE owner_id = $1 AND list_id = $2",
          [userId, id, newCode()],
        );
    });
    response.json(await findShare(userId, id));
  });

  return router;
};
