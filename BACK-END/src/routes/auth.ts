import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import {
  checkPassword,
  createSession,
  currentUser,
  endSession,
  hashPassword,
  requireUser,
  type User,
} from "../auth.ts";
import type { Database } from "../database.ts";
import { HttpError } from "../errors.ts";

const email = z
  .string("Informe o e-mail.")
  .trim()
  .toLowerCase()
  .max(200, "E-mail longo demais.")
  .pipe(z.email("Informe um e-mail válido."));
const password = z
  .string("Informe a senha.")
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(200, "Senha longa demais.");

const registerBody = z.object({
  name: z
    .string("Informe o nome.")
    .trim()
    .min(1, "Informe o nome.")
    .max(80, "Nome longo demais."),
  email,
  password,
});
const loginBody = z.object({
  email,
  password: z.string("Informe a senha.").max(200, "Senha longa demais."),
});
const deleteBody = loginBody.pick({ password: true });

const publicUser = ({ id, name, email, role }: User): User => ({
  id,
  name,
  email,
  role,
});

export const authRoutes = (database: Database, attemptLimit: number) => {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: attemptLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Muitas tentativas. Espere 15 minutos." },
  });

  const findByEmail = (address: string) =>
    database.prepare("SELECT * FROM users WHERE email = ?").get(address) as
      (User & { password_hash: string }) | undefined;

  router.post("/register", limiter, async (request, response) => {
    const body = registerBody.parse(request.body);
    const hash = await hashPassword(body.password);
    if (findByEmail(body.email))
      throw new HttpError(409, "Já existe uma conta com este e-mail.");
    const user = database
      .prepare(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?) RETURNING *",
      )
      .get(body.name, body.email, hash) as User;
    response.status(201).json({
      token: createSession(database, user.id),
      user: publicUser(user),
    });
  });

  router.post("/login", limiter, async (request, response) => {
    const body = loginBody.parse(request.body);
    const user = findByEmail(body.email);
    if (!(await checkPassword(body.password, user?.password_hash)) || !user)
      throw new HttpError(401, "E-mail ou senha incorretos.");
    response.json({
      token: createSession(database, user.id),
      user: publicUser(user),
    });
  });

  router.post("/logout", (request, response) => {
    endSession(database, request);
    response.status(204).end();
  });

  router.get("/me", requireUser(database), (_request, response) => {
    response.json(currentUser(response));
  });

  router.delete(
    "/me",
    limiter,
    requireUser(database),
    async (request, response) => {
      const user = findByEmail(currentUser(response).email);
      const body = deleteBody.parse(request.body);
      if (!(await checkPassword(body.password, user?.password_hash)))
        throw new HttpError(403, "Senha incorreta.");
      database
        .prepare("DELETE FROM users WHERE id = ?")
        .run(currentUser(response).id);
      response.status(204).end();
    },
  );

  return router;
};
