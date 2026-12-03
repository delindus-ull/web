import { expect, test } from 'vitest';
import {
  actividadInputSchema, documentosLectura, enlaceSchema, gradoInputSchema, sectionSchemas, serieInputSchema, urlSchema,
} from '../../src/lib/schemas';

test('urlSchema normalizes and rejects', () => {
  expect(urlSchema.parse('  https://www.ull.es/x ')).toBe('https://www.ull.es/x');
  expect(urlSchema.parse('www.ull.es/grados')).toBe('https://www.ull.es/grados');
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'hola que tal', '', 'https://localhost'])
    expect(urlSchema.safeParse(bad).success).toBe(false);
});

test('enlaceSchema', () => {
  expect(enlaceSchema.parse({ texto: 'x', url: 'ull.es' })).toEqual({ texto: 'x', url: 'https://ull.es' });
  expect(enlaceSchema.safeParse({ texto: '', url: 'ull.es' }).success).toBe(false);
  expect(enlaceSchema.safeParse({ texto: 'a'.repeat(121), url: 'ull.es' }).success).toBe(false);
});

test('avisos dates must be real calendar dates', () => {
  const ok = (d: string) => sectionSchemas.avisos.safeParse([{ texto: 'x', visibleHasta: d }]).success;
  expect(ok('2026-02-28')).toBe(true);
  for (const bad of ['2026-13-01', '2026-02-30', '2026-2-3', 'x']) expect(ok(bad)).toBe(false);
  expect(sectionSchemas.avisos.safeParse([{ texto: 'x', url: 'ull.es', visibleHasta: '2026-01-01' }]).success).toBe(true);
});

test('section shapes', () => {
  expect(sectionSchemas['sobre-nosotros'].safeParse({ texto: 'hola' }).success).toBe(true);
  expect(sectionSchemas.equipo.safeParse([{ nombre: 'a', cargo: 'b' }]).success).toBe(true);
  expect(sectionSchemas.pie.safeParse({ nombreLegal: 'a', nci: 'b', cif: 'c' }).success).toBe(true);
  expect(sectionSchemas['nuevos-alumnos'].safeParse({ titulo: 't', enlaces: [{ texto: 'a', url: 'ull.es' }] }).success).toBe(true);
  expect(sectionSchemas.documentos.safeParse({ grupos: [{ titulo: 'g', documentos: [{ titulo: 't', url: 'ull.es' }] }] }).success).toBe(true);
  const contacto = { email: 'a@b.es', instagramUrl: 'instagram.com/x', aula: 'a', direccion: 'd', horarioAtencion: 'h', formContactoUrl: 'f.com', formUneteUrl: 'g.com' };
  expect(sectionSchemas.contacto.safeParse(contacto).success).toBe(true);
  expect(sectionSchemas.contacto.safeParse({ ...contacto, email: 'no' }).success).toBe(false);
});

test('documentos: errores con ruta por grupo y documento', () => {
  const r = sectionSchemas.documentos.safeParse({ grupos: [{ titulo: 'g', documentos: [{ titulo: 't', url: 'ull.es' }, { titulo: 'u', url: 'hola' }] }] });
  expect(r.success).toBe(false);
  expect(r.error?.issues[0].path).toEqual(['grupos', 0, 'documentos', 1, 'url']);
});

test('documentos: la forma antigua se convierte en grupos solo al leer', () => {
  const doc = { titulo: 't', url: 'https://ull.es' };
  expect(documentosLectura.parse({ institucionales: [doc], reglamentos: [] })).toEqual({
    grupos: [
      { titulo: 'Documentos institucionales', documentos: [doc] },
      { titulo: 'Reglamentos de la ULL', documentos: [] },
    ],
  });
  expect(sectionSchemas.documentos.safeParse({ institucionales: [doc], reglamentos: [] }).success).toBe(false);
});

test('documentos: dato antiguo parcial', () => {
  const doc = { titulo: 't', url: 'https://ull.es' };
  expect(documentosLectura.parse({ institucionales: [doc] }).grupos.map((g) => g.documentos)).toEqual([[doc], []]);
  expect(documentosLectura.parse({ reglamentos: [doc] }).grupos.map((g) => g.documentos)).toEqual([[], [doc]]);
});

test('documentos: si hay grupos, no se pierden aunque haya claves antiguas', () => {
  const grupos = [{ titulo: 'Actas', documentos: [{ titulo: 't', url: 'https://ull.es' }] }];
  const mixto = { grupos, institucionales: [], reglamentos: [] };
  expect(documentosLectura.parse(mixto)).toEqual({ grupos });
  expect(sectionSchemas.documentos.parse(mixto)).toEqual({ grupos });
});

test('input schemas', () => {
  expect(gradoInputSchema.safeParse({ slug: 'g', siglas: 'G', nombre: 'n', descripcion: 'd', enlaces: [] }).success).toBe(true);
  expect(actividadInputSchema.safeParse({ titulo: 't', fecha: '2026-02-30', resumen: 'r', serieId: null }).success).toBe(false);
  expect(actividadInputSchema.safeParse({ titulo: 't', fecha: '2026-02-20', resumen: 'r', serieId: 3 }).success).toBe(true);
  expect(serieInputSchema.safeParse({ titulo: 't' }).success).toBe(true);
});
