import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Db } from '../../src/db/client';
import { createActividad, setPublicada } from '../../src/db/repo/actividades';
import { saveGrado } from '../../src/db/repo/grados';
import { createSerie } from '../../src/db/repo/series';
import BaseLayout from '../../src/layouts/BaseLayout.astro';
import { GET } from '../../src/pages/sitemap.xml';
import { createTestDb } from '../helpers/db';

let db: Db;
vi.mock('../../src/db/client', () => ({ getDb: () => db }));
// Vitest can't load the package's TypeScript sources from node_modules.
vi.mock('@vercel/analytics/astro', () => import('../../src/components/Flecha.astro'));

const site = new URL('https://example.com');

beforeAll(async () => {
  db = await createTestDb();
});

describe('sitemap.xml', () => {
  it('lists static pages, degrees and only published activities', async () => {
    await saveGrado(db, { slug: 'a&b', siglas: 'AB', nombre: 'Grado', descripcion: 'Texto', enlaces: [] });
    const serie = await createSerie(db, { titulo: 'Jornadas' });
    const base = { fecha: '2026-03-10', resumen: 'Resumen' };
    const enSerie = await createActividad(db, { ...base, titulo: 'En serie', serieId: serie.id });
    const suelta = await createActividad(db, { ...base, titulo: 'Suelta', serieId: null });
    await createActividad(db, { ...base, titulo: 'Borrador', serieId: null });
    await setPublicada(db, enSerie.id, true);
    await setPublicada(db, suelta.id, true);

    const res = await GET({ site, url: site } as Parameters<typeof GET>[0]);
    const locs = [...(await res.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

    expect(res.headers.get('Content-Type')).toContain('application/xml');
    expect(locs).toEqual(
      expect.arrayContaining([
        'https://example.com/',
        'https://example.com/contacto',
        'https://example.com/a%26b',
        'https://example.com/actividades/en-serie-2026',
        'https://example.com/actividades/suelta-2026',
      ]),
    );
    expect(locs.join()).not.toMatch(/borrador|admin/);
  });
});

describe('BaseLayout', () => {
  it('points the canonical to the URL without query or trailing slash', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(BaseLayout, {
      props: { title: 'Nosotros' },
      request: new Request('https://example.com/nosotros/?x=1'),
    });
    expect(html).toMatch(/<link rel="canonical" href="https?:\/\/[^/"]+\/nosotros"/);
    expect(html).toMatch(/<meta property="og:image" content="https?:\/\/[^"]+\/og\.png"/);
    expect(html).toContain('name="google-site-verification"');
  });
});
