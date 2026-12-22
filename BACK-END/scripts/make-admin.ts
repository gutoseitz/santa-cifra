// Dá acesso à revisão de cifras. Uso: npm run make-admin -- email@exemplo.com
import { config } from "../src/config.ts";
import { openDatabase } from "../src/database.ts";

const email = process.argv[2];
if (!email) {
  console.error("Informe o e-mail da conta.");
  process.exit(1);
}

const { changes } = openDatabase(config.databaseFile)
  .prepare("UPDATE users SET role = 'admin' WHERE email = ?")
  .run(email);
if (!changes) {
  console.error(
    "Nenhuma conta com este e-mail. Crie a conta no site primeiro.",
  );
  process.exit(1);
}
console.log("Pronto. Esta conta agora revisa as cifras.");
