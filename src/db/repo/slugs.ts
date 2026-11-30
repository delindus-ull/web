import { like, or, eq } from 'drizzle-orm';
import type { Db } from '../client';
import type { actividades, series } from '../schema';

export async function uniqueSlug(db: Db, table: typeof actividades | typeof series, base: string): Promise<string> {
  const rows = await db
    .select({ slug: table.slug })
    .from(table)
    .where(or(eq(table.slug, base), like(table.slug, `${base}-%`)));
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}
