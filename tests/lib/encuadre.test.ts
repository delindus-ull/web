import { expect, it } from 'vitest';
import { ejeRecorte } from '../../src/lib/encuadre';

it('dice en qué eje sobra foto al recortar a 4:3', () => {
  expect(ejeRecorte(1600, 1200)).toBeNull();
  expect(ejeRecorte(1600, 900)).toBe('horizontal');
  expect(ejeRecorte(1200, 1600)).toBe('vertical');
});
