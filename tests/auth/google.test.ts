import { beforeEach, describe, expect, it } from 'vitest';
import { GET } from '../../src/pages/api/auth/google';

beforeEach(() => {
  process.env.ADMIN_EMAIL = 'delindus@ull.edu.es';
  process.env.SESSION_SECRET = 's'.repeat(40);
  process.env.GOOGLE_CLIENT_ID = 'id';
  process.env.GOOGLE_CLIENT_SECRET = 'secret';
  process.env.PUBLIC_SITE_URL = 'https://delindus.vercel.app';
});

describe('google login', () => {
  it('asks Google to let the user pick the account', async () => {
    const ctx = {
      cookies: { set: () => {} },
      redirect: (to: string) => new Response(null, { status: 302, headers: { Location: to } }),
    };
    const res: Response = await (GET as any)(ctx);
    const url = new URL(res.headers.get('Location')!);
    expect(url.searchParams.get('prompt')).toBe('select_account');
    expect(url.searchParams.get('redirect_uri')).toBe('https://delindus.vercel.app/api/auth/callback');
  });
});
