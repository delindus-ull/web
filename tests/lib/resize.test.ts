import { describe, expect, it } from 'vitest';
import { fitWithin } from '../../src/lib/client/resize';

describe('fitWithin', () => {
  it('reduce al lado mayor sin agrandar', () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(3000, 4000, 480)).toEqual({ width: 360, height: 480 });
  });
});
