import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import type { NextFunction, Request, Response } from "express";
import type { Database } from "./database.ts";
import { HttpError } from "./errors.ts";

const scrypt = promisify<string, Buffer, number, object, Buffer>(
  scryptCallback,
);
const KEY_LENGTH = 64;
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const SESSION_DAYS = 30;

export type User = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
};

export const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const key = await scrypt(password.normalize(), salt, KEY_LENGTH, COST);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
};

// Sem conta, compara com uma senha qualquer para o tempo de resposta não revelar o e-mail.
const unknownUserHash = await hashPassword(randomBytes(16).toString("hex"));

export const checkPassword = async (password: string, stored?: string) => {
  const [salt, key] = (stored ?? unknownUserHash)
    .split(":")
    .map((part) => Buffer.from(part, "hex"));
  const candidate = await scrypt(password.normalize(), salt, KEY_LENGTH, COST);
  return timingSafeEqual(candidate, key) && stored !== undefined;
};

// O banco guarda só o resumo do token: quem ler o banco não consegue entrar.
export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export const createSession = async (database: Database, userId: number) => {
  const token = randomBytes(32).toString("base64url");
  await database.query("DELETE FROM sessions WHERE expires_at < now()");
  await database.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [hashToken(token), userId, SESSION_DAYS],
  );
  return token;
};

const tokenOf = (request: Request) =>
  request.headers.authorization?.match(/^Bearer (\S+)$/)?.[1] ?? "";

export const endSession = (database: Database, request: Request) =>
  database.query("DELETE FROM sessions WHERE token_hash = $1", [
    hashToken(tokenOf(request)),
  ]);

export const requireUser =
  (database: Database) =>
  async (request: Request, response: Response, next: NextFunction) => {
    const [user] = await database.query<User>(
      `SELECT users.id, name, email, role
       FROM sessions JOIN users ON users.id = user_id
       WHERE token_hash = $1 AND expires_at > now()`,
      [hashToken(tokenOf(request))],
    );
    if (!user) throw new HttpError(401, "Entre na sua conta para continuar.");
    response.locals.user = user;
    next();
  };

export const currentUser = (response: Response) => response.locals.user as User;

export const requireAdmin = (
  _request: Request,
  response: Response,
  next: NextFunction,
) => {
  if (currentUser(response).role !== "admin")
    throw new HttpError(403, "Só quem administra o site pode fazer isso.");
  next();
};
