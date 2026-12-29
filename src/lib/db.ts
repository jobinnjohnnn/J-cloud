import postgres from "postgres";

let client: ReturnType<typeof postgres> | undefined;
export function controlDb() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  client ??= postgres(process.env.DATABASE_URL, {
    max: 5, idle_timeout: 20, connect_timeout: 10,
    ssl: "require", prepare: false,
  });
  return client;
}
export async function ensureSchema() {
  const sql = controlDb();
  await sql`
    CREATE TABLE IF NOT EXISTS jc_databases (
      id text PRIMARY KEY, neon_project_id text NOT NULL UNIQUE,
      name text NOT NULL, region text NOT NULL, description text NOT NULL DEFAULT '',
      database_name text NOT NULL, role_name text NOT NULL,
      connection_ciphertext text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
      last_activity_at timestamptz
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS jc_projects (
      id text PRIMARY KEY, name text NOT NULL, description text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS jc_database_projects (
      database_id text NOT NULL REFERENCES jc_databases(id) ON DELETE CASCADE,
      project_id text NOT NULL REFERENCES jc_projects(id) ON DELETE CASCADE,
      PRIMARY KEY(database_id, project_id)
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS jc_settings (
      key text PRIMARY KEY, value text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS jc_login_attempts (
      id bigserial PRIMARY KEY, attempted_at timestamptz NOT NULL DEFAULT now(), success boolean NOT NULL
    )`;
}
