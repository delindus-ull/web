import { defineMiddleware } from 'astro:middleware';
import { SESSION_COOKIE, getAuthConfig, readSessionToken } from './lib/auth/session';
import { isApiPath, isPrivatePath, isProtectedPath, isProtectedRoute } from './lib/auth/guard';

const PUBLIC_CACHE = 'public, s-maxage=60, stale-while-revalidate=600';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, searchParams } = context.url;
  const isFormAction = context.request.method === 'POST' && searchParams.has('_action');
  const protectedRequest = isFormAction || isProtectedPath(pathname) || isProtectedRoute(context.routePattern);
  let adminEmail: string | null = null;

  if (import.meta.env.DEV && process.env.DEV_ADMIN_BYPASS === '1') {
    adminEmail = process.env.ADMIN_EMAIL ?? null;
  } else {
    const token = context.cookies.get(SESSION_COOKIE)?.value;
    const config = token || protectedRequest ? getAuthConfig() : null;
    if (config) {
      const session = await readSessionToken(token, config.secret);
      if (session?.email.toLowerCase() === config.adminEmail.toLowerCase()) adminEmail = config.adminEmail;
    }
  }
  context.locals.adminEmail = adminEmail;

  if (!adminEmail && protectedRequest) {
    if (isFormAction || isApiPath(pathname) || /^\/(api|_actions)(\/|$)/i.test(context.routePattern ?? '')) {
      return new Response(JSON.stringify({ error: 'No autorizado', type: 'AstroActionError', code: 'UNAUTHORIZED' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });
    }
    const res = context.redirect('/admin/login');
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }

  const response = await next();
  if (!response.headers.has('Cache-Control')) {
    if (protectedRequest || isPrivatePath(pathname) || isPrivatePath(context.routePattern ?? '')) {
      response.headers.set('Cache-Control', 'no-store');
    } else if (
      (context.request.method === 'GET' || context.request.method === 'HEAD') &&
      response.status >= 200 &&
      response.status < 300 &&
      response.headers.get('Content-Type')?.includes('text/html')
    ) {
      response.headers.set('Cache-Control', PUBLIC_CACHE);
    }
  }
  return response;
});
