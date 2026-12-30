import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../../src/db/client';
import {
  addFoto, createActividad, deleteActividad, deleteFoto, getActividad, getActividadPublica,
  getActividadesPublicas, latestActividades, reorderFotos, setPortada, setPublicada, updateActividad, usedBytes,
} from '../../src/db/repo/actividades';
import { createSerie, deleteSerie } from '../../src/db/repo/series';
import { createTestDb } from '../helpers/db';

const foto = (n: number) => ({ blobUrl: `b${n}`, thumbUrl: `t${n}`, ancho: 10, alto: 10, bytes: 100, alt: `alt${n}` });
const input = (titulo: string, fecha: string, serieId: number | null = null) => ({ titulo, fecha, resumen: 'r', serieId });

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

describe('actividades', () => {
  it('hides drafts from public reads', async () => {
    const a = await createActividad(db, input('Borrador', '2026-01-01'));
    expect(await latestActividades(db)).toEqual([]);
    expect((await getActividadesPublicas(db)).sueltas).toEqual([]);
    expect(await getActividadPublica(db, a.slug)).toBeNull();
    await setPublicada(db, a.id, true);
    expect(await latestActividades(db)).toHaveLength(1);
  });

  it('groups series by year desc and lists loose ones', async () => {
    const s = await createSerie(db, { titulo: 'Serie' });
    const empty = await createSerie(db, { titulo: 'Vacía' });
    const ids = [
      (await createActividad(db, input('A', '2025-05-01', s.id))).id,
      (await createActividad(db, input('B', '2026-05-01', s.id))).id,
      (await createActividad(db, input('C', '2026-06-01'))).id,
    ];
    for (const id of ids) await setPublicada(db, id, true);
    const { series, sueltas } = await getActividadesPublicas(db);
    expect(series.map((x) => x.id)).toEqual([s.id]);
    expect(empty.id).not.toBe(s.id);
    expect(series[0].anios.map((x) => x.anio)).toEqual([2026, 2025]);
    expect(sueltas.map((x) => x.titulo)).toEqual(['C']);
  });

  it('suffixes duplicate slugs and keeps slug on update', async () => {
    const a = await createActividad(db, input('Jornadas', '2026-01-01'));
    const b = await createActividad(db, input('Jornadas', '2026-03-01'));
    expect([a.slug, b.slug]).toEqual(['jornadas-2026', 'jornadas-2026-2']);
    expect((await updateActividad(db, b.id, input('Otro', '2027-01-01'))).slug).toBe('jornadas-2026-2');
    await expect(updateActividad(db, 999, input('x', '2026-01-01'))).rejects.toThrow('La actividad no existe');
  });

  it('rejects invalid input', async () => {
    await expect(createActividad(db, { titulo: '' })).rejects.toThrow();
  });

  it('first photo becomes cover; deleting it falls back to the next', async () => {
    const a = await createActividad(db, input('X', '2026-01-01'));
    await setPublicada(db, a.id, true);
    const f1 = await addFoto(db, a.id, foto(1));
    const f2 = await addFoto(db, a.id, foto(2));
    expect((await getActividad(db, a.id))?.portada?.thumbUrl).toBe('t1');
    await setPortada(db, a.id, f2.id);
    expect((await latestActividades(db))[0].portada?.thumbUrl).toBe('t2');
    expect((await latestActividades(db))[0].miniaturas.map((f) => f.thumbUrl)).toEqual(['t2', 't1']);
    await reorderFotos(db, a.id, [f2.id, f1.id]);
    expect((await getActividadPublica(db, a.slug))?.fotos.map((f) => f.id)).toEqual([f2.id, f1.id]);
    expect(await deleteFoto(db, f2.id)).toEqual(['b2', 't2']);
    expect((await latestActividades(db))[0].portada?.thumbUrl).toBe('t1');
    await deleteFoto(db, f1.id);
    expect((await latestActividades(db))[0].portada).toBeNull();
  });

  it('deleteActividad returns two urls per photo and usedBytes sums fotos', async () => {
    const a = await createActividad(db, input('X', '2026-01-01'));
    await addFoto(db, a.id, foto(1));
    await addFoto(db, a.id, foto(2));
    expect(await usedBytes(db)).toBe(200);
    expect(await deleteActividad(db, a.id)).toHaveLength(4);
    expect(await usedBytes(db)).toBe(0);
  });

  it('deleteSerie leaves activities loose', async () => {
    const s = await createSerie(db, { titulo: 'S' });
    const a = await createActividad(db, input('X', '2026-01-01', s.id));
    await setPublicada(db, a.id, true);
    await deleteSerie(db, s.id);
    expect((await getActividadesPublicas(db)).sueltas).toHaveLength(1);
  });
});
