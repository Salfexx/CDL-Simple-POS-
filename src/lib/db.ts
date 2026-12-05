import { neon } from '@neondatabase/serverless';

/**
 * Resolves the Neon PostgreSQL connection string, preferring an explicit
 * NEON_DATABASE_URL override or any *.neon.tech env var so Vercel storage
 * integrations (e.g. Prisma Postgres) do not hijack DATABASE_URL.
 */
export function getDatabaseUrl(): string {
  if (process.env.NEON_DATABASE_URL) {
    return process.env.NEON_DATABASE_URL;
  }

  const candidates = [
    process.env.DATABASE_URL,
    process.env.DATABASE_URL_UNPOOLED,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_URL_NON_POOLING,
  ];

  const neonUrl = candidates.find((url) => url && url.includes('neon.tech'));
  if (neonUrl) {
    return neonUrl;
  }

  return process.env.DATABASE_URL || '';
}

/**
 * Returns a Neon serverless SQL client configured with the resolved database URL.
 */
export function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error('Database connection URL is not configured. Set NEON_DATABASE_URL or DATABASE_URL.');
  }
  return neon(url);
}
