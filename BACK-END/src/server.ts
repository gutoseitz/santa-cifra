import { createApp } from "./app.ts";
import { config } from "./config.ts";
import { openDatabase } from "./database.ts";

const database = openDatabase(config.databaseFile);
const app = createApp({ ...config, database });

app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`API do SantaCifra em http://localhost:${config.port}`);
});
