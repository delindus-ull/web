import type { APIRoute } from 'astro';
import { generateCodeVerifier, generateState } from 'arctic';
import { getAuthConfig } from '../../../lib/auth/session';
import { OAUTH_STATE_COOKIE, OAUTH_VERIFIER_COOKIE, getGoogle, oauthCookieOptions } from '../../../lib/auth/google';

export const prerender = false;

export const GET: APIRoute = ({ cookies, redirect }) => {
  const google = getAuthConfig() && getGoogle();
  if (!google) return new Response('Configuración de acceso incompleta', { status: 500 });
  const state = generateState();
  const verifier = generateCodeVerifier();
  cookies.set(OAUTH_STATE_COOKIE, state, oauthCookieOptions);
  cookies.set(OAUTH_VERIFIER_COOKIE, verifier, oauthCookieOptions);
  const url = google.createAuthorizationURL(state, verifier, ['openid', 'email', 'profile']);
  url.searchParams.set('prompt', 'select_account');
  return redirect(url.toString());
};
