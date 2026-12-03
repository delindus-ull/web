import { beforeEach, describe, expect, it } from 'vitest';
import { ZodError } from 'zod';
import type { Db } from '../../src/db/client';
import { getSection, saveSection } from '../../src/db/repo/sections';
import { sections } from '../../src/db/schema';
import { createTestDb } from '../helpers/db';

const pie = { nombreLegal: 'Delegación', nci: '123', cif: 'G123' };

describe('sections repo', () => {
  let db: Db;
  beforeEach(async () => {
    db = await createTestDb();
  });

  it('devuelve null si no hay datos', async () => {
    expect(await getSection(db, 'pie')).toBeNull();
  });

  it('guarda y recupera, y el upsert reemplaza', async () => {
    await saveSection(db, 'pie', pie);
    expect(await getSection(db, 'pie')).toEqual(pie);
    await saveSection(db, 'pie', { ...pie, cif: 'X' });
    expect((await getSection(db, 'pie'))?.cif).toBe('X');
  });

  it('rechaza datos inválidos sin tocar la base de datos', async () => {
    await expect(saveSection(db, 'contacto', { email: 'no-email' })).rejects.toBeInstanceOf(ZodError);
    expect(await db.select().from(sections)).toHaveLength(0);
  });

  it('lee documentos guardados con la forma antigua', async () => {
    const doc = { titulo: 'Estatutos', url: 'https://ull.es/e' };
    await db.insert(sections).values({ key: 'documentos', data: { institucionales: [doc], reglamentos: [] } });
    expect((await getSection(db, 'documentos'))?.grupos.map((g) => [g.titulo, g.documentos.length])).toEqual([
      ['Documentos institucionales', 1],
      ['Reglamentos de la ULL', 0],
    ]);
  });

  it('lanza si lo almacenado no cumple el esquema', async () => {
    await db.insert(sections).values({ key: 'pie', data: { viejo: true } });
    await expect(getSection(db, 'pie')).rejects.toBeInstanceOf(ZodError);
  });
});
