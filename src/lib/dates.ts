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

const fechaLargaFmt = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });

export function fechaLarga(fecha: string): string {
  return fechaLargaFmt.format(new Date(`${fecha}T00:00:00Z`));
}
