import { ActionError } from 'astro:actions';
import { z } from 'zod';
import { getDb, type Db } from '../db/client';
import * as repo from '../db/repo/actividades';
import * as seriesRepo from '../db/repo/series';
import { requireAdmin } from '../lib/auth/guard';
import { CUOTA_LLENA, quotaBytes, quotaStatus } from '../lib/quota';
import { actividadInputSchema, esBlobPropio, serieInputSchema } from '../lib/schemas';
import { borrarBlobs, parse, type Ctx } from './handlers';

const id = z.number().int();
const idInput = z.object({ id });
const actividadUpdate = actividadInputSchema.extend({ id });
const publicadaInput = z.object({ id, publicada: z.boolean() });
const fotoInput = z
  .object({
    actividadId: id,
    blobUrl: z.string(),
    thumbUrl: z.string(),
    ancho: z.number().int().positive(),
    alto: z.number().int().positive(),
    bytes: z.number().int().nonnegative(),
    alt: z.string().trim().max(300).default(''),
  })
  .superRefine((f, ctx) => {
    for (const k of ['blobUrl', 'thumbUrl'] as const) {
      if (!esBlobPropio(f[k], `/actividades/${f.actividadId}/`)) ctx.addIssue({ code: 'custom', path: [k], message: 'URL no válida' });
    }
  });
const altInput = z.object({ id, alt: z.string().max(300) });
const encuadreInput = z.object({ id, encuadre: z.number().int().min(0).max(100) });
const reorderInput = z.object({ actividadId: id, ids: z.array(id) });
const portadaInput = z.object({ actividadId: id, fotoId: id });
const serieUpdate = serieInputSchema.extend({ id });

async function cuota(db: Db) {
  const used = await repo.usedBytes(db);
  const quota = quotaBytes();
  return { used, quota, status: quotaStatus(used, quota) };
}

export async function createActividad(input: z.input<typeof actividadInputSchema>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const row = await repo.createActividad(db, parse(actividadInputSchema, input));
  return { ok: true as const, id: row.id, slug: row.slug };
}

export async function updateActividad(input: z.input<typeof actividadUpdate>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { id, ...data } = parse(actividadUpdate, input);
  await repo.updateActividad(db, id, data);
  return { ok: true as const };
}

export async function setPublicada(input: z.input<typeof publicadaInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { id, publicada } = parse(publicadaInput, input);
  await repo.setPublicada(db, id, publicada);
  return { ok: true as const };
}

export async function deleteActividad(input: z.input<typeof idInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  await borrarBlobs(await repo.deleteActividad(db, parse(idInput, input).id));
  return { ok: true as const };
}

export async function addFoto(input: z.input<typeof fotoInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { actividadId, ...foto } = parse(fotoInput, input);
  // only before the insert: afterwards the row may exist and must keep its blobs
  const rechazo =
    (await cuota(db)).status === 'full'
      ? new ActionError({ code: 'FORBIDDEN', message: CUOTA_LLENA })
      : !(await repo.actividadExiste(db, actividadId))
        ? new ActionError({ code: 'NOT_FOUND', message: 'La actividad no existe' })
        : null;
  if (rechazo) {
    await borrarBlobs([foto.blobUrl, foto.thumbUrl]);
    throw rechazo;
  }
  return { ok: true as const, foto: await repo.addFoto(db, actividadId, foto) };
}

export async function updateFotoAlt(input: z.input<typeof altInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { id, alt } = parse(altInput, input);
  await repo.updateFotoAlt(db, id, alt);
  return { ok: true as const };
}

export async function setEncuadre(input: z.input<typeof encuadreInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { id, encuadre } = parse(encuadreInput, input);
  await repo.setEncuadre(db, id, encuadre);
  return { ok: true as const };
}

export async function reorderFotos(input: z.input<typeof reorderInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { actividadId, ids } = parse(reorderInput, input);
  await repo.reorderFotos(db, actividadId, ids);
  return { ok: true as const };
}

export async function setPortada(input: z.input<typeof portadaInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { actividadId, fotoId } = parse(portadaInput, input);
  await repo.setPortada(db, actividadId, fotoId);
  return { ok: true as const };
}

export async function deleteFoto(input: z.input<typeof idInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  await borrarBlobs(await repo.deleteFoto(db, parse(idInput, input).id));
  return { ok: true as const };
}

export async function createSerie(input: z.input<typeof serieInputSchema>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const s = await seriesRepo.createSerie(db, parse(serieInputSchema, input));
  return { ok: true as const, serie: { id: s.id, titulo: s.titulo } };
}

export async function updateSerie(input: z.input<typeof serieUpdate>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { id, ...data } = parse(serieUpdate, input);
  await seriesRepo.updateSerie(db, id, data);
  return { ok: true as const };
}

export async function deleteSerie(input: z.input<typeof idInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  await seriesRepo.deleteSerie(db, parse(idInput, input).id);
  return { ok: true as const };
}

export async function getQuota(_input: unknown, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  return cuota(db);
}
