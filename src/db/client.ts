import { neon } from '@neondatabase/serverless';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import * as schema from './schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

let db: Db | undefined;

export function getDb(): Db {
  if (db) return db;
  const url = process.env.DATABASE_URL ?? import.meta.env?.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL no está definida');
  // pglite and neon-http drivers do not structurally match PgDatabase's HKT generic
  db = url.startsWith('pglite:')
    ? (drizzlePglite(url.slice('pglite:'.length), { schema }) as unknown as Db)
    : (drizzleNeon(neon(url), { schema }) as unknown as Db);
  return db;
}
