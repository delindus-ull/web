import { describe, expect, it } from 'vitest';
import { quotaStatus } from '../../src/lib/quota';

describe('quotaStatus', () => {
  it('thresholds', () => {
    expect(quotaStatus(799, 1000)).toBe('ok');
    expect(quotaStatus(800, 1000)).toBe('warn');
    expect(quotaStatus(1000, 1000)).toBe('full');
  });
});
