import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../../src/db/client';
import { deleteGrado, getGradoBySlug, listGrados, reorderGrados, saveGrado } from '../../src/db/repo/grados';
import { createTestDb } from '../helpers/db';

const input = (slug: string) => ({ slug, siglas: slug.toUpperCase(), nombre: `Grado ${slug}`, descripcion: 'Desc', enlaces: [] });

describe('grados repo', () => {
  let db: Db;
  beforeEach(async () => {
    db = await createTestDb();
  });

  it('inserta con orden creciente y busca por slug', async () => {
    const a = await saveGrado(db, input('a'));
    const b = await saveGrado(db, input('b'));
    expect(b.orden).toBe(a.orden + 1);
    expect((await getGradoBySlug(db, 'b'))?.id).toBe(b.id);
    expect(await getGradoBySlug(db, 'zz')).toBeNull();
  });

  it('actualiza con id', async () => {
    const a = await saveGrado(db, input('a'));
    const upd = await saveGrado(db, { ...input('a'), nombre: 'Nuevo' }, a.id);
    expect(upd.nombre).toBe('Nuevo');
    expect(upd.orden).toBe(a.orden);
  });

  it('rechaza slug repetido', async () => {
    await saveGrado(db, input('a'));
    await expect(saveGrado(db, input('a'))).rejects.toThrow('Ya existe un grado con ese identificador');
  });

  it('rechaza entrada inválida', async () => {
    await expect(saveGrado(db, { slug: '' })).rejects.toThrow();
  });

  it('reordena y borra', async () => {
    const a = await saveGrado(db, input('a'));
    const b = await saveGrado(db, input('b'));
    await reorderGrados(db, [b.id, a.id]);
    expect((await listGrados(db)).map((g) => g.id)).toEqual([b.id, a.id]);
    await deleteGrado(db, b.id);
    expect((await listGrados(db)).map((g) => g.id)).toEqual([a.id]);
  });
});
