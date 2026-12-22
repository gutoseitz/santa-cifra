import { Router } from "express";
import { z } from "zod";
import { currentUser, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";

const MAX_SHEETS = 2000;

const slugParam = z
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
  "slug, text, status, rights, rights_note AS note, updated_at AS updatedAt";

export const publicSheetRoutes = (database: Database) => {
  const router = Router();

  router.get("/", (_request, response) => {
    const sheets = database
      .prepare("SELECT slug FROM sheets WHERE status = 'published'")
      .all();
    response.json(sheets.map(({ slug }) => slug));
  });

  router.get("/:slug", (request, response) => {
    const sheet = database
      .prepare(
        `SELECT slug, text, rights, rights_note AS note, users.name AS sender
         FROM sheets JOIN users ON users.id = user_id
         WHERE slug = ? AND status = 'published'`,
      )
      .get(slugParam.parse(request.params.slug));
    if (!sheet)
      throw new HttpError(404, "Esta música não tem cifra publicada.");
    response.json(sheet);
  });

  return router;
};

export const mySheetRoutes = (database: Database) => {
  const router = Router();
  router.use(requireUser(database));

  const find = (userId: number, slug: string) =>
    database
      .prepare(`SELECT ${columns} FROM sheets WHERE user_id = ? AND slug = ?`)
      .get(userId, slug);

  router.get("/", (_request, response) => {
    response.json(
      database
        .prepare(
          `SELECT ${columns} FROM sheets WHERE user_id = ? ORDER BY slug`,
        )
        .all(currentUser(response).id),
    );
  });

  router.put("/:slug", (request, response) => {
    const slug = slugParam.parse(request.params.slug);
    const { text } = textBody.parse(request.body);
    const user = currentUser(response);
    const existing = find(user.id, slug);

    if (!existing) {
      const row = database
        .prepare("SELECT count(*) AS total FROM sheets WHERE user_id = ?")
        .get(user.id);
      if (Number(row?.total) >= MAX_SHEETS)
        throw new HttpError(
          409,
          `O limite é de ${MAX_SHEETS} cifras por conta.`,
        );
    }
    // Quem muda uma cifra já aprovada precisa de nova revisão.
    database
      .prepare(
        `INSERT INTO sheets (user_id, slug, text) VALUES (?, ?, ?)
         ON CONFLICT (user_id, slug) DO UPDATE SET
           text = excluded.text,
           updated_at = CURRENT_TIMESTAMP,
           status = CASE
             WHEN text = excluded.text OR ? = 'admin' THEN status
             WHEN status = 'private' THEN 'private'
             ELSE 'pending'
           END`,
      )
      .run(user.id, slug, text, user.role);
    response.json(find(user.id, slug));
  });

  router.delete("/:slug", (request, response) => {
    database
      .prepare("DELETE FROM sheets WHERE user_id = ? AND slug = ?")
      .run(currentUser(response).id, slugParam.parse(request.params.slug));
    response.status(204).end();
  });

  router.post("/:slug/publish", (request, response) => {
    const slug = slugParam.parse(request.params.slug);
    const { rights, note } = publishBody.parse(request.body);
    const userId = currentUser(response).id;
    const existing = find(userId, slug);
    if (!existing) throw new HttpError(404, "Salve a cifra antes de publicar.");
    if (existing.status === "published")
      throw new HttpError(409, "Esta cifra já está publicada.");
    database
      .prepare(
        `UPDATE sheets SET status = 'pending', rights = ?, rights_note = ?
         WHERE user_id = ? AND slug = ?`,
      )
      .run(rights, note, userId, slug);
    response.json(find(userId, slug));
  });

  router.delete("/:slug/publish", (request, response) => {
    const slug = slugParam.parse(request.params.slug);
    const userId = currentUser(response).id;
    database
      .prepare(
        "UPDATE sheets SET status = 'private' WHERE user_id = ? AND slug = ?",
      )
      .run(userId, slug);
    const sheet = find(userId, slug);
    if (!sheet) throw new HttpError(404, "Cifra não encontrada.");
    response.json(sheet);
  });

  return router;
};
