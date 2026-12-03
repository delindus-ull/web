import { upload } from '@vercel/blob/client';
import { isActionError } from 'astro:actions';
import { CUOTA_LLENA } from '../quota';
import { slugify } from '../slug';

export const MAX_ORIGEN = 15 * 1024 * 1024;

export function nombreBase(file: File): string {
  return slugify(file.name.replace(/\.[^.]*$/, '')) || 'foto';
}

export async function subir(pathname: string, blob: Blob, onProgress?: (loaded: number) => void): Promise<string> {
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const r = await upload(`${pathname}.${ext}`, blob, {
    access: 'public',
    handleUploadUrl: '/api/admin/blob',
    contentType: blob.type,
    onUploadProgress: onProgress && ((p) => onProgress(p.loaded)),
  });
  return r.url;
}

export function mensajeSubida(e: unknown): string {
  if (e instanceof Error && e.message === 'formato') return 'No se puede leer esta imagen (por ejemplo, HEIC en este navegador). Prueba con JPG o PNG.';
  if (e instanceof Error && e.message === 'cuota') return CUOTA_LLENA;
  if (e instanceof Error && e.message === 'tamano') return 'Pesa más de 15 MB. Elige una foto más pequeña.';
  if (isActionError(e)) {
    if (e.code === 'UNAUTHORIZED') return 'La sesión ha caducado. Vuelve a entrar.';
    if (e.code === 'FORBIDDEN') return CUOTA_LLENA;
  }
  if (e instanceof Error && e.message.includes('client token')) {
    return 'El servidor no ha autorizado la subida. Vuelve a entrar en el panel; si sigue pasando, el almacenamiento de fotos no está configurado.';
  }
  return 'No se ha podido subir. Comprueba la conexión e inténtalo de nuevo.';
}
