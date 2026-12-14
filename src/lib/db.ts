import { Pool } from "pg";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

function createPool(): Pool {
  const instance = new Pool({
    connectionString:
      process.env.DATABASE_URL ?? "postgresql://postgres:9230@localhost:5432/portal_peru",
    max: Number(process.env.DB_POOL_MAX ?? 12),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 4000,
    statement_timeout: 6000,
    query_timeout: 8000,
    allowExitOnIdle: true,
  });
  instance.on("error", () => undefined);
  return instance;
}

export const pool = globalForPg.pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}
