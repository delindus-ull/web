import { asc, eq, sql } from 'drizzle-orm';
import { serieInputSchema } from '../../lib/schemas';
import { slugify } from '../../lib/slug';
import type { Db } from '../client';
import { series } from '../schema';
import { uniqueSlug } from './slugs';

export type Serie = typeof series.$inferSelect;

export function listSeries(db: Db): Promise<Serie[]> {
  return db.select().from(series).orderBy(asc(series.orden));
}

export async function createSerie(db: Db, input: unknown): Promise<Serie> {
  const data = serieInputSchema.parse(input);
  const slug = await uniqueSlug(db, series, slugify(data.titulo) || 'serie');
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${series.orden}), -1)` }).from(series);
  const [row] = await db
    .insert(series)
    .values({ slug, titulo: data.titulo, descripcion: data.descripcion ?? null, orden: Number(max) + 1 })
    .returning();
  return row;
}

export async function updateSerie(db: Db, id: number, input: unknown): Promise<Serie> {
  const data = serieInputSchema.parse(input);
  const [row] = await db
    .update(series)
    .set({ titulo: data.titulo, descripcion: data.descripcion ?? null })
    .where(eq(series.id, id))
    .returning();
  if (!row) throw new Error('La serie no existe');
  return row;
}

export async function deleteSerie(db: Db, id: number): Promise<void> {
  await db.delete(series).where(eq(series.id, id));
}
