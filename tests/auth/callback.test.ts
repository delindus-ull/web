import { beforeEach, describe, expect, it, vi } from 'vitest';

const google = { validateAuthorizationCode: vi.fn() };
vi.mock('../../src/lib/auth/google', async (orig) => ({ ...(await orig<object>()), getGoogle: () => google }));

import { GET } from '../../src/pages/api/auth/callback';
import { SESSION_COOKIE, readSessionToken } from '../../src/lib/auth/session';

const S = 's'.repeat(40);
const A = 'delindus@ull.edu.es';
const jwt = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;

function call(query: string, cookies: Record<string, string>) {
  const set = new Map<string, string>();
  const deleted: string[] = [];
  const ctx = {
    url: new URL('http://localhost/api/auth/callback?' + query),
    cookies: {
      get: (n: string) => (cookies[n] ? { value: cookies[n] } : undefined),
      set: (n: string, v: string) => void set.set(n, v),
      delete: (n: string) => void deleted.push(n),
    },
    redirect: (to: string) => new Response(null, { status: 302, headers: { Location: to } }),
  };
  return (GET as any)(ctx).then((res: Response) => ({ res, set, deleted }));
}

const good = { oauth_state: 'st', oauth_verifier: 'v' };

beforeEach(() => {
  process.env.ADMIN_EMAIL = A;
  process.env.SESSION_SECRET = S;
  google.validateAuthorizationCode.mockReset();
});

describe('callback', () => {
  it('state mismatch or missing cookies: denied, no session, temp cookies cleared', async () => {
    for (const [q, c] of [['code=c&state=other', good], ['code=c&state=st', { oauth_state: 'st' }], ['code=c', good]] as const) {
      const { res, set, deleted } = await call(q, { ...c });
      expect(res.headers.get('Location')).toBe('/admin/login?error=cuenta');
      expect(set.has(SESSION_COOKIE)).toBe(false);
      expect(deleted).toEqual(['oauth_state', 'oauth_verifier']);
    }
    expect(google.validateAuthorizationCode).not.toHaveBeenCalled();
  });

  it('token exchange error: denied', async () => {
    google.validateAuthorizationCode.mockRejectedValue(new Error('bad'));
    const { res, set } = await call('code=c&state=st', good);
    expect(res.headers.get('Location')).toBe('/admin/login?error=cuenta');
    expect(set.has(SESSION_COOKIE)).toBe(false);
  });

  it('disallowed or unverified account: denied, no session', async () => {
    for (const claims of [{ email: 'alu@ull.edu.es', email_verified: true }, { email: A, email_verified: false }]) {
      google.validateAuthorizationCode.mockResolvedValue({ idToken: () => jwt(claims) });
      const { res, set } = await call('code=c&state=st', good);
      expect(res.headers.get('Location')).toBe('/admin/login?error=cuenta');
      expect(set.has(SESSION_COOKIE)).toBe(false);
    }
  });

  it('admin account: session cookie set and redirect to /admin', async () => {
    google.validateAuthorizationCode.mockResolvedValue({ idToken: () => jwt({ email: A.toUpperCase(), email_verified: true }) });
    const { res, set } = await call('code=c&state=st', good);
    expect(res.headers.get('Location')).toBe('/admin');
    expect(await readSessionToken(set.get(SESSION_COOKIE), S)).toEqual({ email: A });
  });

  it('missing config: 500 and temp cookies still cleared', async () => {
    delete process.env.SESSION_SECRET;
    const { res, deleted } = await call('code=c&state=st', good);
    expect(res.status).toBe(500);
    expect(deleted).toEqual(['oauth_state', 'oauth_verifier']);
  });
});
