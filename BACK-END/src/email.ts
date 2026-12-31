export type Email = { to: string; subject: string; text: string };
export type SendEmail = (email: Email) => Promise<void>;

// O Render gratuito bloqueia SMTP, então o envio usa a API web do Brevo.
export const brevoSender =
  (apiKey: string, from: string): SendEmail =>
  async ({ to, subject, text }) => {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: { name: "Tom da Missa", email: from },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    // O corpo da resposta fica fora do registro porque pode citar o e-mail da pessoa.
    if (!response.ok)
      throw new Error(`O Brevo recusou o envio (${response.status}).`);
  };
