import { expect, test } from 'vitest';
import { sinEsquema, toParagraphs } from '../../src/lib/text';

test('toParagraphs', () => {
  expect(toParagraphs('a\nb\n\n\nc  \n')).toEqual(['a\nb', 'c']);
  expect(toParagraphs('   ')).toEqual([]);
});

test('sinEsquema', () => {
  expect(sinEsquema('https://instagram.com/deii_ull')).toBe('instagram.com/deii_ull');
  expect(sinEsquema('http://www.ull.es/')).toBe('ull.es');
});
