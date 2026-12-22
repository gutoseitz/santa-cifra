export const config = {
  port: Number(process.env.PORT ?? 3333),
  databaseUrl: process.env.DATABASE_URL || undefined,
  databaseDirectory: process.env.DATABASE_DIRECTORY ?? "data/postgres",
  adminEmail: process.env.ADMIN_EMAIL || undefined,
  allowedOrigins: (
    process.env.ALLOWED_ORIGINS ??
    "http://localhost:5173,http://localhost:5174,http://localhost:5175"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  trustedProxies: Number(process.env.TRUSTED_PROXIES ?? 0),
};
