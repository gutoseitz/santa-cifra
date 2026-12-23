import { Router } from "express";
import { z } from "zod";
import { requireAdmin, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";
import { publishToSong } from "../songSheets.ts";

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
             SELECT 1 FROM song_sheets WHERE song_sheets.slug = sheets.slug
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
      const [sheet] = await query<{ text: string }>(
        "SELECT text FROM sheets WHERE id = $1 AND status = 'pending' FOR UPDATE",
        [id],
      );
      if (!sheet) throw new HttpError(404, "Esta cifra não está em revisão.");
      if (sheet.text !== text)
        throw new HttpError(409, "A cifra mudou. Leia a nova versão.");
      if (approve) await publishToSong(query, id);
      else
        await query("UPDATE sheets SET status = 'rejected' WHERE id = $1", [
          id,
        ]);
    });
    response.status(204).end();
  });

  return router;
};
