import { randomBytes } from "node:crypto";
import { hashPassword, hashToken } from "./auth.ts";
import type { Database } from "./database.ts";
import type { SendEmail } from "./email.ts";
import { HttpError } from "./errors.ts";

const VALID_MINUTES = 60;
const MAX_OPEN_REQUESTS = 3;

export const requestReset = async (
  database: Database,
  sendEmail: SendEmail,
  siteUrl: string,
  email: string,
) => {
  await database.query("DELETE FROM password_resets WHERE expires_at < now()");
  const token = randomBytes(32).toString("base64url");
  // Não cria nada se a conta não existe ou se já pediu demais nesta hora.
  const [created] = await database.query(
    `INSERT INTO password_resets (token_hash, user_id, expires_at)
     SELECT $1, id, now() + make_interval(mins => $2) FROM users
     WHERE email = $3
       AND (SELECT count(*) FROM password_resets WHERE user_id = users.id) < $4
     RETURNING user_id`,
    [hashToken(token), VALID_MINUTES, email, MAX_OPEN_REQUESTS],
  );
  if (!created) return;
  await sendEmail({
    to: email,
    subject: "Criar uma nova senha no Tom da Missa",
    // O código vai depois do # para não aparecer nos registros de nenhum servidor.
    text: `Alguém pediu para trocar a senha da sua conta no Tom da Missa.

Para criar uma nova senha, abra este endereço:
${siteUrl}/reset#${token}

Ele vale por 1 hora e só pode ser usado uma vez.

Se não foi você, ignore este e-mail. Sua senha continua a mesma.`,
  });
};

export const resetPassword = async (
  database: Database,
  token: string,
  password: string,
) => {
  const hash = await hashPassword(password);
  await database.transaction(async (query) => {
    const [reset] = await query<{ user_id: number }>(
      `DELETE FROM password_resets
       WHERE token_hash = $1 AND expires_at > now() RETURNING user_id`,
      [hashToken(token)],
    );
    if (!reset)
      throw new HttpError(
        400,
        "Este link venceu ou já foi usado. Peça um novo.",
      );
    await query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      hash,
      reset.user_id,
    ]);
    // Quem estava com a senha antiga sai de todos os aparelhos.
    await query("DELETE FROM sessions WHERE user_id = $1", [reset.user_id]);
    await query("DELETE FROM password_resets WHERE user_id = $1", [
      reset.user_id,
    ]);
  });
};
