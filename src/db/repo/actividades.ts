import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { actividadInputSchema } from '../../lib/schemas';
import { slugify } from '../../lib/slug';
import { yearOf } from '../../lib/dates';
import type { Db } from '../client';
import { actividades, fotos, series } from '../schema';
import { uniqueSlug } from './slugs';

export type Actividad = typeof actividades.$inferSelect;
export type Foto = typeof fotos.$inferSelect;
export type Portada = Pick<Foto, 'thumbUrl' | 'alt' | 'encuadre'>;
export type ActividadResumen = {
  id: number;
  slug: string;
  titulo: string;
  fecha: string;
  resumen: string;
  portada: Portada | null;
  miniaturas: Portada[];
  serieId: number | null;
};
export type SerieConAnios = {
  id: number;
  slug: string;
  titulo: string;
  descripcion: string | null;
  anios: { anio: number; actividades: ActividadResumen[] }[];
};
export type FotoInput = { blobUrl: string; thumbUrl: string; ancho: number; alto: number; bytes: number; alt: string };

type ConPortada = Actividad & Pick<ActividadResumen, 'portada' | 'miniaturas'>;

function portadaPrimero(portadaFotoId: number | null, fs: Foto[]): Portada[] {
  return [...fs]
    .sort((a, b) => Number(b.id === portadaFotoId) - Number(a.id === portadaFotoId) || a.orden - b.orden)
    .map((f) => ({ thumbUrl: f.thumbUrl, alt: f.alt, encuadre: f.encuadre }));
}

async function conPortada(db: Db, rows: Actividad[]): Promise<ConPortada[]> {
  if (rows.length === 0) return [];
  const fs = await db.select().from(fotos).where(inArray(fotos.actividadId, rows.map((r) => r.id)));
  return rows.map((r) => {
    const miniaturas = portadaPrimero(r.portadaFotoId, fs.filter((f) => f.actividadId === r.id));
    return { ...r, portada: miniaturas[0] ?? null, miniaturas };
  });
}

function resumen(r: ConPortada): ActividadResumen {
  return { id: r.id, slug: r.slug, titulo: r.titulo, fecha: r.fecha, resumen: r.resumen, portada: r.portada, miniaturas: r.miniaturas, serieId: r.serieId };
}

const porFechaDesc = desc(actividades.fecha);

export async function getActividadesPublicas(db: Db): Promise<{ series: SerieConAnios[]; sueltas: ActividadResumen[] }> {
  const rows = (await conPortada(db, await db.select().from(actividades).where(eq(actividades.publicada, true)).orderBy(porFechaDesc, desc(actividades.id)))).map(resumen);
  const todas = await db.select().from(series).orderBy(asc(series.orden));
  const result: SerieConAnios[] = [];
  for (const s of todas) {
    const acts = rows.filter((a) => a.serieId === s.id);
    if (acts.length === 0) continue;
    const anios: SerieConAnios['anios'] = [];
    for (const a of acts) {
      const anio = yearOf(a.fecha);
      const g = anios.find((x) => x.anio === anio);
      if (g) g.actividades.push(a);
      else anios.push({ anio, actividades: [a] });
    }
    anios.sort((x, y) => y.anio - x.anio);
    result.push({ id: s.id, slug: s.slug, titulo: s.titulo, descripcion: s.descripcion, anios });
  }
  return { series: result, sueltas: rows.filter((a) => a.serieId === null) };
}

export async function latestActividades(db: Db, n = 3): Promise<ActividadResumen[]> {
  const rows = await db.select().from(actividades).where(eq(actividades.publicada, true)).orderBy(porFechaDesc, desc(actividades.id)).limit(n);
  return (await conPortada(db, rows)).map(resumen);
}

export async function getActividadPublica(
  db: Db,
  slug: string,
): Promise<(ActividadResumen & { fotos: Foto[]; serie: { slug: string; titulo: string } | null }) | null> {
  const [row] = await db.select().from(actividades).where(and(eq(actividades.slug, slug), eq(actividades.publicada, true)));
  if (!row) return null;
  const [withPortada] = await conPortada(db, [row]);
  const fs = await db.select().from(fotos).where(eq(fotos.actividadId, row.id)).orderBy(asc(fotos.orden));
  let serie: { slug: string; titulo: string } | null = null;
  if (row.serieId !== null) {
    const [s] = await db.select({ slug: series.slug, titulo: series.titulo }).from(series).where(eq(series.id, row.serieId));
    serie = s ?? null;
  }
  return { ...resumen(withPortada), fotos: fs, serie };
}

