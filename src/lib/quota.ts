export function quotaStatus(used: number, quota: number): 'ok' | 'warn' | 'full' {
  if (used >= quota) return 'full';
  return used >= 0.8 * quota ? 'warn' : 'ok';
}
