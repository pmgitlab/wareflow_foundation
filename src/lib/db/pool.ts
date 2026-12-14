import { Pool } from 'pg';

const globalForPg = globalThis as unknown as { wareflowPool?: Pool };

export function getPool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured.');
  if (!globalForPg.wareflowPool) {
    globalForPg.wareflowPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.PG_POOL_MAX ?? 5),
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
      ...(process.env.PG_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {}),
    });
  }
  return globalForPg.wareflowPool;
}