export async function listActividadesAdmin(db: Db): Promise<(Actividad & { portada: Portada | null })[]> {
  return conPortada(db, await db.select().from(actividades).orderBy(porFechaDesc, desc(actividades.id)));
}

export async function getActividad(db: Db, id: number): Promise<(Actividad & { fotos: Foto[]; portada: Portada | null }) | null> {
  const [row] = await db.select().from(actividades).where(eq(actividades.id, id));
  if (!row) return null;
  const fs = await db.select().from(fotos).where(eq(fotos.actividadId, id)).orderBy(asc(fotos.orden));
  return { ...row, fotos: fs, portada: portadaPrimero(row.portadaFotoId, fs)[0] ?? null };
}

export async function createActividad(db: Db, input: unknown): Promise<Actividad> {
  const data = actividadInputSchema.parse(input);
  const slug = await uniqueSlug(db, actividades, slugify(`${data.titulo}-${yearOf(data.fecha)}`));
  const [row] = await db.insert(actividades).values({ ...data, slug }).returning();
  return row;
}

export async function updateActividad(db: Db, id: number, input: unknown): Promise<Actividad> {
  const data = actividadInputSchema.parse(input);
  const [row] = await db.update(actividades).set(data).where(eq(actividades.id, id)).returning();
  if (!row) throw new Error('La actividad no existe');
  return row;
}

export async function setPublicada(db: Db, id: number, publicada: boolean): Promise<void> {
  const rows = await db.update(actividades).set({ publicada }).where(eq(actividades.id, id)).returning({ id: actividades.id });
  if (rows.length === 0) throw new Error('La actividad no existe');
}

export async function deleteActividad(db: Db, id: number): Promise<string[]> {
  const fs = await db.select().from(fotos).where(eq(fotos.actividadId, id));
  await db.delete(actividades).where(eq(actividades.id, id));
  return fs.flatMap((f) => [f.blobUrl, f.thumbUrl]);
}

export async function actividadExiste(db: Db, id: number): Promise<boolean> {
  const [row] = await db.select({ id: actividades.id }).from(actividades).where(eq(actividades.id, id));
  return row !== undefined;
}

export async function addFoto(db: Db, actividadId: number, input: FotoInput): Promise<Foto> {
  const [act] = await db.select().from(actividades).where(eq(actividades.id, actividadId));
  if (!act) throw new Error('La actividad no existe');
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${fotos.orden}), -1)` }).from(fotos).where(eq(fotos.actividadId, actividadId));
  const [foto] = await db.insert(fotos).values({ ...input, actividadId, orden: Number(max) + 1 }).returning();
  if (act.portadaFotoId === null) await db.update(actividades).set({ portadaFotoId: foto.id }).where(eq(actividades.id, actividadId));
  return foto;
}

export async function updateFotoAlt(db: Db, id: number, alt: string): Promise<void> {
  const rows = await db.update(fotos).set({ alt: alt.trim() }).where(eq(fotos.id, id)).returning({ id: fotos.id });
  if (rows.length === 0) throw new Error('La foto no existe');
}

export async function setEncuadre(db: Db, id: number, encuadre: number): Promise<void> {
  const rows = await db.update(fotos).set({ encuadre }).where(eq(fotos.id, id)).returning({ id: fotos.id });
  if (rows.length === 0) throw new Error('La foto no existe');
}

export async function reorderFotos(db: Db, actividadId: number, ids: number[]): Promise<void> {
  await Promise.all(ids.map((id, orden) => db.update(fotos).set({ orden }).where(and(eq(fotos.id, id), eq(fotos.actividadId, actividadId)))));
}

export async function setPortada(db: Db, actividadId: number, fotoId: number): Promise<void> {
  const [f] = await db.select({ id: fotos.id }).from(fotos).where(and(eq(fotos.id, fotoId), eq(fotos.actividadId, actividadId)));
  if (!f) throw new Error('La foto no pertenece a la actividad');
  await db.update(actividades).set({ portadaFotoId: fotoId }).where(eq(actividades.id, actividadId));
}

export async function deleteFoto(db: Db, id: number): Promise<string[]> {
  const [f] = await db.select().from(fotos).where(eq(fotos.id, id));
  if (!f) throw new Error('La foto no existe');
  await db.delete(fotos).where(eq(fotos.id, id));
  return [f.blobUrl, f.thumbUrl];
}

export async function usedBytes(db: Db): Promise<number> {
  const [{ total }] = await db.select({ total: sql<number>`coalesce(sum(${fotos.bytes}), 0)` }).from(fotos);
  return Number(total);
}
