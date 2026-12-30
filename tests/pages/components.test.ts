import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import AvisosBanner from '../../src/components/AvisosBanner.astro';
import ContactoDatos from '../../src/components/ContactoDatos.astro';
import ExternalLink from '../../src/components/ExternalLink.astro';
import GradoCard from '../../src/components/GradoCard.astro';
import Paragraphs from '../../src/components/Paragraphs.astro';
import type { Grado } from '../../src/db/repo/grados';
import { seedData } from '../../src/db/seed-data';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const grado = (n: number): Grado => ({
  id: 1,
  slug: 'gim',
  siglas: 'GIM',
  nombre: 'Grado en Ingeniería Mecánica',
  descripcion: 'Descripción',
  enlaces: Array.from({ length: n }, (_, i) => ({ texto: `Enlace ${i + 1}`, url: `https://example.com/${i + 1}` })),
  orden: 0,
});

describe('ContactoDatos', () => {
  it('lists the email after Instagram, as a mailto link with a copy button', async () => {
    const html = await container.renderToString(ContactoDatos, { props: { contacto: seedData.sections.contacto } });
    expect(html).toMatch(/Instagram<\/dt>[\s\S]*Correo<\/dt>[\s\S]*href="mailto:delindus@ull\.edu\.es"[\s\S]*data-copiar="delindus@ull\.edu\.es"[\s\S]*Formulario<\/dt>/);
  });
});

describe('AvisosBanner', () => {
  it('renders nothing without avisos', async () => {
    const html = await container.renderToString(AvisosBanner, { props: { avisos: [] } });
    expect(html.trim()).toBe('');
  });

  it('renders each aviso with its link opening in a new tab', async () => {
    const html = await container.renderToString(AvisosBanner, {
      props: { avisos: [{ texto: 'Elecciones', url: 'https://example.com', visibleHasta: '2026-12-31' }] },
    });
    expect(html).toContain('Elecciones');
    expect(html).toMatch(/href="https:\/\/example.com"[^>]*rel="noopener noreferrer"/);
  });
});

describe('Paragraphs', () => {
  it('renders one <p> per blank-line separated block', async () => {
    const html = await container.renderToString(Paragraphs, { props: { text: 'a\n\nb' } });
    expect(html.match(/<p[\s>]/g)).toHaveLength(2);
  });

  it('escapes user HTML as text', async () => {
    const html = await container.renderToString(Paragraphs, { props: { text: '<script>x</script>' } });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});

describe('GradoCard', () => {
  it('without enlaces still links to the grado page and nothing else', async () => {
    const html = await container.renderToString(GradoCard, { props: { grado: grado(0), superficie: 'negro', prev: 'azul' } });
    expect(html).toContain('GIM');
    expect(html.match(/<li[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/href="\/gim"[^>]*>\s*Ver todo/i);
    expect(html).not.toContain('target="_blank"');
  });

  it('shows the first 3 of 5 enlaces and "ver todo"', async () => {
    const html = await container.renderToString(GradoCard, { props: { grado: grado(5), superficie: 'oro', prev: 'negro' } });
    for (const n of [1, 2, 3]) expect(html).toContain(`Enlace ${n}`);
    for (const n of [4, 5]) expect(html).not.toContain(`Enlace ${n}`);
    expect(html).toMatch(/href="\/gim"[^>]*>\s*Ver todo/i);
  });
});

describe('ExternalLink', () => {
  it('always opens in a new tab with noopener noreferrer', async () => {
    const html = await container.renderToString(ExternalLink, {
      props: { href: 'https://example.com', target: '_self', rel: 'opener' },
      slots: { default: 'Ir' },
    });
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toContain('_self');
    expect(html).toContain('>Ir</a>');
  });
});
