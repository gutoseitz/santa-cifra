import { Router } from "express";
import { z } from "zod";
import { requireAdmin, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";

const idParam = z.coerce.number("Cifra inválida.").int().positive();
// O texto confirma que a decisão vale para a versão que a pessoa leu.
const reviewBody = z.object({
  approve: z.boolean("Informe se a cifra foi aprovada."),
  text: z.string("Envie o texto revisado."),
});

export const reviewRoutes = (database: Database) => {
  const router = Router();
  router.use(requireUser(database), requireAdmin);

  router.get("/", (_request, response) => {
    response.json(
      database
        .prepare(
          `SELECT sheets.id, slug, text, rights, rights_note AS note,
             users.name AS sender, users.email AS senderEmail,
             EXISTS (
               SELECT 1 FROM sheets AS other
               WHERE other.slug = sheets.slug AND other.status = 'published'
             ) AS replacesOther
           FROM sheets JOIN users ON users.id = user_id
           WHERE status = 'pending' ORDER BY updated_at`,
        )
        .all()
        .map((sheet) => ({
          ...sheet,
          replacesOther: Boolean(sheet.replacesOther),
        })),
    );
  });

  router.post("/:id", (request, response) => {
    const id = idParam.parse(request.params.id);
    const { approve, text } = reviewBody.parse(request.body);
    const sheet = database
      .prepare(
        "SELECT slug, text FROM sheets WHERE id = ? AND status = 'pending'",
      )
      .get(id);
    if (!sheet) throw new HttpError(404, "Esta cifra não está em revisão.");
    if (sheet.text !== text)
      throw new HttpError(409, "A cifra mudou. Leia a nova versão.");

    database.exec("BEGIN IMMEDIATE");
    try {
      if (approve)
        database
          .prepare(
            "UPDATE sheets SET status = 'private' WHERE slug = ? AND status = 'published'",
          )
          .run(sheet.slug);
      database
        .prepare("UPDATE sheets SET status = ? WHERE id = ?")
        .run(approve ? "published" : "rejected", id);
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
    response.status(204).end();
  });

  return router;
};
