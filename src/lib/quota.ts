export function quotaStatus(used: number, quota: number): 'ok' | 'warn' | 'full' {
  if (used >= quota) return 'full';
  return used >= 0.8 * quota ? 'warn' : 'ok';
}

export function quotaBytes(): number {
  return Number(process.env.BLOB_QUOTA_BYTES) || 1_000_000_000;
}

export const CUOTA_LLENA = 'Se ha llenado el espacio de fotos. Borra fotos antiguas para subir nuevas.';
