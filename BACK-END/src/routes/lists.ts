import { Router } from "express";
import { z } from "zod";
import { currentUser, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";
import { slugParam } from "./sheets.ts";

const MAX_LISTS = 100;

// O site cria o identificador, para a lista existir antes de chegar ao servidor.
const idParam = z.uuid("Lista inválida.");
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

  return router;
};
