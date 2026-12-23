import { Router } from "express";
import { z } from "zod";
import { currentUser, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";

const MAX_SHEETS = 2000;

export const slugParam = z
  .string()
  .regex(/^[\p{L}\p{N}-]{1,150}$/u, "Endereço da música inválido.");
const textBody = z.object({
  text: z
    .string("Envie o texto da cifra.")
    .max(50_000, "A cifra é grande demais.")
    .refine((text) => text.trim() !== "", "A cifra está vazia."),
});
const publishBody = z.object({
  rights: z.enum(
    ["own", "authorized", "public-domain"],
    "Informe por que a cifra pode ser publicada.",
  ),
  note: z
    .string("Explique de quem são os direitos.")
    .trim()
    .min(5, "Explique de quem são os direitos.")
    .max(500, "Explicação longa demais."),
});

const columns =
  'slug, text, status, rights, rights_note AS note, updated_at AS "updatedAt"';

type Sheet = { slug: string; text: string; status: string };

export const publicSheetRoutes = (database: Database) => {
  const router = Router();

  router.get("/", async (_request, response) => {
    const sheets = await database.query<Sheet>(
      "SELECT slug FROM sheets WHERE status = 'published' ORDER BY slug",
    );
    response.json(sheets.map(({ slug }) => slug));
  });

  router.get("/:slug", async (request, response) => {
    const [sheet] = await database.query(
      `SELECT slug, text, rights, rights_note AS note, users.name AS sender
       FROM sheets JOIN users ON users.id = user_id
       WHERE slug = $1 AND status = 'published'`,
      [slugParam.parse(request.params.slug)],
    );
    if (!sheet)
      throw new HttpError(404, "Esta música não tem cifra publicada.");
    response.json(sheet);
  });

  return router;
};

export const mySheetRoutes = (database: Database) => {
  const router = Router();
  router.use(requireUser(database));

  const find = async (userId: number, slug: string) => {
    const [sheet] = await database.query<Sheet>(
      `SELECT ${columns} FROM sheets WHERE user_id = $1 AND slug = $2`,
      [userId, slug],
    );
    return sheet;
  };

  router.get("/", async (_request, response) => {
    response.json(
      await database.query(
        `SELECT ${columns} FROM sheets WHERE user_id = $1 ORDER BY slug`,
        [currentUser(response).id],
      ),
    );
  });

  router.put("/:slug", async (request, response) => {
    const slug = slugParam.parse(request.params.slug);
    const { text } = textBody.parse(request.body);
    const user = currentUser(response);

    if (!(await find(user.id, slug))) {
      const [{ total }] = await database.query<{ total: number }>(
        "SELECT count(*)::int AS total FROM sheets WHERE user_id = $1",
        [user.id],
      );
      if (total >= MAX_SHEETS)
        throw new HttpError(
          409,
          `O limite é de ${MAX_SHEETS} cifras por conta.`,
        );
    }
    // Quem muda uma cifra já aprovada precisa de nova revisão.
    const [sheet] = await database.query(
      `INSERT INTO sheets (user_id, slug, text) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, slug) DO UPDATE SET
         text = excluded.text,
         updated_at = now(),
         status = CASE
           WHEN sheets.text = excluded.text OR $4 = 'admin' THEN sheets.status
           WHEN sheets.status = 'private' THEN 'private'
           ELSE 'pending'
         END
       RETURNING ${columns}`,
      [user.id, slug, text, user.role],
    );
    response.json(sheet);
  });

  router.delete("/:slug", async (request, response) => {
    await database.query(
      "DELETE FROM sheets WHERE user_id = $1 AND slug = $2",
      [currentUser(response).id, slugParam.parse(request.params.slug)],
    );
    response.status(204).end();
  });

  router.post("/:slug/publish", async (request, response) => {
    const slug = slugParam.parse(request.params.slug);
    const { rights, note } = publishBody.parse(request.body);
    const userId = currentUser(response).id;
    const existing = await find(userId, slug);
    if (!existing) throw new HttpError(404, "Salve a cifra antes de publicar.");
    if (existing.status === "published")
      throw new HttpError(409, "Esta cifra já está publicada.");
    const [sheet] = await database.query(
      `UPDATE sheets SET status = 'pending', rights = $1, rights_note = $2
       WHERE user_id = $3 AND slug = $4 RETURNING ${columns}`,
      [rights, note, userId, slug],
    );
    response.json(sheet);
  });

  router.delete("/:slug/publish", async (request, response) => {
    const [sheet] = await database.query(
      `UPDATE sheets SET status = 'private'
       WHERE user_id = $1 AND slug = $2 RETURNING ${columns}`,
      [currentUser(response).id, slugParam.parse(request.params.slug)],
    );
    if (!sheet) throw new HttpError(404, "Cifra não encontrada.");
    response.json(sheet);
  });

  return router;
};
