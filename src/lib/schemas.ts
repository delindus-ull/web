import { z } from 'zod';

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

function normalizeUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(SCHEME.test(s) ? s : `https://${s}`);
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') || !u.hostname.includes('.')) return null;
    return SCHEME.test(s) ? s : `https://${s}`;
  } catch {
    return null;
  }
}

export const urlSchema = z
  .string()
  .transform((v, ctx) => {
    const url = normalizeUrl(v);
    if (url === null) {
      ctx.issues.push({ code: 'custom', message: 'URL no válida', input: v });
      return z.NEVER;
    }
    return url;
  });

export function esBlobPropio(url: string, prefijo: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.public.blob.vercel-storage.com') && u.pathname.startsWith(prefijo);
  } catch {
    return false;
  }
}

const texto = (max = 2000) => z.string().trim().min(1).max(max);

export const fechaSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => {
    const [y, m, d] = s.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }, 'Fecha no válida');

export const enlaceSchema = z.object({ texto: texto(120), url: urlSchema });

export const sectionSchemas = {
  avisos: z.array(z.object({ texto: texto(), url: urlSchema.optional(), visibleHasta: fechaSchema })),
  'nuevos-alumnos': z.object({
    titulo: texto(),
    enlaces: z.array(z.object({ texto: texto(120), descripcion: texto().optional(), url: urlSchema })),
  }),
  documentos: z.object({ grupos: z.array(z.object({ titulo: texto(), documentos: z.array(z.object({ titulo: texto(), url: urlSchema })) })) }),
  equipo: z.array(z.object({ nombre: texto(), cargo: texto(), fotoUrl: urlSchema.optional() })),
  'sobre-nosotros': z.object({ texto: z.string().trim().min(1) }),
  contacto: z.object({
    email: z.email(),
    instagramUrl: urlSchema,
    aula: texto(),
    direccion: texto(),
    horarioAtencion: texto(),
    formContactoUrl: urlSchema,
    formUneteUrl: urlSchema,
  }),
  pie: z.object({ nombreLegal: texto(), nci: texto(), cif: texto() }),
} as const;

export const documentosLectura = z.preprocess(
  (v: any) =>
    v && v.grupos === undefined && (v.institucionales || v.reglamentos)
      ? {
          grupos: [
            { titulo: 'Documentos institucionales', documentos: v.institucionales ?? [] },
            { titulo: 'Reglamentos de la ULL', documentos: v.reglamentos ?? [] },
          ],
        }
      : v,
  sectionSchemas.documentos,
);

export type SectionKey = keyof typeof sectionSchemas;
export type SectionData<K extends SectionKey> = z.infer<(typeof sectionSchemas)[K]>;
export type Enlace = z.infer<typeof enlaceSchema>;
export type Aviso = SectionData<'avisos'>[number];

export const gradoInputSchema = z.object({
  slug: texto(80),
  siglas: texto(20),
  nombre: texto(200),
  descripcion: z.string().trim().min(1),
  enlaces: z.array(enlaceSchema),
});

export const actividadInputSchema = z.object({
  titulo: texto(200),
  fecha: fechaSchema,
  resumen: z.string().trim().min(1),
  serieId: z.number().int().nullable(),
});

export const serieInputSchema = z.object({
  titulo: texto(200),
  descripcion: z.string().trim().min(1).optional(),
});

export type GradoInput = z.infer<typeof gradoInputSchema>;
export type ActividadInput = z.infer<typeof actividadInputSchema>;
export type SerieInput = z.infer<typeof serieInputSchema>;
