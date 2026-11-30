const canarias = new Intl.DateTimeFormat('en-CA', { timeZone: 'Atlantic/Canary' });

export function todayInCanarias(now: Date = new Date()): string {
  return canarias.format(now);
}

export function avisosVigentes<T extends { visibleHasta: string }>(avisos: T[], now: Date = new Date()): T[] {
  const hoy = todayInCanarias(now);
  return avisos.filter((a) => a.visibleHasta >= hoy);
}

export function yearOf(fecha: string): number {
  return Number(fecha.split('-')[0]);
}
