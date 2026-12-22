import { createApp } from "./app.ts";
import { config } from "./config.ts";
import { openDatabase, promoteAdmin } from "./database.ts";

const database = await openDatabase({
  url: config.databaseUrl,
  directory: config.databaseDirectory,
});
if (config.adminEmail && !(await promoteAdmin(database, config.adminEmail)))
  console.warn(
    "ADMIN_EMAIL ainda não tem conta. Crie a conta e reinicie a API.",
  );

const server = createApp({ ...config, database }).listen(
  config.port,
  (error) => {
    if (error) throw error;
    console.log(`API do SantaCifra em http://localhost:${config.port}`);
  },
);

const stop = () => {
  server.close(() => database.close().then(() => process.exit(0)));
  server.closeIdleConnections();
};
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
