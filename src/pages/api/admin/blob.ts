import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { ActionError } from 'astro:actions';
import type { APIRoute } from 'astro';
import { getDb } from '../../../db/client';
import { usedBytes } from '../../../db/repo/actividades';
import { requireAdmin } from '../../../lib/auth/guard';
import { CUOTA_LLENA, quotaBytes, quotaStatus } from '../../../lib/quota';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const res = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        requireAdmin(locals);
        if (!/^(actividades\/\d+|equipo)\/[\w.-]+$/.test(pathname) || pathname.includes('..')) throw new ActionError({ code: 'BAD_REQUEST', message: 'Ruta no válida' });
        if (quotaStatus(await usedBytes(getDb()), quotaBytes()) === 'full') throw new ActionError({ code: 'FORBIDDEN', message: CUOTA_LLENA });
        return { allowedContentTypes: ['image/webp', 'image/jpeg'], maximumSizeInBytes: 5_000_000, addRandomSuffix: true };
      },
    });
    return Response.json(res);
  } catch (e) {
    console.error('Subida rechazada', e);
    const status = e instanceof ActionError ? e.status : 400;
    return Response.json({ error: e instanceof Error ? e.message : 'Error' }, { status });
  }
};
