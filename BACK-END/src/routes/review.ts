import { Router } from "express";
import { z } from "zod";
import { requireAdmin, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";

const idParam = z.coerce
  .number("Cifra inválida.")
  .int("Cifra inválida.")
  .positive("Cifra inválida.")
  .max(2 ** 31 - 1, "Cifra inválida.");
// O texto confirma que a decisão vale para a versão que a pessoa leu.
const reviewBody = z.object({
  approve: z.boolean("Informe se a cifra foi aprovada."),
  text: z.string("Envie o texto revisado."),
});

export const reviewRoutes = (database: Database) => {
  const router = Router();
  router.use(requireUser(database), requireAdmin);

  router.get("/", async (_request, response) => {
    response.json(
      await database.query(
        `SELECT sheets.id, slug, text, rights, rights_note AS note,
           users.name AS sender, users.email AS "senderEmail",
           EXISTS (
             SELECT 1 FROM sheets AS other
             WHERE other.slug = sheets.slug AND other.status = 'published'
           ) AS "replacesOther"
         FROM sheets JOIN users ON users.id = user_id
         WHERE status = 'pending' ORDER BY updated_at`,
      ),
    );
  });

  router.post("/:id", async (request, response) => {
    const id = idParam.parse(request.params.id);
    const { approve, text } = reviewBody.parse(request.body);

    await database.transaction(async (query) => {
      // A trava impede que a cifra mude entre a conferência e a aprovação.
      const [sheet] = await query<{ slug: string; text: string }>(
        "SELECT slug, text FROM sheets WHERE id = $1 AND status = 'pending' FOR UPDATE",
        [id],
      );
      if (!sheet) throw new HttpError(404, "Esta cifra não está em revisão.");
      if (sheet.text !== text)
        throw new HttpError(409, "A cifra mudou. Leia a nova versão.");
      if (approve)
        await query(
          "UPDATE sheets SET status = 'private' WHERE slug = $1 AND status = 'published'",
          [sheet.slug],
        );
      await query("UPDATE sheets SET status = $1 WHERE id = $2", [
        approve ? "published" : "rejected",
        id,
      ]);
    });
    response.status(204).end();
  });

  return router;
};
