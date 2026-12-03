import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { onRequest } from '../../src/middleware';
import { SESSION_COOKIE, createSessionToken } from '../../src/lib/auth/session';

const S = 's'.repeat(40);
const A = 'delindus@ull.edu.es';

async function run(path: string, opts: { method?: string; token?: string; res?: Response; routePattern?: string } = {}) {
  const url = new URL('http://localhost' + path);
  const locals = {} as App.Locals;
  const ctx = {
    url,
    request: new Request(url, { method: opts.method ?? 'GET' }),
    cookies: { get: (n: string) => (n === SESSION_COOKIE && opts.token ? { value: opts.token } : undefined) },
    locals,
    routePattern: opts.routePattern,
    redirect: (to: string) => new Response(null, { status: 302, headers: { Location: to } }),
  };
  const res = await (onRequest as any)(ctx, async () => opts.res ?? new Response('<p>x</p>', { headers: { 'Content-Type': 'text/html' } }));
  return { res: res as Response, locals };
}

beforeEach(() => {
  process.env.ADMIN_EMAIL = A;
  process.env.SESSION_SECRET = S;
  delete process.env.DEV_ADMIN_BYPASS;
});
afterEach(() => {
  delete process.env.ADMIN_EMAIL;
  delete process.env.SESSION_SECRET;
});

describe('middleware', () => {
  it('redirects unauthenticated pages and 401s api, actions and form actions', async () => {
    const page = await run('/admin');
    expect(page.res.status).toBe(302);
    expect(page.res.headers.get('Location')).toBe('/admin/login');
    expect(page.res.headers.get('Cache-Control')).toBe('no-store');
    expect((await run('/admin/x%2f..%2flogin')).res.status).toBe(302);
    expect((await run('/api/admin/blob')).res.status).toBe(401);
    const action = (await run('/_actions/saveSection', { method: 'POST' })).res;
    expect(action.status).toBe(401);
    expect(await action.json()).toMatchObject({ type: 'AstroActionError', code: 'UNAUTHORIZED' });
    expect((await run('/actividades?_action=saveSection', { method: 'POST' })).res.status).toBe(401);
    expect((await run('/admin/login')).res.status).toBe(200);
  });

  it('gates on the rendered route even when url.pathname looks like the login page', async () => {
    for (const routePattern of ['/admin/[section]', '/admin/actividades/[id]']) {
      const r = await run('/admin/login', { routePattern });
      expect(r.res.status).toBe(302);
    }
    expect((await run('/admin/login', { routePattern: '/_actions/[...path]', method: 'POST' })).res.status).toBe(401);
    expect((await run('/admin/login', { routePattern: '/api/admin/blob' })).res.status).toBe(401);
    expect((await run('/admin/login', { routePattern: '/admin/login' })).res.status).toBe(200);
  });

  it('lets a valid session through and sets adminEmail', async () => {
    const token = await createSessionToken(A.toUpperCase(), S);
    const { res, locals } = await run('/admin', { token });
    expect(res.status).toBe(200);
    expect(locals.adminEmail).toBe(A);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('rejects a valid token for another email, a wrong secret, and fails closed without config', async () => {
    expect((await run('/admin', { token: await createSessionToken('other@ull.edu.es', S) })).res.status).toBe(302);
    expect((await run('/admin', { token: await createSessionToken(A, 'x'.repeat(40)) })).res.status).toBe(302);
    process.env.SESSION_SECRET = 'short';
    expect((await run('/admin', { token: await createSessionToken(A, S) })).res.status).toBe(302);
  });

  it('sets Cache-Control only where appropriate and never overrides', async () => {
    expect((await run('/')).res.headers.get('Cache-Control')).toBe('public, s-maxage=60, stale-while-revalidate=600');
    expect((await run('/', { res: new Response('x', { status: 404, headers: { 'Content-Type': 'text/html' } }) })).res.headers.has('Cache-Control')).toBe(false);
    expect((await run('/', { res: new Response('{}', { headers: { 'Content-Type': 'application/json' } }) })).res.headers.has('Cache-Control')).toBe(false);
    expect((await run('/', { method: 'POST' })).res.headers.has('Cache-Control')).toBe(false);
    expect((await run('/', { method: 'HEAD' })).res.headers.get('Cache-Control')).toBe('public, s-maxage=60, stale-while-revalidate=600');
    expect((await run('/admin', { method: 'HEAD' })).res.headers.get('Cache-Control')).toBe('no-store');
    expect((await run('/', { res: new Response('x', { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'max-age=5' } }) })).res.headers.get('Cache-Control')).toBe('max-age=5');
    expect((await run('/api/auth/google')).res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('never caches an admin route even when url.pathname looks public', async () => {
    const token = await createSessionToken(A, S);
    for (const method of ['GET', 'HEAD']) {
      const { res } = await run('/foo', { token, method, routePattern: '/admin/[section]' });
      expect(res.status).toBe(200);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
    }
    for (const routePattern of ['/api/auth/callback', '/admin/login']) {
      const { res } = await run('/foo', { routePattern });
      expect(res.status).toBe(200);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
    }
  });
});
