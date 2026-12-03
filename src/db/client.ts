import { neon } from '@neondatabase/serverless';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import * as schema from './schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

let db: Db | undefined;
let pglitePath: string | undefined;

export function getDb(): Db {
  if (db) return db;
  const url = process.env.DATABASE_URL ?? import.meta.env?.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL no está definida');
  if (url.startsWith('pglite:')) {
    const path = url.slice('pglite:'.length);
    pglitePath = path;
    // pglite and neon-http drivers do not structurally match PgDatabase's HKT generic
    db = drizzlePglite(path, { schema }) as unknown as Db;
  } else {
    db = drizzleNeon(neon(url), { schema }) as unknown as Db;
  }
  return db;
}

export async function migrateDb(): Promise<void> {
  const database = getDb() as never;
  const migrationsFolder = 'drizzle';
  if (pglitePath !== undefined) {
    const { mkdirSync } = await import('node:fs');
    mkdirSync(pglitePath, { recursive: true });
    const { migrate } = await import('drizzle-orm/pglite/migrator');
    await migrate(database, { migrationsFolder });
  } else {
    const { migrate } = await import('drizzle-orm/neon-http/migrator');
    await migrate(database, { migrationsFolder });
  }
}
