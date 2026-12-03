export type Estado = { tipo: 'inicial' | 'guardando' | 'ok' } | { tipo: 'error'; mensaje: string };

const textos = { inicial: '', guardando: 'Guardando…', ok: 'Guardado. Se verá en la web en menos de un minuto.' };

export default function SaveStatus({ estado }: { estado: Estado }) {
  return (
    <p class={`estado estado-${estado.tipo}`} role="status" aria-live="polite">
      {estado.tipo === 'error' ? estado.mensaje : textos[estado.tipo]}
    </p>
  );
}
