import { expect, test } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb } from '../helpers/db';
import { actividades, fotos, series } from '../../src/db/schema';

test('fotos se borran con su actividad y portada queda null al borrar la foto', async () => {
  const db = await createTestDb();
  const [a] = await db.insert(actividades).values({ slug: 'x', titulo: 'X', fecha: '2026-09-15', resumen: '' }).returning();
  const [f] = await db.insert(fotos).values({ actividadId: a.id, blobUrl: 'u', thumbUrl: 't', ancho: 1, alto: 1, bytes: 1, orden: 0 }).returning();
  await db.update(actividades).set({ portadaFotoId: f.id }).where(eq(actividades.id, a.id));
  await db.delete(fotos).where(eq(fotos.id, f.id));
  expect((await db.select().from(actividades))[0].portadaFotoId).toBeNull();
  await db.delete(actividades);
  expect(await db.select().from(fotos)).toHaveLength(0);
});

test('borrar una serie deja sus actividades sueltas', async () => {
  const db = await createTestDb();
  const [s] = await db.insert(series).values({ slug: 's', titulo: 'S', orden: 0 }).returning();
  await db.insert(actividades).values({ slug: 'y', serieId: s.id, titulo: 'Y', fecha: '2026-09-15', resumen: '' });
  await db.delete(series).where(eq(series.id, s.id));
  expect((await db.select().from(actividades))[0].serieId).toBeNull();
});
