import type { TargetedPointerEvent } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { arrastrar, recorteCuadrado } from '../../lib/encuadre';
import { Campo } from './form';

export default function RecorteCuadrado({ bmp, onCerrar }: { bmp: ImageBitmap; onCerrar: (lienzo?: HTMLCanvasElement) => void }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const puntero = useRef({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const { x, y, lado } = recorteCuadrado(bmp.width, bmp.height, zoom, pos.x, pos.y);
  const sobraX = bmp.width - lado;
  const sobraY = bmp.height - lado;

  useEffect(() => dialog.current!.showModal(), []);

  useLayoutEffect(() => {
    const c = lienzo.current!;
    c.width = c.height = Math.min(480, Math.round(lado));
    c.getContext('2d')!.drawImage(bmp, x, y, lado, lado, 0, 0, c.width, c.height);
  }, [bmp, x, y, lado]);

  const mover = (e: TargetedPointerEvent<HTMLCanvasElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const escala = lado / e.currentTarget.clientWidth;
    const dx = (e.clientX - puntero.current.x) * escala;
    const dy = (e.clientY - puntero.current.y) * escala;
    puntero.current = { x: e.clientX, y: e.clientY };
    setPos((p) => ({ x: arrastrar(p.x, dx, sobraX), y: arrastrar(p.y, dy, sobraY) }));
  };

  return (
    <dialog ref={dialog} class="recorte on-light" aria-labelledby={id} onClose={(e) => onCerrar(e.currentTarget.returnValue === 'usar' ? lienzo.current! : undefined)}>
      <h2 id={id}>Recortar foto</h2>
      <canvas
        ref={lienzo}
        role="img"
        aria-label="Vista previa del recorte"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          puntero.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={mover}
      />
      <Campo label="Zoom" ayuda="Arrastra la foto o usa las barras." type="range" min={1} max={3} step={0.1} value={String(zoom)} onValue={(v) => setZoom(Number(v))} />
      <Campo label="Horizontal" type="range" min={0} max={100} value={String(pos.x)} disabled={sobraX === 0} onValue={(v) => setPos({ ...pos, x: Number(v) })} />
      <Campo label="Vertical" type="range" min={0} max={100} value={String(pos.y)} disabled={sobraY === 0} onValue={(v) => setPos({ ...pos, y: Number(v) })} />
      <div class="acciones-item">
        <button type="button" class="b b-primario" onClick={() => dialog.current!.close('usar')}>
          Usar recorte
        </button>
        <button type="button" class="b" onClick={() => dialog.current!.close()}>
          Cancelar
        </button>
      </div>
    </dialog>
  );
}
