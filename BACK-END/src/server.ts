import { createApp } from "./app.ts";
import { config } from "./config.ts";
import { openDatabase, promoteAdmin } from "./database.ts";
import { brevoSender } from "./email.ts";

const database = await openDatabase({
  url: config.databaseUrl,
  directory: config.databaseDirectory,
});
if (config.adminEmail && !(await promoteAdmin(database, config.adminEmail)))
  console.warn(
    "ADMIN_EMAIL ainda não tem conta. Crie a conta e reinicie a API.",
  );

const { brevoApiKey, emailFrom } = config;
const sendEmail =
  brevoApiKey && emailFrom ? brevoSender(brevoApiKey, emailFrom) : undefined;

const server = createApp({ ...config, database, sendEmail }).listen(
  config.port,
  (error) => {
    if (error) throw error;
    console.log(`API do Tom da Missa em http://localhost:${config.port}`);
  },
);

const stop = () => {
  server.close(() => database.close().then(() => process.exit(0)));
  server.closeIdleConnections();
};
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
