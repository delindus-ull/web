import { Google } from 'arctic';

export const OAUTH_STATE_COOKIE = 'oauth_state';
export const OAUTH_VERIFIER_COOKIE = 'oauth_verifier';

export const oauthCookieOptions = {
  httpOnly: true,
  secure: !import.meta.env.DEV,
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: 600,
} as const;

export function getGoogle(): Google | null {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  const site = process.env.PUBLIC_SITE_URL;
  if (!id || !secret || !site) {
    console.error('[auth] GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET or PUBLIC_SITE_URL missing');
    return null;
  }
  return new Google(id, secret, `${site.replace(/\/$/, '')}/api/auth/callback`);
}
