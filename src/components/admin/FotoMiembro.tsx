import { useId, useRef, useState } from 'preact/hooks';
import { resizeImage } from '../../lib/client/resize';
import { MAX_ORIGEN, mensajeSubida, nombreBase, subir } from '../../lib/client/upload';

export default function FotoMiembro({ url, nombre, onChange, onSubiendo }: { url?: string; nombre: string; onChange: (url: string | undefined) => void; onSubiendo: (v: boolean) => void }) {
  const id = useId();
  const ultimo = useRef(onChange);
  ultimo.current = onChange;
  const [estado, setEstado] = useState<{ subiendo: boolean; error?: string }>({ subiendo: false });

  const elegir = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setEstado({ subiendo: true });
    onSubiendo(true);
    try {
      if (file.size > MAX_ORIGEN) throw new Error('tamano');
      const { blob } = await resizeImage(file, 480);
      const nueva = await subir(`equipo/${nombreBase(file)}`, blob);
      ultimo.current(nueva);
      setEstado({ subiendo: false });
    } catch (e) {
      setEstado({ subiendo: false, error: mensajeSubida(e) });
    } finally {
      onSubiendo(false);
    }
  };

  return (
    <div class="campo foto-miembro">
      <label for={id}>{url ? 'Cambiar foto (opcional)' : 'Foto (opcional)'}</label>
      {url && <img src={url} alt={nombre} width={96} height={96} />}
      <input id={id} type="file" accept="image/*" disabled={estado.subiendo} aria-describedby={estado.error ? `${id}-e` : undefined} onChange={(e) => elegir(e.currentTarget)} />
      {estado.subiendo && <p role="status">Subiendo foto…</p>}
      {estado.error && (
        <p class="error" id={`${id}-e`} role="alert">
          {estado.error}
        </p>
      )}
      {url && (
        <button type="button" class="b" onClick={() => onChange(undefined)}>
          Quitar foto
        </button>
      )}
    </div>
  );
}
