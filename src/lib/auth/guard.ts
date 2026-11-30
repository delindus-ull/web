import { ActionError } from 'astro:actions';

export function normalizePath(pathname: string): string {
  let p = pathname;
  try {
    p = decodeURIComponent(p);
  } catch {
    return '/\0malformed';
  }
  const out: string[] = [];
  for (const seg of p.replace(/\\/g, '/').toLowerCase().split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') out.pop();
    else out.push(seg);
  }
  return '/' + out.join('/');
}

const under = (p: string, base: string) => p === base || p.startsWith(base + '/');

export function isProtectedPath(pathname: string): boolean {
  const p = normalizePath(pathname);
  if (p === '/admin/login') return false;
  return under(p, '/admin') || under(p, '/api/admin') || under(p, '/_actions') || p.includes('\0');
}

export function isPrivatePath(pathname: string): boolean {
  const p = normalizePath(pathname);
  return under(p, '/admin') || under(p, '/api') || under(p, '/_actions');
}

export function requireAdmin(locals: App.Locals): void {
  if (!locals.adminEmail) throw new ActionError({ code: 'UNAUTHORIZED' });
}

export function isApiPath(pathname: string): boolean {
  const p = normalizePath(pathname);
  return under(p, '/api') || under(p, '/_actions');
}
