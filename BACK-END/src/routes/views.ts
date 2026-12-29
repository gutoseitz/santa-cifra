import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import type { Database } from "../database.ts";
import { slugParam } from "./sheets.ts";

const TRENDING_DAYS = 30;
// O site mostra menos: a sobra cobre músicas que saíram do catálogo.
const TRENDING_LIMIT = 20;

const viewBody = z.object({ slug: slugParam });

type Options = { database: Database; viewLimit: number };

export const viewRoutes = ({ database, viewLimit }: Options) => {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: viewLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Muitas visitas seguidas. Espere 15 minutos." },
  });

  // Guarda só o total de cada dia, sem nada sobre quem visitou.
  router.post("/", limiter, async (request, response) => {
    const { slug } = viewBody.parse(request.body);
    await database.query(
      `INSERT INTO song_views (slug, day, total) VALUES ($1, current_date, 1)
       ON CONFLICT (slug, day) DO UPDATE SET total = song_views.total + 1`,
      [slug],
    );
    response.status(204).end();
  });

  router.get("/trending", async (_request, response) => {
    const songs = await database.query<{ slug: string }>(
      `SELECT slug FROM song_views
       WHERE day > current_date - $1::int
       GROUP BY slug ORDER BY sum(total) DESC, max(day) DESC, slug
       LIMIT $2`,
      [TRENDING_DAYS, TRENDING_LIMIT],
    );
    response.json(songs.map(({ slug }) => slug));
  });

  return router;
};
