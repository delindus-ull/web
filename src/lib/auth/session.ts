import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'delindus_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

const key = (secret: string) => new TextEncoder().encode(secret);

export async function createSessionToken(email: string, secret: string, now = new Date()): Promise<string> {
  const iat = Math.floor(now.getTime() / 1000);
  return new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(iat)
    .setExpirationTime(iat + SESSION_MAX_AGE)
    .sign(key(secret));
}

export async function readSessionToken(token: string | undefined, secret: string): Promise<{ email: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ['HS256'] });
    return typeof payload.email === 'string' && payload.email ? { email: payload.email } : null;
  } catch {
    return null;
  }
}

export function isAllowedAccount(claims: { email?: string; email_verified?: boolean }, adminEmail: string): boolean {
  return (
    claims.email_verified === true &&
    typeof claims.email === 'string' &&
    claims.email.trim().toLowerCase() === adminEmail.trim().toLowerCase()
  );
}

export function getAuthConfig(): { adminEmail: string; secret: string } | null {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const secret = process.env.SESSION_SECRET;
  if (!adminEmail || !secret || secret.length < 32) {
    console.error('[auth] ADMIN_EMAIL or SESSION_SECRET missing or too short (min 32 chars): admin access disabled');
    return null;
  }
  return { adminEmail, secret };
}
