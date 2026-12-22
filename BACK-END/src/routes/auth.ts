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

  const findByEmail = async (address: string) => {
    const [user] = await database.query<User & { password_hash: string }>(
      "SELECT * FROM users WHERE email = $1",
      [address],
    );
    return user;
  };

  router.post("/register", limiter, async (request, response) => {
    const body = registerBody.parse(request.body);
    const hash = await hashPassword(body.password);
    if (await findByEmail(body.email))
      throw new HttpError(409, "Já existe uma conta com este e-mail.");
    const [user] = await database.query<User>(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING *",
      [body.name, body.email, hash],
    );
    response.status(201).json({
      token: await createSession(database, user.id),
      user: publicUser(user),
    });
  });

  router.post("/login", limiter, async (request, response) => {
    const body = loginBody.parse(request.body);
    const user = await findByEmail(body.email);
    if (!(await checkPassword(body.password, user?.password_hash)) || !user)
      throw new HttpError(401, "E-mail ou senha incorretos.");
    response.json({
      token: await createSession(database, user.id),
      user: publicUser(user),
    });
  });

  router.post("/logout", async (request, response) => {
    await endSession(database, request);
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
      const user = await findByEmail(currentUser(response).email);
      const body = deleteBody.parse(request.body);
      if (!(await checkPassword(body.password, user?.password_hash)))
        throw new HttpError(403, "Senha incorreta.");
      await database.query("DELETE FROM users WHERE id = $1", [
        currentUser(response).id,
      ]);
      response.status(204).end();
    },
  );

  return router;
};
