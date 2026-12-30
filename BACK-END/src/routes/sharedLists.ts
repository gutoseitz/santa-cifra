import { Router } from "express";
import { z } from "zod";
import { currentUser, requireUser } from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";
import { idParam } from "./lists.ts";
import { slugParam } from "./sheets.ts";

const MAX_MEMBERS = 100;
const MAX_JOINED = 100;

// O código vai no corpo do pedido para não aparecer nos registros do servidor.
const codeBody = z.object({
  code: z.string("Convite inválido.").regex(/^[\w-]{22}$/, "Convite inválido."),
});

type Invite = {
  id: string;
  ownerId: number;
  name: string;
  owner: string;
  songs: number;
};

export const sharedListRoutes = (database: Database) => {
  const router = Router();

  const findInvite = async (body: unknown) => {
    const { code } = codeBody.parse(body);
    const [invite] = await database.query<Invite>(
      `SELECT list_shares.id, owner_id AS "ownerId", lists.name,
         users.name AS owner, cardinality(slugs) AS songs
       FROM list_shares
       JOIN lists ON lists.user_id = owner_id AND lists.id = list_id
       JOIN users ON users.id = owner_id
       WHERE code = $1`,
      [code],
    );
    if (!invite)
      throw new HttpError(
        404,
        "Este convite não vale mais. Peça um novo link a quem enviou.",
      );
    return invite;
  };

  // Mostra o convite antes de a pessoa entrar na conta.
  router.post("/invite", async (request, response) => {
    const { name, owner, songs } = await findInvite(request.body);
    response.json({ name, owner, songs });
  });

  router.use(requireUser(database));

  router.post("/join", async (request, response) => {
    const { id, ownerId } = await findInvite(request.body);
    const userId = currentUser(response).id;
    if (ownerId === userId)
      throw new HttpError(409, "Esta lista já é sua. Envie o link a um amigo.");
    await database.transaction(async (query) => {
      // A trava faz duas entradas ao mesmo tempo respeitarem o limite.
      await query("SELECT 1 FROM list_shares WHERE id = $1 FOR UPDATE", [id]);
      const [{ members, joined, inside }] = await query<{
        members: number;
        joined: number;
        inside: boolean;
      }>(
        `SELECT
           count(*) FILTER (WHERE share_id = $1)::int AS members,
           count(*) FILTER (WHERE user_id = $2)::int AS joined,
           coalesce(bool_or(share_id = $1 AND user_id = $2), false) AS inside
         FROM list_members WHERE share_id = $1 OR user_id = $2`,
        [id, userId],
      );
      if (inside) return;
      if (members >= MAX_MEMBERS)
        throw new HttpError(409, "Esta lista já tem gente demais.");
      if (joined >= MAX_JOINED)
        throw new HttpError(
          409,
          `O limite é de ${MAX_JOINED} listas de amigos por conta.`,
        );
      await query(
        "INSERT INTO list_members (share_id, user_id) VALUES ($1, $2)",
        [id, userId],
      );
    });
    response.json({ id });
  });

  // sheetSlugs são as músicas sem cifra pública em que vale a cifra de quem criou a lista.
  router.get("/", async (_request, response) => {
    response.json(
      await database.query(
        `SELECT list_shares.id, lists.name, slugs, users.name AS owner,
           ARRAY(
             SELECT slug FROM sheets
             WHERE sheets.user_id = owner_id AND slug = ANY(slugs)
               AND NOT EXISTS (
                 SELECT 1 FROM song_sheets WHERE song_sheets.slug = sheets.slug
               )
             ORDER BY slug
           ) AS "sheetSlugs"
         FROM list_members
         JOIN list_shares ON list_shares.id = share_id
         JOIN lists ON lists.user_id = owner_id AND lists.id = list_id
         JOIN users ON users.id = owner_id
         WHERE list_members.user_id = $1
         ORDER BY joined_at, list_shares.id`,
        [currentUser(response).id],
      ),
    );
  });

  // Só abre para quem participa, e só as músicas que estão na lista agora.
  router.get("/:id/sheets/:slug", async (request, response) => {
    const [sheet] = await database.query(
      `SELECT text FROM list_members
       JOIN list_shares ON list_shares.id = share_id
       JOIN lists ON lists.user_id = owner_id AND lists.id = list_id
       JOIN sheets ON sheets.user_id = owner_id AND slug = ANY(slugs)
       WHERE share_id = $1 AND list_members.user_id = $2 AND slug = $3
         AND NOT EXISTS (
           SELECT 1 FROM song_sheets WHERE song_sheets.slug = sheets.slug
         )`,
      [
        idParam.parse(request.params.id),
        currentUser(response).id,
        slugParam.parse(request.params.slug),
      ],
    );
    if (!sheet) throw new HttpError(404, "Cifra não encontrada nesta lista.");
    response.json(sheet);
  });

  router.delete("/:id", async (request, response) => {
    await database.query(
      "DELETE FROM list_members WHERE share_id = $1 AND user_id = $2",
      [idParam.parse(request.params.id), currentUser(response).id],
    );
    response.status(204).end();
  });

  return router;
};
