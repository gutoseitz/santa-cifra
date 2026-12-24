export const config = {
  port: Number(process.env.PORT ?? 3333),
  databaseUrl: process.env.DATABASE_URL || undefined,
  databaseDirectory: process.env.DATABASE_DIRECTORY ?? "data/postgres",
  adminEmail: process.env.ADMIN_EMAIL || undefined,
  // Sem os dois, a API avisa que a recuperação de senha não está disponível.
  brevoApiKey: process.env.BREVO_API_KEY || undefined,
  emailFrom: process.env.EMAIL_FROM || undefined,
  siteUrl: (process.env.SITE_URL || "http://localhost:5173").replace(
    /\/+$/,
    "",
  ),
  allowedOrigins: (
    process.env.ALLOWED_ORIGINS ??
    "http://localhost:5173,http://localhost:5174,http://localhost:5175"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  trustedProxies: Number(process.env.TRUSTED_PROXIES ?? 0),
};
