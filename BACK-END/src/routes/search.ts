import { Router } from "express";
import { z } from "zod";
import type { Database } from "../database.ts";
import { createSheetSearch, normalize } from "../sheetSearch.ts";

const searchQuery = z.object({
  q: z
    .string("Digite o que procurar.")
    .max(200, "Busca longa demais.")
    .refine(
      (text) => normalize(text).length >= 3,
      "Digite pelo menos 3 letras.",
    ),
});

export const searchRoutes = (database: Database, checkInterval?: number) => {
  const router = Router();
  const search = createSheetSearch(database, checkInterval);

  router.get("/", async (request, response) => {
    response.json(await search(searchQuery.parse(request.query).q));
  });

  return router;
};
