import { asc, eq, sql } from 'drizzle-orm';
import { gradoInputSchema } from '../../lib/schemas';
import type { Db } from '../client';
import { grados } from '../schema';

export type Grado = typeof grados.$inferSelect;

export function listGrados(db: Db): Promise<Grado[]> {
  return db.select().from(grados).orderBy(asc(grados.orden));
}

export async function getGradoBySlug(db: Db, slug: string): Promise<Grado | null> {
  const [row] = await db.select().from(grados).where(eq(grados.slug, slug));
  return row ?? null;
}

function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === '23505' || err?.cause?.code === '23505';
}

export async function saveGrado(db: Db, input: unknown, id?: number): Promise<Grado> {
  const data = gradoInputSchema.parse(input);
  try {
    if (id === undefined) {
      const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${grados.orden}), -1)` }).from(grados);
      const [row] = await db.insert(grados).values({ ...data, orden: Number(max) + 1 }).returning();
      return row;
    }
    const [row] = await db.update(grados).set(data).where(eq(grados.id, id)).returning();
    if (!row) throw new Error('El grado no existe');
    return row;
  } catch (e) {
    if (isUniqueViolation(e)) throw new Error('Ya existe un grado con ese identificador');
    throw e;
  }
}

export async function deleteGrado(db: Db, id: number): Promise<void> {
  await db.delete(grados).where(eq(grados.id, id));
}

export async function reorderGrados(db: Db, ids: number[]): Promise<void> {
  await Promise.all(ids.map((id, orden) => db.update(grados).set({ orden }).where(eq(grados.id, id))));
}
