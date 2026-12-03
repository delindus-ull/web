import { del } from '@vercel/blob';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Db } from '../../src/db/client';
import { getSection } from '../../src/db/repo/sections';
import { listGrados } from '../../src/db/repo/grados';
import { sections } from '../../src/db/schema';
import { deleteGrado, reorderGrados, saveGrado, saveSection } from '../../src/actions/handlers';
import { createTestDb } from '../helpers/db';

vi.mock('@vercel/blob', () => ({ del: vi.fn() }));

const admin = { locals: { adminEmail: 'delindus@ull.edu.es' } as App.Locals };
const anon = { locals: { adminEmail: null } as App.Locals };
const pie = { nombreLegal: 'Delegación', nci: '123', cif: 'G123' };
const grado = (slug: string) => ({ slug, siglas: slug.toUpperCase(), nombre: `Grado ${slug}`, descripcion: 'Desc', enlaces: [] });

describe('saveSection action', () => {
  let db: Db;
  beforeEach(async () => {
    db = await createTestDb();
  });

  it('rechaza sin sesión con UNAUTHORIZED', async () => {
    await expect(saveSection({ key: 'pie', data: pie }, anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    expect(await db.select().from(sections)).toHaveLength(0);
  });

  it('devuelve BAD_REQUEST con issues por campo y no toca la base de datos', async () => {
    const err = await saveSection(
      { key: 'avisos', data: [{ texto: 'Hola', url: 'javascript:alert(1)', visibleHasta: '2026-01-01' }] },
      admin,
      db,
    ).catch((e) => e);
    expect(err).toMatchObject({ code: 'BAD_REQUEST', type: 'AstroActionInputError' });
    expect(err.issues).toEqual([expect.objectContaining({ path: [0, 'url'], message: 'URL no válida' })]);
    expect(await db.select().from(sections)).toHaveLength(0);
  });

  it('documentos: rechaza la forma antigua al escribir', async () => {
    const data = { institucionales: [{ titulo: 't', url: 'https://ull.es' }], reglamentos: [] };
    await expect(saveSection({ key: 'documentos', data }, admin, db)).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    expect(await db.select().from(sections)).toHaveLength(0);
  });

  it('documentos: con grupos y claves antiguas, guarda los grupos', async () => {
    const grupos = [{ titulo: 'Actas', documentos: [{ titulo: 't', url: 'https://ull.es' }] }];
    await saveSection({ key: 'documentos', data: { grupos, institucionales: [], reglamentos: [] } }, admin, db);
    expect(await getSection(db, 'documentos')).toEqual({ grupos });
  });

  it('rechaza una clave de sección desconocida', async () => {
    await expect(saveSection({ key: 'nope' as never, data: {} }, admin, db)).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('guarda datos válidos, normalizando URLs', async () => {
    expect(await saveSection({ key: 'pie', data: pie }, admin, db)).toEqual({ ok: true });
    expect(await getSection(db, 'pie')).toEqual(pie);
    await saveSection({ key: 'avisos', data: [{ texto: 'Hola', url: ' www.ull.es ', visibleHasta: '2026-01-01' }] }, admin, db);
    expect((await getSection(db, 'avisos'))?.[0].url).toBe('https://www.ull.es');
  });

  it('equipo: borra los blobs de las fotos que ya no se usan', async () => {
    const f = (n: string) => `https://x.public.blob.vercel-storage.com/equipo/${n}.webp`;
    const m = (nombre: string, fotoUrl?: string) => ({ nombre, cargo: 'Vocal', fotoUrl });
    await saveSection({ key: 'equipo', data: [m('Ana', f('ana')), m('Luis', f('luis')), m('Eva', f('eva'))] }, admin, db);
    expect(del).not.toHaveBeenCalled();
    await saveSection({ key: 'equipo', data: [m('Ana', f('ana2')), m('Eva', f('eva'))] }, admin, db);
    expect(del).toHaveBeenCalledWith([f('ana'), f('luis')]);
  });

  it('equipo: nunca borra URLs ajenas a sus blobs', async () => {
    vi.mocked(del).mockClear();
    const ajenas = ['https://x.public.blob.vercel-storage.com/actividades/1/a.webp', 'https://www.ull.es/foto.jpg'];
    await saveSection({ key: 'equipo', data: ajenas.map((fotoUrl, i) => ({ nombre: `M${i}`, cargo: 'Vocal', fotoUrl })) }, admin, db);
    await saveSection({ key: 'equipo', data: [] }, admin, db);
    expect(del).not.toHaveBeenCalled();
  });
});

describe('grados actions', () => {
  let db: Db;
  beforeEach(async () => {
    db = await createTestDb();
  });

  it('exigen sesión', async () => {
    await expect(saveGrado(grado('a'), anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(deleteGrado({ id: 1 }, anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(reorderGrados({ ids: [1] }, anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
  });

  it('crea, edita, reordena y borra', async () => {
    const { id: a } = await saveGrado(grado('a'), admin, db);
    const { id: b } = await saveGrado(grado('b'), admin, db);
    await saveGrado({ id: a, ...grado('a'), nombre: 'Nuevo' }, admin, db);
    await reorderGrados({ ids: [b, a] }, admin, db);
    expect((await listGrados(db)).map((g) => [g.id, g.nombre])).toEqual([[b, 'Grado b'], [a, 'Nuevo']]);
    await deleteGrado({ id: b }, admin, db);
    expect((await listGrados(db)).map((g) => g.id)).toEqual([a]);
  });

  it('devuelve BAD_REQUEST en el campo slug si ya existe y con datos inválidos', async () => {
    const { id } = await saveGrado(grado('a'), admin, db);
    await expect(saveGrado({ id, ...grado('a') }, admin, db)).resolves.toEqual({ ok: true, id });
    const dup = await saveGrado(grado('a'), admin, db).catch((e) => e);
    expect(dup).toMatchObject({ code: 'BAD_REQUEST', issues: [expect.objectContaining({ path: ['slug'] })] });
    const bad = await saveGrado({ ...grado('b'), enlaces: [{ texto: 'x', url: 'data:x' }] }, admin, db).catch((e) => e);
    expect(bad).toMatchObject({ code: 'BAD_REQUEST', issues: [expect.objectContaining({ path: ['enlaces', 0, 'url'] })] });
    await expect(reorderGrados({ ids: ['x'] } as never, admin, db)).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});
