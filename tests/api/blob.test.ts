import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usedBytes } from '../../src/db/repo/actividades';
import { POST } from '../../src/pages/api/admin/blob';

vi.mock('../../src/db/client', () => ({ getDb: () => ({}) }));
vi.mock('../../src/db/repo/actividades', () => ({ usedBytes: vi.fn() }));

const admin = { adminEmail: 'delindus@ull.edu.es' } as App.Locals;
const anon = { adminEmail: null } as App.Locals;

function pedir(locals: App.Locals, pathname = 'actividades/1/foto.webp') {
  const body = JSON.stringify({ type: 'blob.generate-client-token', payload: { pathname, clientPayload: null, multipart: false } });
  const request = new Request('http://localhost/api/admin/blob', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  return POST({ request, locals } as never) as Promise<Response>;
}

function payload(clientToken: string) {
  const [, , , , b64] = clientToken.split('_');
  const decoded = Buffer.from(b64, 'base64').toString();
  return JSON.parse(Buffer.from(decoded.slice(decoded.indexOf('.') + 1), 'base64').toString());
}

describe('POST /api/admin/blob', () => {
  beforeEach(() => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_store123_secretodeprueba');
    vi.mocked(usedBytes).mockReset().mockResolvedValue(0);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('rechaza sin sesión', async () => {
    const res = await pedir(anon);
    expect(res.status).toBe(401);
    expect(await res.json()).not.toHaveProperty('clientToken');
  });

  it('rechaza con la cuota llena', async () => {
    vi.mocked(usedBytes).mockResolvedValue(1_000_000_000);
    const res = await pedir(admin);
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe('Se ha llenado el espacio de fotos. Borra fotos antiguas para subir nuevas.');
  });

  it('rechaza rutas fuera de actividades/<id>/ y equipo/', async () => {
    for (const p of ['otra/foto.webp', 'actividades/x/foto.webp', 'actividades/1/../../foto.webp', 'equipo/a/b.webp']) {
      expect((await pedir(admin, p)).status).toBe(400);
    }
  });

  it('emite el token con las restricciones de tipo, tamaño y sufijo', async () => {
    const res = await pedir(admin);
    expect(res.status).toBe(200);
    const { clientToken } = await res.json();
    expect(payload(clientToken)).toMatchObject({
      pathname: 'actividades/1/foto.webp',
      allowedContentTypes: ['image/webp', 'image/jpeg'],
      maximumSizeInBytes: 5_000_000,
      addRandomSuffix: true,
    });
    expect((await pedir(admin, 'equipo/ana.webp')).status).toBe(200);
  });
});
