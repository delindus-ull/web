import { del } from '@vercel/blob';
import { ActionError } from 'astro:actions';
import { z } from 'zod';
import { getDb, type Db } from '../db/client';
import * as grados from '../db/repo/grados';
import * as sections from '../db/repo/sections';
import { requireAdmin } from '../lib/auth/guard';
import { esBlobPropio, gradoInputSchema, sectionSchemas, type SectionKey } from '../lib/schemas';

export type Ctx = { locals: App.Locals };

// Astro only serializes `issues` for ActionInputError, which it does not export; this matches its wire shape.
export function invalid(issues: z.core.$ZodIssue[] | { path: PropertyKey[]; message: string; code: 'custom' }[]) {
  return Object.assign(new ActionError({ code: 'BAD_REQUEST', message: 'Datos no válidos' }), {
    type: 'AstroActionInputError',
    issues,
  });
}

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const r = schema.safeParse(input);
  if (!r.success) throw invalid(r.error.issues);
  return r.data;
}

export async function borrarBlobs(urls: string[]): Promise<void> {
  if (urls.length === 0) return;
  // an orphan blob never breaks the site, so a failed delete must not block the operation
  try {
    await del(urls);
  } catch (e) {
    console.error('No se han podido borrar los blobs', urls, e);
  }
}

const sectionInput = z.object({ key: z.enum(Object.keys(sectionSchemas) as [SectionKey]), data: z.unknown() });
const gradoInput = gradoInputSchema.extend({ id: z.number().int().optional() });
const idInput = z.object({ id: z.number().int() });
const idsInput = z.object({ ids: z.array(z.number().int()) });

export async function saveSection(input: z.input<typeof sectionInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { key, data } = parse(sectionInput, input);
  const parsed = parse(sectionSchemas[key], data);
  const antes = key === 'equipo' ? ((await sections.getSection(db, 'equipo')) ?? []) : [];
  await sections.saveSection(db, key, parsed);
  if (key === 'equipo') {
    const usadas = new Set((parsed as typeof antes).map((m) => m.fotoUrl));
    await borrarBlobs(antes.flatMap((m) => (m.fotoUrl && !usadas.has(m.fotoUrl) && esBlobPropio(m.fotoUrl, '/equipo/') ? [m.fotoUrl] : [])));
  }
  return { ok: true as const };
}

export async function saveGrado(input: z.input<typeof gradoInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  const { id, ...data } = parse(gradoInput, input);
  const other = await grados.getGradoBySlug(db, data.slug);
  if (other && other.id !== id) {
    throw invalid([{ path: ['slug'], message: 'Ya existe un grado con ese identificador', code: 'custom' }]);
  }
  const row = await grados.saveGrado(db, data, id);
  return { ok: true as const, id: row.id };
}

export async function deleteGrado(input: z.input<typeof idInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  await grados.deleteGrado(db, parse(idInput, input).id);
  return { ok: true as const };
}

export async function reorderGrados(input: z.input<typeof idsInput>, ctx: Ctx, db: Db = getDb()) {
  requireAdmin(ctx.locals);
  await grados.reorderGrados(db, parse(idsInput, input).ids);
  return { ok: true as const };
}
