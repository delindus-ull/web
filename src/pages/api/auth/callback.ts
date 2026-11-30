import type { APIRoute } from 'astro';
import { decodeIdToken } from 'arctic';
import { SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken, getAuthConfig, isAllowedAccount } from '../../../lib/auth/session';
import { OAUTH_STATE_COOKIE, OAUTH_VERIFIER_COOKIE, getGoogle } from '../../../lib/auth/google';

export const prerender = false;

const DENIED = '/admin/login?error=cuenta';

export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  const state = cookies.get(OAUTH_STATE_COOKIE)?.value;
  const verifier = cookies.get(OAUTH_VERIFIER_COOKIE)?.value;
  cookies.delete(OAUTH_STATE_COOKIE, { path: '/api/auth' });
  cookies.delete(OAUTH_VERIFIER_COOKIE, { path: '/api/auth' });

  const config = getAuthConfig();
  const google = config && getGoogle();
  if (!config || !google) return new Response('Configuración de acceso incompleta', { status: 500 });

  const code = url.searchParams.get('code');
  if (!code || !state || !verifier || url.searchParams.get('state') !== state) return redirect(DENIED);

  let claims: { email?: string; email_verified?: boolean };
  try {
    const tokens = await google.validateAuthorizationCode(code, verifier);
    claims = decodeIdToken(tokens.idToken()) as typeof claims;
  } catch {
    return redirect(DENIED);
  }
  if (!isAllowedAccount(claims, config.adminEmail)) return redirect(DENIED);

  cookies.set(SESSION_COOKIE, await createSessionToken(config.adminEmail, config.secret), {
    httpOnly: true,
    secure: !import.meta.env.DEV,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return redirect('/admin');
};
