import { ActionError } from 'astro:actions';

const LOGIN = /^\/admin\/login\/?$/i;

function decoded(pathname: string): string | null {
  try {
    return decodeURIComponent(pathname).toLowerCase().replace(/[\\/]+/g, '/');
  } catch {
    return null;
  }
}

const under = (p: string, base: string) => p === base || p.startsWith(base + '/');

export function isProtectedPath(pathname: string): boolean {
  if (LOGIN.test(pathname)) return false;
  const p = decoded(pathname);
  return p === null || under(p, '/admin') || under(p, '/api/admin') || under(p, '/_actions');
}

export function isPrivatePath(pathname: string): boolean {
  const p = decoded(pathname);
  return p === null || under(p, '/admin') || under(p, '/api') || under(p, '/_actions');
}

export function isApiPath(pathname: string): boolean {
  const p = decoded(pathname);
  return p !== null && (under(p, '/api') || under(p, '/_actions'));
}

export function requireAdmin(locals: App.Locals): void {
  if (!locals.adminEmail) throw new ActionError({ code: 'UNAUTHORIZED' });
}
