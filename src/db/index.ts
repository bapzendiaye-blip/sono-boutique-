import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __sonoBoutiquePostgresqlPool?: Pool;
};

function getPool() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required");

  if (!globalForDb.__sonoBoutiquePostgresqlPool) {
    globalForDb.__sonoBoutiquePostgresqlPool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return globalForDb.__sonoBoutiquePostgresqlPool;
}

function createDatabase() {
  return drizzle(getPool());
}

type Database = ReturnType<typeof createDatabase>;
let database: Database | undefined;

function getDatabase() {
  return (database ??= createDatabase());
}

// Next.js imports route modules while building. Resolve the connection only when
// a handler actually queries the database, so builds do not need production secrets.
export const db = new Proxy({} as Database, {
  get(_target, property) {
    const connection = getDatabase();
    const value = Reflect.get(connection, property, connection) as unknown;
    return typeof value === "function" ? value.bind(connection) : value;
  },
}) as Database;
