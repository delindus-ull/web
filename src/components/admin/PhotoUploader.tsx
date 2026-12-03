import { actions } from 'astro:actions';
import { useId, useState } from 'preact/hooks';
import { resizeImage } from '../../lib/client/resize';
import { MAX_ORIGEN, mensajeSubida, nombreBase, subir } from '../../lib/client/upload';
import { CUOTA_LLENA } from '../../lib/quota';
import type { Foto } from './FotoList';

export type Cuota = { used: number; quota: number; status: 'ok' | 'warn' | 'full' };
type Fila = { nombre: string; estado: 'espera' | 'preparando' | 'subiendo' | 'guardando' | 'lista' | 'error'; progreso: number; mensaje?: string };

const textos = { espera: 'En espera', preparando: 'Preparando…', subiendo: 'Subiendo…', guardando: 'Guardando…', lista: 'Lista', error: '' };
const mb = (n: number) =>
  n >= 1e9
    ? `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(n / 1e9)} GB`
    : `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(n / 1e6)} MB`;

export default function PhotoUploader({ actividadId, cuota, onFoto, onCuota }: { actividadId: number; cuota: Cuota; onFoto: (f: Foto) => void; onCuota: (c: Cuota) => void }) {
  const id = useId();
  const [filas, setFilas] = useState<Fila[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const lleno = cuota.status === 'full';
  const pct = Math.min(100, Math.round((cuota.used / cuota.quota) * 100));

  const elegir = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    input.value = '';
    if (files.length === 0) return;
    let lista: Fila[] = files.map((f) => ({ nombre: f.name, estado: 'espera', progreso: 0 }));
    const set = (i: number, cambio: Partial<Fila>) => {
      lista = lista.map((x, k) => (k === i ? { ...x, ...cambio } : x));
      setFilas(lista);
    };
    setFilas(lista);
    setOcupado(true);
    let c = cuota;
    for (const [i, file] of files.entries()) {
      try {
        if (c.status === 'full') throw new Error('cuota');
        if (file.size > MAX_ORIGEN) throw new Error('tamano');
        set(i, { estado: 'preparando' });
        const full = await resizeImage(file, 1600);
        const thumb = await resizeImage(file, 480);
        const total = full.blob.size + thumb.blob.size;
        set(i, { estado: 'subiendo' });
        const base = `actividades/${actividadId}/${nombreBase(file)}`;
        const blobUrl = await subir(base, full.blob, (n) => set(i, { progreso: n / total }));
        const thumbUrl = await subir(`${base}-480`, thumb.blob, (n) => set(i, { progreso: (full.blob.size + n) / total }));
        set(i, { estado: 'guardando', progreso: 1 });
        const { data, error } = await actions.addFoto({ actividadId, blobUrl, thumbUrl, ancho: full.width, alto: full.height, bytes: total });
        if (error) throw error;
        onFoto(data.foto);
        set(i, { estado: 'lista' });
      } catch (e) {
        set(i, { estado: 'error', mensaje: mensajeSubida(e) });
      }
      const { data } = await actions.getQuota({}).catch(() => ({ data: undefined }));
      if (data) {
        c = data;
        onCuota(data);
      }
    }
    setOcupado(false);
  };

  return (
    <div class="subida">
      <div class={`cuota cuota-${cuota.status}`}>
        <p>
          Espacio de fotos: {mb(cuota.used)} de {mb(cuota.quota)} ({pct} %)
        </p>
        <div class="cuota-barra" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </div>
        {cuota.status === 'warn' && <p class="aviso">Queda poco espacio. Borra fotos antiguas si vas a subir muchas.</p>}
        {lleno && <p class="aviso">{CUOTA_LLENA}</p>}
      </div>
      <div class="campo">
        <label for={id}>Añadir fotos</label>
        <p class="ayuda" id={`${id}-a`}>
          Puedes elegir varias a la vez, de la galería o con la cámara. Se reducen antes de subirlas.
        </p>
        <input id={id} type="file" accept="image/*" multiple disabled={lleno || ocupado} aria-describedby={`${id}-a`} onChange={(e) => elegir(e.currentTarget)} />
      </div>
      {filas.length > 0 && (
        <ul class="filas-subida" aria-live="polite">
          {filas.map((f, i) => (
            <li key={i} class={`subida-${f.estado}`}>
              <span class="nombre">{f.nombre}</span>
              {f.estado === 'subiendo' && <progress max={1} value={f.progreso} aria-label={`Progreso de ${f.nombre}`} />}
              <span class={f.estado === 'error' ? 'error' : 'estado'}>{f.estado === 'error' ? f.mensaje : textos[f.estado]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
