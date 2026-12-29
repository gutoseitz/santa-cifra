import { Router } from "express";
import { z } from "zod";
import { currentUser, requireAdmin, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";
import { publishToSong } from "../songSheets.ts";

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

// Em lote só vale domínio público: autorização e autoria mudam de música para música.
const publishManyBody = z.object({
  slugs: z
    .array(slugParam, "Escolha as cifras.")
    .min(1, "Escolha pelo menos uma cifra.")
    .max(MAX_SHEETS, "São cifras demais de uma vez."),
  note: publishBody.shape.note,
});

const columns =
  'slug, text, status, rights, rights_note AS note, updated_at AS "updatedAt"';

type Sheet = { slug: string; text: string; status: string };

export const publicSheetRoutes = (database: Database) => {
  const router = Router();

  router.get("/", async (_request, response) => {
    const sheets = await database.query<Sheet>(
      "SELECT slug FROM song_sheets ORDER BY slug",
    );
    response.json(sheets.map(({ slug }) => slug));
  });

  router.get("/:slug", async (request, response) => {
    const [sheet] = await database.query(
      `SELECT slug, text, rights, rights_note AS note, users.name AS sender
       FROM song_sheets LEFT JOIN users ON users.id = contributor_id
       WHERE slug = $1`,
      [slugParam.parse(request.params.slug)],
    );
    if (!sheet)
      throw new HttpError(404, "Esta música não tem cifra publicada.");
    response.json(sheet);
  });

  router.delete(
    "/:slug",
    requireUser(database),
    requireAdmin,
    async (request, response) => {
      const slug = slugParam.parse(request.params.slug);
      await database.transaction(async (query) => {
        await query("DELETE FROM song_sheets WHERE slug = $1", [slug]);
        await query(
          "UPDATE sheets SET status = 'private' WHERE slug = $1 AND status = 'published'",
          [slug],
        );
      });
      response.status(204).end();
    },
  );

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
    // A música continua com a versão aprovada até a mudança passar pela revisão.
    const sheet = await database.transaction(async (query) => {
      const [saved] = await query<Sheet & { id: number }>(
        `INSERT INTO sheets (user_id, slug, text) VALUES ($1, $2, $3)
         ON CONFLICT (user_id, slug) DO UPDATE SET
           text = excluded.text,
           updated_at = now(),
           status = CASE
             WHEN sheets.text = excluded.text OR $4 = 'admin' THEN sheets.status
             WHEN sheets.status = 'private' THEN 'private'
             ELSE 'pending'
           END
         RETURNING id, ${columns}`,
        [user.id, slug, text, user.role],
      );
      if (user.role === "admin" && saved.status === "published")
        await publishToSong(query, saved.id);
      const { id: _id, ...visible } = saved;
      return visible;
    });
    response.json(sheet);
  });

  router.delete("/:slug", async (request, response) => {
    await database.query(
      "DELETE FROM sheets WHERE user_id = $1 AND slug = $2",
      [currentUser(response).id, slugParam.parse(request.params.slug)],
    );
    response.status(204).end();
  });

  router.post("/publish", requireAdmin, async (request, response) => {
    const { slugs, note } = publishManyBody.parse(request.body);
    const user = currentUser(response);
    // Tudo ou nada: se uma falhar, nenhuma vai ao ar.
    const published = await database.transaction(async (query) => {
      const sheets = await query<{ id: number; slug: string; status: string }>(
        `SELECT id, slug, status FROM sheets
         WHERE user_id = $1 AND slug = ANY($2::text[]) ORDER BY slug FOR UPDATE`,
        [user.id, slugs],
      );
      if (sheets.length < new Set(slugs).size)
        throw new HttpError(404, "Salve todas as cifras antes de publicar.");
      // As que já estão no ar mantêm a declaração que têm.
      const waiting = sheets.filter(({ status }) => status !== "published");
      await query(
        `UPDATE sheets SET status = 'pending', rights = 'public-domain', rights_note = $1
         WHERE id = ANY($2::int[])`,
        [note, waiting.map(({ id }) => id)],
      );
      for (const { id } of waiting) await publishToSong(query, id);
      return waiting.map(({ slug }) => slug);
    });
    response.json(published);
  });

  router.post("/:slug/publish", async (request, response) => {
    const slug = slugParam.parse(request.params.slug);
    const { rights, note } = publishBody.parse(request.body);
    const user = currentUser(response);
    const existing = await find(user.id, slug);
    if (!existing) throw new HttpError(404, "Salve a cifra antes de publicar.");
    if (existing.status === "published")
      throw new HttpError(409, "Esta cifra já está publicada.");
    await database.transaction(async (query) => {
      const [{ id }] = await query<{ id: number }>(
        `UPDATE sheets SET status = 'pending', rights = $1, rights_note = $2
         WHERE user_id = $3 AND slug = $4 RETURNING id`,
        [rights, note, user.id, slug],
      );
      // Quem administra já é quem revisa.
      if (user.role === "admin") await publishToSong(query, id);
    });
    response.json(await find(user.id, slug));
  });

  router.delete("/:slug/publish", async (request, response) => {
    const slug = slugParam.parse(request.params.slug);
    const userId = currentUser(response).id;
    await database.transaction(async (query) => {
      await query(
        "DELETE FROM song_sheets WHERE slug = $1 AND contributor_id = $2",
        [slug, userId],
      );
      await query(
        "UPDATE sheets SET status = 'private' WHERE slug = $1 AND user_id = $2",
        [slug, userId],
      );
    });
    const sheet = await find(userId, slug);
    if (!sheet) throw new HttpError(404, "Cifra não encontrada.");
    response.json(sheet);
  });

  return router;
};
