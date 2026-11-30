import { expect, test } from 'vitest';
import { toParagraphs } from '../../src/lib/text';

test('toParagraphs', () => {
  expect(toParagraphs('a\nb\n\n\nc  \n')).toEqual(['a\nb', 'c']);
  expect(toParagraphs('   ')).toEqual([]);
});
