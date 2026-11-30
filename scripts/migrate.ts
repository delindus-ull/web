import { mkdirSync } from 'node:fs';
import { migrate as migrateNeon } from 'drizzle-orm/neon-http/migrator';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { getDb } from '../src/db/client';

const url = process.env.DATABASE_URL ?? '';
const migrationsFolder = 'drizzle';

if (url.startsWith('pglite:')) mkdirSync(url.slice('pglite:'.length), { recursive: true });

const db = getDb();
await (url.startsWith('pglite:') ? migratePglite(db as never, { migrationsFolder }) : migrateNeon(db as never, { migrationsFolder }));
console.log('Migraciones aplicadas');
