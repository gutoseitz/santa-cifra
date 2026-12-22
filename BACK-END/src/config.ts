export const config = {
  port: Number(process.env.PORT ?? 3333),
  databaseFile: process.env.DATABASE_FILE ?? "data/santa-cifra.db",
  allowedOrigins: (
    process.env.ALLOWED_ORIGINS ??
    "http://localhost:5173,http://localhost:5174,http://localhost:5175"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  trustedProxies: Number(process.env.TRUSTED_PROXIES ?? 0),
};
