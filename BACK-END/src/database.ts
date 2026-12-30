import { mkdirSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
import type { Pool } from "pg";

// Em sheets ficam as cifras de cada conta, que só a própria pessoa vê.
// Em song_sheets fica a cifra da música, que todos veem depois da revisão.
const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL UNIQUE CHECK (email = lower(email)),
    password_hash text NOT NULL,
    role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash text PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    token_hash text PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sheets (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    slug text NOT NULL,
    text text NOT NULL,
    status text NOT NULL DEFAULT 'private'
      CHECK (status IN ('private', 'pending', 'published', 'rejected')),
    rights text CHECK (rights IN ('own', 'authorized', 'public-domain')),
    rights_note text,
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, slug),
    CHECK (status = 'private' OR (rights IS NOT NULL AND rights_note IS NOT NULL))
  );

  CREATE TABLE IF NOT EXISTS song_sheets (
    slug text PRIMARY KEY,
    text text NOT NULL,
    rights text NOT NULL CHECK (rights IN ('own', 'authorized', 'public-domain')),
    rights_note text NOT NULL,
    contributor_id integer REFERENCES users (id) ON DELETE SET NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS reports (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug text NOT NULL,
    message text NOT NULL,
    contact text,
    created_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS lists (
    user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    id uuid NOT NULL,
    name text NOT NULL,
    slugs text[] NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, id)
  );

  CREATE TABLE IF NOT EXISTS list_shares (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id integer NOT NULL,
    list_id uuid NOT NULL,
    code text NOT NULL UNIQUE,
    UNIQUE (owner_id, list_id),
    FOREIGN KEY (owner_id, list_id) REFERENCES lists (user_id, id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS list_members (
    share_id uuid NOT NULL REFERENCES list_shares (id) ON DELETE CASCADE,
    user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    joined_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (share_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS song_views (
    slug text NOT NULL,
    day date NOT NULL,
    total integer NOT NULL,
    PRIMARY KEY (slug, day)
  );

  CREATE UNIQUE INDEX IF NOT EXISTS one_published_per_song
    ON sheets (slug) WHERE status = 'published';
`;

export type Query = <Row>(text: string, values?: unknown[]) => Promise<Row[]>;

export type Database = {
  query: Query;
  transaction: <Result>(
    run: (query: Query) => Promise<Result>,
  ) => Promise<Result>;
  close: () => Promise<void>;
};

const fromPool = (pool: Pool): Database => ({
  query: async <Row>(text: string, values?: unknown[]) =>
    (await pool.query(text, values)).rows as Row[],
  transaction: async (run) => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await run(
        async <Row>(text: string, values?: unknown[]) =>
          (await client.query(text, values)).rows as Row[],
      );
      await client.query("COMMIT");
      client.release();
      return result;
    } catch (error) {
      // Se nem o ROLLBACK funcionar, a conexão é descartada.
      await client.query("ROLLBACK").then(
        () => client.release(),
        () => client.release(true),
      );
      throw error;
    }
  },
  close: () => pool.end(),
});

const fromEmbedded = (embedded: PGlite): Database => ({
  query: async <Row>(text: string, values?: unknown[]) =>
    (await embedded.query<Row>(text, values)).rows,
  transaction: (run) =>
    embedded.transaction((transaction) =>
      run(
        async <Row>(text: string, values?: unknown[]) =>
          (await transaction.query<Row>(text, values)).rows,
      ),
    ),
  close: () => embedded.close(),
});

// Na hospedagem usa o PostgreSQL de DATABASE_URL. Sem ele, usa um PostgreSQL
// embutido, que guarda os dados em uma pasta e não precisa de instalação.
const connect = async (url: string | undefined, directory?: string) => {
  if (url) {
    if (!/^postgres(ql)?:\/\//.test(url))
      throw new Error("DATABASE_URL precisa começar com postgresql://");
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({
      connectionString: url,
      max: 5,
      connectionTimeoutMillis: 20_000,
    });
    // O banco gratuito dorme e derruba conexões paradas. A próxima consulta reconecta.
    pool.on("error", (error) =>
      console.warn("Conexão perdida:", error.message),
    );
    return fromPool(pool);
  }
  const { PGlite } = await import("@electric-sql/pglite");
  if (directory) mkdirSync(directory, { recursive: true });
  return fromEmbedded(await PGlite.create(directory));
};

export const openDatabase = async ({
  url,
  directory,
}: { url?: string; directory?: string } = {}) => {
  const database = await connect(url, directory);
  await database.transaction(async (query) => {
    for (const statement of schema.split(";\n\n")) await query(statement);
  });
  return database;
};

// Só promove quem já tem conta, então crie a conta antes de definir o e-mail.
export const promoteAdmin = async (database: Database, email: string) => {
  const [user] = await database.query(
    "UPDATE users SET role = 'admin' WHERE email = $1 RETURNING id",
    [email.trim().toLowerCase()],
  );
  return user !== undefined;
};
