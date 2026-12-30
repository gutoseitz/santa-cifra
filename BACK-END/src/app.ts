import cors from "cors";
import express from "express";
import type { Database } from "./database.ts";
import type { SendEmail } from "./email.ts";
import { handleError, notFound } from "./errors.ts";
import { authRoutes } from "./routes/auth.ts";
import { listRoutes } from "./routes/lists.ts";
import { reportRoutes } from "./routes/reports.ts";
import { reviewRoutes } from "./routes/review.ts";
import { searchRoutes } from "./routes/search.ts";
import { sharedListRoutes } from "./routes/sharedLists.ts";
import { mySheetRoutes, publicSheetRoutes } from "./routes/sheets.ts";
import { viewRoutes } from "./routes/views.ts";

type Options = {
  database: Database;
  allowedOrigins: string[];
  trustedProxies?: number;
  attemptLimit?: number;
  viewLimit?: number;
  searchInterval?: number;
  sendEmail?: SendEmail;
  siteUrl?: string;
};

export const createApp = ({
  database,
  allowedOrigins,
  trustedProxies = 0,
  attemptLimit = 20,
  viewLimit = 100,
  searchInterval,
  sendEmail,
  siteUrl = "",
}: Options) => {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", trustedProxies);
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json({ limit: "250kb" }));

  // O IP de quem pergunta mostra se TRUSTED_PROXIES está certo.
  app.get("/health", (request, response) => {
    response.json({ ok: true, ip: request.ip });
  });
  app.use("/auth", authRoutes({ database, attemptLimit, sendEmail, siteUrl }));
  app.use("/sheets", publicSheetRoutes(database));
  app.use("/search", searchRoutes(database, searchInterval));
  app.use("/my/sheets", mySheetRoutes(database));
  app.use("/my/lists", listRoutes(database));
  app.use("/shared-lists", sharedListRoutes(database));
  app.use("/reports", reportRoutes({ database, attemptLimit }));
  app.use("/review", reviewRoutes(database));
  app.use("/views", viewRoutes({ database, viewLimit }));
  app.use(notFound);
  app.use(handleError);
  return app;
};
