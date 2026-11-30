import { expect, test } from 'vitest';
import { avisosVigentes, todayInCanarias, yearOf } from '../../src/lib/dates';

test('todayInCanarias follows WET/WEST', () => {
  expect(todayInCanarias(new Date('2026-07-10T23:30:00Z'))).toBe('2026-07-11');
  expect(todayInCanarias(new Date('2026-03-10T23:30:00Z'))).toBe('2026-03-10');
});

test('avisosVigentes keeps notices visible through their last day', () => {
  const avisos = [{ texto: 'a', visibleHasta: '2026-07-11' }, { texto: 'b', visibleHasta: '2026-07-10' }];
  expect(avisosVigentes(avisos, new Date('2026-07-10T23:30:00Z')).map((a) => a.texto)).toEqual(['a']);
});

test('yearOf', () => {
  expect(yearOf('2026-12-31')).toBe(2026);
});
