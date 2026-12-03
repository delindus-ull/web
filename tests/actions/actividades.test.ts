import { del } from '@vercel/blob';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Db } from '../../src/db/client';
import { getActividad, getActividadesPublicas, usedBytes } from '../../src/db/repo/actividades';
import { listSeries } from '../../src/db/repo/series';
import * as h from '../../src/actions/actividades';
import { createTestDb } from '../helpers/db';

vi.mock('@vercel/blob', () => ({ del: vi.fn() }));
vi.mock('../../src/db/repo/actividades', async (orig) => ({ ...(await orig<object>()), usedBytes: vi.fn() }));

const admin = { locals: { adminEmail: 'delindus@ull.edu.es' } as App.Locals };
const anon = { locals: { adminEmail: null } as App.Locals };
const url = (n: string) => `https://x.public.blob.vercel-storage.com/${n}.webp`;
const foto = (actividadId: number, n: string) => ({ actividadId, blobUrl: url(n), thumbUrl: url(`${n}-t`), ancho: 1600, alto: 1200, bytes: 100 });
const act = { titulo: 'Visita', fecha: '2026-03-01', resumen: 'Resumen', serieId: null };

describe('actions de actividades', () => {
  let db: Db;
  beforeEach(async () => {
    db = await createTestDb();
    vi.mocked(del).mockReset().mockResolvedValue(undefined);
    vi.mocked(usedBytes).mockReset().mockResolvedValue(0);
  });

  it('exigen sesión', async () => {
    await expect(h.createActividad(act, anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(h.addFoto(foto(1, 'a'), anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(h.deleteActividad({ id: 1 }, anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(h.getQuota({}, anon, db)).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    expect(del).not.toHaveBeenCalled();
  });

  it('crea, edita, publica y pasa a borrador', async () => {
    const { serie } = await h.createSerie({ titulo: 'Jornadas' }, admin, db);
    const { id } = await h.createActividad(act, admin, db);
    await h.updateActividad({ id, ...act, titulo: 'Visita a la central', serieId: serie.id }, admin, db);
    await h.setPublicada({ id, publicada: true }, admin, db);
    expect((await getActividadesPublicas(db)).series[0].anios[0].actividades[0].titulo).toBe('Visita a la central');
    await h.setPublicada({ id, publicada: false }, admin, db);
    expect((await getActividadesPublicas(db)).series).toEqual([]);
    const bad = await h.createActividad({ ...act, fecha: '2026-02-30' }, admin, db).catch((e) => e);
    expect(bad).toMatchObject({ code: 'BAD_REQUEST', issues: [expect.objectContaining({ path: ['fecha'] })] });
  });

  it('addFoto guarda ancho y alto y fija la portada', async () => {
    const { id } = await h.createActividad(act, admin, db);
    const { foto: f } = await h.addFoto(foto(id, 'a'), admin, db);
    expect(f).toMatchObject({ ancho: 1600, alto: 1200, bytes: 100, alt: '' });
    expect((await getActividad(db, id))?.portadaFotoId).toBe(f.id);
    expect(del).not.toHaveBeenCalled();
  });

  it('addFoto con la cuota llena borra los blobs recién subidos y devuelve un error', async () => {
    const { id } = await h.createActividad(act, admin, db);
    vi.mocked(usedBytes).mockResolvedValue(1_000_000_000);
    const err = await h.addFoto(foto(id, 'a'), admin, db).catch((e) => e);
    expect(err).toMatchObject({ code: 'FORBIDDEN', message: 'Se ha llenado el espacio de fotos. Borra fotos antiguas para subir nuevas.' });
    expect(del).toHaveBeenCalledWith([url('a'), url('a-t')]);
    expect((await getActividad(db, id))?.fotos).toEqual([]);
  });

  it('addFoto en una actividad que ya no existe borra los blobs', async () => {
    await expect(h.addFoto(foto(999, 'a'), admin, db)).rejects.toThrow();
    expect(del).toHaveBeenCalledWith([url('a'), url('a-t')]);
  });

  it('deleteActividad pasa a del todas las URLs', async () => {
    const { id } = await h.createActividad(act, admin, db);
    await h.addFoto(foto(id, 'a'), admin, db);
    await h.addFoto(foto(id, 'b'), admin, db);
    await h.deleteActividad({ id }, admin, db);
    expect(vi.mocked(del).mock.calls[0][0]).toEqual(expect.arrayContaining([url('a'), url('a-t'), url('b'), url('b-t')]));
    expect(vi.mocked(del).mock.calls[0][0]).toHaveLength(4);
    expect(await getActividad(db, id)).toBeNull();
  });

  it('si del falla, el borrado sigue adelante', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(del).mockRejectedValue(new Error('caído'));
    const { id } = await h.createActividad(act, admin, db);
    const { foto: f } = await h.addFoto(foto(id, 'a'), admin, db);
    await expect(h.deleteFoto({ id: f.id }, admin, db)).resolves.toEqual({ ok: true });
    expect(del).toHaveBeenCalledWith([url('a'), url('a-t')]);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('alt, orden y portada', async () => {
    const { id } = await h.createActividad(act, admin, db);
    const { foto: a } = await h.addFoto(foto(id, 'a'), admin, db);
    const { foto: b } = await h.addFoto(foto(id, 'b'), admin, db);
    await h.updateFotoAlt({ id: b.id, alt: '  Grupo en la entrada ' }, admin, db);
    await h.reorderFotos({ actividadId: id, ids: [b.id, a.id] }, admin, db);
    await h.setPortada({ actividadId: id, fotoId: b.id }, admin, db);
    const r = await getActividad(db, id);
    expect(r?.fotos.map((f) => [f.id, f.alt])).toEqual([[b.id, 'Grupo en la entrada'], [a.id, '']]);
    expect(r?.portadaFotoId).toBe(b.id);
    await h.deleteFoto({ id: b.id }, admin, db);
    expect((await getActividad(db, id))?.portadaFotoId).toBeNull();
  });

  it('series: crear, editar y borrar deja las actividades sueltas', async () => {
    const { serie } = await h.createSerie({ titulo: 'Jornadas' }, admin, db);
    await h.updateSerie({ id: serie.id, titulo: 'Jornadas técnicas', descripcion: 'Cada año' }, admin, db);
    expect((await listSeries(db)).map((s) => [s.titulo, s.descripcion])).toEqual([['Jornadas técnicas', 'Cada año']]);
    const { id } = await h.createActividad({ ...act, serieId: serie.id }, admin, db);
    await h.deleteSerie({ id: serie.id }, admin, db);
    expect((await getActividad(db, id))?.serieId).toBeNull();
    await expect(h.createSerie({ titulo: '' }, admin, db)).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('getQuota devuelve uso, cuota y estado', async () => {
    vi.mocked(usedBytes).mockResolvedValue(850_000_000);
    expect(await h.getQuota({}, admin, db)).toEqual({ used: 850_000_000, quota: 1_000_000_000, status: 'warn' });
  });
});
