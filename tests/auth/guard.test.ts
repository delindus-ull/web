import { describe, expect, it } from 'vitest';
import { isProtectedPath, requireAdmin } from '../../src/lib/auth/guard';

describe('isProtectedPath', () => {
  it.each([
    '/admin', '/admin/', '/admin/actividades', '/ADMIN', '/Admin/x', '/api/admin/blob', '/api/ADMIN/blob',
    '/_actions/saveSection', '/_actions', '/admin/login/../x', '/admin/login/../../admin', '/admin/loginx',
    '/admin/login/x', '/%61dmin', '/admin//x', '/admin/./x', '/public/../admin', '/api/admin/%2e%2e/admin', '/admin%2fx', '/%',
  ])('protects %s', (p) => expect(isProtectedPath(p)).toBe(true));

  it.each(['/admin/login', '/admin/login/', '/ADMIN/LOGIN', '/actividades', '/', '/api/auth/google', '/administracion', '/admin/x/../login'])(
    'allows %s',
    (p) => expect(isProtectedPath(p)).toBe(false),
  );
});

describe('requireAdmin', () => {
  it('throws UNAUTHORIZED without session', () => {
    expect(() => requireAdmin({ adminEmail: null } as App.Locals)).toThrow('UNAUTHORIZED');
    expect(() => requireAdmin({ adminEmail: 'a@b.c' } as App.Locals)).not.toThrow();
  });
});
