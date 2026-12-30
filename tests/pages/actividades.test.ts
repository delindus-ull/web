import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import ActividadCard from '../../src/components/ActividadCard.astro';
import Gallery from '../../src/components/Gallery.astro';
import SerieTabs from '../../src/components/SerieTabs.astro';
import type { ActividadResumen, Foto, SerieConAnios } from '../../src/db/repo/actividades';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const actividad = (id: number, fecha: string, portada: ActividadResumen['portada'] = null): ActividadResumen => ({
  id,
  slug: `act-${id}`,
  titulo: `Actividad ${id}`,
  fecha,
  resumen: 'Resumen',
  portada,
  miniaturas: portada ? [portada] : [],
  serieId: 1,
});

const serie = (anios: number[]): SerieConAnios => ({
  id: 1,
  slug: 'semana-industrial',
  titulo: 'Semana Industrial',
  descripcion: null,
  anios: anios.map((anio, i) => ({ anio, actividades: [actividad(i + 1, `${anio}-03-10`)] })),
});

describe('SerieTabs', () => {
  it('shows only the year as a heading when the serie has a single year', async () => {
    const html = await container.renderToString(SerieTabs, { props: { serie: serie([2026]) } });
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain('role="tab"');
    expect(html).toMatch(/<h3[^>]*>2026<\/h3>/);
    expect(html).toContain('href="/actividades/act-1"');
  });

  it('renders ARIA tabs with the most recent year selected', async () => {
    const html = await container.renderToString(SerieTabs, { props: { serie: serie([2026, 2025]) } });
    expect(html).toContain('role="tablist"');
    expect(html.match(/role="tab"/g)).toHaveLength(2);
    expect(html.match(/role="tabpanel"/g)).toHaveLength(2);
    expect(html).toMatch(/<button[^>]*role="tab"[^>]*aria-selected="true"[^>]*>\s*2026/);
    expect(html).toMatch(/<button[^>]*role="tab"[^>]*aria-selected="false"[^>]*>\s*2025/);
    expect(html).toMatch(/role="tabpanel"[^>]*aria-labelledby="tab-semana-industrial-2025"[^>]*hidden/);
  });
});

describe('SerieTabs photos', () => {
  const conFotos = (id: number): ActividadResumen => ({
    ...actividad(id, '2026-03-10', { thumbUrl: 'https://blob/1.webp', alt: 'Portada', encuadre: 50 }),
    miniaturas: [1, 2, 3, 4, 5].map((n) => ({ thumbUrl: `https://blob/${n}.webp`, alt: '', encuadre: 50 })),
  });
  const render = (actividades: ActividadResumen[]) =>
    container.renderToString(SerieTabs, { props: { serie: { ...serie([2026]), anios: [{ anio: 2026, actividades }] } } });

  it('shows up to four photos when the year has a single activity', async () => {
    const html = await render([conFotos(1)]);
    expect([...html.matchAll(/<img[^>]*src="https:\/\/blob\/(\d)/g)].map((m) => m[1])).toEqual(['1', '2', '3', '4']);
  });

  it('shows only the cover when the year has several activities', async () => {
    expect((await render([conFotos(1), conFotos(2)])).match(/<img/g)).toHaveLength(2);
  });
});

describe('ActividadCard', () => {
  it('shows the brand placeholder instead of an image without portada', async () => {
    const html = await container.renderToString(ActividadCard, { props: { actividad: actividad(1, '2026-03-10') } });
    expect(html).not.toContain('<img');
    expect(html).toMatch(/class="ph"/);
    expect(html).toContain('Actividad 1');
    expect(html).toContain('datetime="2026-03-10"');
  });

  it('shows the portada thumbnail with its alt', async () => {
    const html = await container.renderToString(ActividadCard, {
      props: { actividad: actividad(1, '2026-03-10', { thumbUrl: 'https://blob/t.webp', alt: 'Foto de grupo', encuadre: 20 }) },
    });
    expect(html).toMatch(/<img[^>]*src="https:\/\/blob\/t.webp"[^>]*alt="Foto de grupo"[^>]*style="object-position: 20% 20%/);
  });
});

describe('Gallery', () => {
  const foto = (id: number, alt: string): Foto => ({
    id,
    actividadId: 1,
    blobUrl: `https://blob/${id}.webp`,
    thumbUrl: `https://blob/${id}-t.webp`,
    ancho: 1600,
    alto: 1200,
    bytes: 1000,
    alt,
    encuadre: 50,
    orden: id,
  });

  it('renders a carousel of full photos with a thumbnail for each', async () => {
    const html = await container.renderToString(Gallery, { props: { fotos: [foto(1, 'Entrega de premios'), foto(2, '')], titulo: 'Hackathon' } });
    expect(html).toMatch(/<img[^>]*src="https:\/\/blob\/1\.webp"[^>]*loading="eager"/);
    expect(html).toMatch(/<img[^>]*src="https:\/\/blob\/2\.webp"[^>]*loading="lazy"/);
    expect(html).toMatch(/href="#foto-2"[^>]*>\s*<img[^>]*src="https:\/\/blob\/2-t\.webp"/);
    expect(html).toMatch(/<img[^>]*width="1600"[^>]*height="1200"/);
    expect(html).toContain('alt="Entrega de premios"');
    expect(html).toContain('alt="Foto 2 de Hackathon"');
    expect(html).toContain('href="https://blob/1.webp"');
    expect(html).toContain('<dialog');
  });

  it('has no carousel controls with a single photo', async () => {
    const html = await container.renderToString(Gallery, { props: { fotos: [foto(1, '')], titulo: 'Hackathon' } });
    expect(html).not.toContain('data-ir');
    expect(html).not.toContain('href="#foto-1"');
  });
});
