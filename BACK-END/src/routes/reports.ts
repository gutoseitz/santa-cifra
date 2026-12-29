import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { requireAdmin, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";
import { slugParam } from "./sheets.ts";

const MAX_REPORTS = 500;

const reportBody = z.object({
  slug: slugParam,
  message: z
    .string("Conte qual é o problema.")
    .trim()
    .min(5, "Conte qual é o problema.")
    .max(1000, "Mensagem longa demais."),
  contact: z
    .union([z.literal(""), z.email().max(200)], "E-mail inválido.")
    .optional(),
});
const idParam = z.coerce
  .number("Aviso inválido.")
  .int("Aviso inválido.")
  .positive("Aviso inválido.")
  .max(2 ** 31 - 1, "Aviso inválido.");

type Options = { database: Database; attemptLimit: number };

export const reportRoutes = ({ database, attemptLimit }: Options) => {
  const router = Router();
  const signedIn = requireUser(database);
  const limiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: attemptLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Muitos avisos seguidos. Espere 15 minutos." },
  });

  // Qualquer pessoa pode avisar, mesmo sem conta.
  router.post("/", limiter, async (request, response) => {
    const { slug, message, contact } = reportBody.parse(request.body);
    const [published] = await database.query(
      "SELECT 1 FROM song_sheets WHERE slug = $1",
      [slug],
    );
    if (!published)
      throw new HttpError(404, "Esta música não tem cifra publicada.");
    const [created] = await database.query(
      `INSERT INTO reports (slug, message, contact)
       SELECT $1, $2, $3 WHERE (SELECT count(*) FROM reports) < $4
       RETURNING id`,
      [slug, message, contact || null, MAX_REPORTS],
    );
    if (!created)
      throw new HttpError(
        503,
        "Há avisos demais esperando. Tente de novo outro dia.",
      );
    response.status(201).json({ ok: true });
  });

  router.get("/", signedIn, requireAdmin, async (_request, response) => {
    response.json(
      await database.query(
        `SELECT id, slug, message, contact, created_at AS "createdAt"
         FROM reports ORDER BY id`,
      ),
    );
  });

  router.delete("/:id", signedIn, requireAdmin, async (request, response) => {
    await database.query("DELETE FROM reports WHERE id = $1", [
      idParam.parse(request.params.id),
    ]);
    response.status(204).end();
  });

  return router;
};
