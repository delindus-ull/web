import type { APIRoute } from 'astro';
import { getDb } from '../db/client';
import { getActividadesPublicas } from '../db/repo/actividades';
import { listGrados } from '../db/repo/grados';

const FIJAS = ['/', '/actividades', '/documentos', '/nosotros', '/contacto', '/unete', '/legal/privacidad', '/legal/terminos'];

export const GET: APIRoute = async ({ site, url }) => {
  const db = getDb();
  const [grados, { series, sueltas }] = await Promise.all([listGrados(db), getActividadesPublicas(db)]);
  const actividades = [...series.flatMap((s) => s.anios.flatMap((a) => a.actividades)), ...sueltas];
  const rutas = [
    ...FIJAS,
    ...grados.map((g) => `/${encodeURIComponent(g.slug)}`),
    ...actividades.map((a) => `/actividades/${encodeURIComponent(a.slug)}`),
  ];
  const urls = rutas.map((r) => `<url><loc>${new URL(r, site ?? url)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' },
  });
};
