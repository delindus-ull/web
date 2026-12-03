import { describe, expect, it } from 'vitest';
import { createSessionToken, isAllowedAccount, readSessionToken } from '../../src/lib/auth/session';

const S = 's'.repeat(32);
const A = 'delindus@ull.edu.es';

describe('isAllowedAccount', () => {
  it('accepts the admin case-insensitively, only when verified', () => {
    expect(isAllowedAccount({ email: 'DELINDUS@ull.edu.es', email_verified: true }, A)).toBe(true);
    expect(isAllowedAccount({ email: 'alu0101@ull.edu.es', email_verified: true }, A)).toBe(false);
    expect(isAllowedAccount({ email: A, email_verified: false }, A)).toBe(false);
    expect(isAllowedAccount({ email: A }, A)).toBe(false);
    expect(isAllowedAccount({}, A)).toBe(false);
  });
});

describe('session token', () => {
  it('round-trips and rejects bad secret, expiry, garbage', async () => {
    const t = await createSessionToken(A, S);
    expect(await readSessionToken(t, S)).toEqual({ email: A });
    expect(await readSessionToken(t, 'x'.repeat(32))).toBeNull();
    expect(await readSessionToken(await createSessionToken('d', S, new Date('2020-01-01')), S)).toBeNull();
    expect(await readSessionToken('garbage', S)).toBeNull();
    expect(await readSessionToken(undefined, S)).toBeNull();
  });
});
