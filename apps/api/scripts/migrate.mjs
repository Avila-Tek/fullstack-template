import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

// drizzle-kit is hoisted to the repo root and cannot resolve drizzle-orm,
// which npm installs under apps/api, so `drizzle-kit migrate` fails here.
// This applies the same SQL files with drizzle-orm's own migrator.
const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
loadEnv({ path: resolve(apiRoot, '.env') });

const connectionString =
  process.env.DATABASE ?? 'postgresql://postgres:postgres@localhost:5432/poc';
const pool = new pg.Pool({ connectionString });

try {
  await migrate(drizzle(pool), {
    migrationsFolder: resolve(apiRoot, 'drizzle'),
  });
  console.log('Migrations applied.');
} catch (error) {
  // The connection string holds the password: report the cause, never the URL.
  console.error(
    'Migration failed:',
    error instanceof Error ? error.message : error
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
