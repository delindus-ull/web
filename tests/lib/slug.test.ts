import { expect, test } from 'vitest';
import { slugify } from '../../src/lib/slug';

test('slugify', () => {
  expect(slugify('Jornadas de Bienvenida 2026 ¡Ñu!')).toBe('jornadas-de-bienvenida-2026-nu');
});
