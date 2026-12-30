import { useId, useRef, useState } from 'preact/hooks';
import { decodeImage, encodeCanvas } from '../../lib/client/resize';
import { MAX_ORIGEN, mensajeSubida, nombreBase, subir } from '../../lib/client/upload';
import RecorteCuadrado from './RecorteCuadrado';

export default function FotoMiembro({ url, nombre, onChange, onSubiendo }: { url?: string; nombre: string; onChange: (url: string | undefined) => void; onSubiendo: (v: boolean) => void }) {
  const id = useId();
  const ultimo = useRef(onChange);
  ultimo.current = onChange;
  const [estado, setEstado] = useState<{ subiendo: boolean; error?: string }>({ subiendo: false });
  const [recorte, setRecorte] = useState<{ bmp: ImageBitmap; onCerrar: (lienzo?: HTMLCanvasElement) => void }>();

  const elegir = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setEstado({ subiendo: true });
    onSubiendo(true);
    try {
      if (file.size > MAX_ORIGEN) throw new Error('tamano');
      const bmp = await decodeImage(file);
      const lienzo = await new Promise<HTMLCanvasElement | undefined>((onCerrar) => setRecorte({ bmp, onCerrar }));
      setRecorte(undefined);
      bmp.close();
      if (lienzo) ultimo.current(await subir(`equipo/${nombreBase(file)}`, await encodeCanvas(lienzo)));
      else requestAnimationFrame(() => input.focus());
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
      {recorte && <RecorteCuadrado {...recorte} />}
      {estado.subiendo && !recorte && <p role="status">Subiendo foto…</p>}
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
