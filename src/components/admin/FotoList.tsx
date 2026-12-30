import { actions } from 'astro:actions';
import type { TargetedEvent } from 'preact';
import { useEffect, useRef, useState, type Dispatch, type StateUpdater } from 'preact/hooks';
import { ejeRecorte, posicion } from '../../lib/encuadre';
import { Campo } from './form';
import SaveStatus, { type Estado } from './SaveStatus';

export type Foto = { id: number; blobUrl: string; thumbUrl: string; ancho: number; alto: number; alt: string; encuadre: number };

type Props = {
  actividadId: number;
  titulo: string;
  fotos: Foto[];
  setFotos: Dispatch<StateUpdater<Foto[]>>;
  portadaId: number | null;
  setPortadaId: (id: number | null) => void;
  onBorrada: () => void;
};

const FALLO: Estado = { tipo: 'error', mensaje: 'No se ha podido guardar. Inténtalo de nuevo.' };

function Recorte({ foto, onMover, onGuardar }: { foto: Foto; onMover: (n: number) => void; onGuardar: (n: number) => void }) {
  const eje = ejeRecorte(foto.ancho, foto.alto);
  if (!eje) return <p class="ayuda">En el listado se ve entera.</p>;
  return (
    <Campo
      label="Recorte en el listado"
      ayuda={eje === 'horizontal' ? 'Mueve la barra para ver más a la izquierda o a la derecha.' : 'Mueve la barra para ver más arriba o más abajo.'}
      type="range"
      min={0}
      max={100}
      step={5}
      value={String(foto.encuadre)}
      onValue={(v) => onMover(Number(v))}
      onChange={(e: TargetedEvent<HTMLInputElement>) => onGuardar(Number(e.currentTarget.value))}
    />
  );
}

export default function FotoList({ actividadId, titulo, fotos, setFotos, portadaId, setPortadaId, onBorrada }: Props) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'inicial' });
  const [alts, setAlts] = useState<Record<number, string>>({});
  const foco = useRef<string | null>(null);
  const cola = useRef(Promise.resolve());
  const ocupado = estado.tipo === 'guardando';
  const portada = fotos.find((f) => f.id === portadaId) ?? fotos[0];

  useEffect(() => {
    const el = foco.current && !ocupado && document.querySelector<HTMLElement>(foco.current);
    if (!el) return;
    el.focus();
    foco.current = null;
  });

  const ejecutar = async (llamada: () => Promise<{ error?: unknown }>) => {
    setEstado({ tipo: 'guardando' });
    const { error } = await llamada().catch(() => ({ error: true }));
    setEstado(error ? FALLO : { tipo: 'ok' });
    return !error;
  };

  const mover = async (i: number, d: -1 | 1) => {
    const j = i + d;
    const next = [...fotos];
    [next[i], next[j]] = [next[j], next[i]];
    const accion = d < 0 ? (j > 0 ? 'subir' : 'bajar') : j < fotos.length - 1 ? 'bajar' : 'subir';
    foco.current = `[data-pos="${j}"] [data-accion="${accion}"]`;
    setFotos(next);
    if (await ejecutar(() => actions.reorderFotos({ actividadId, ids: next.map((f) => f.id) }))) return;
    const orden = new Map(fotos.map((f, k) => [f.id, k]));
    setFotos((prev) => [...prev].sort((a, b) => (orden.get(a.id) ?? Infinity) - (orden.get(b.id) ?? Infinity)));
  };

  const guardarAlt = async (f: Foto) => {
    const alt = (alts[f.id] ?? f.alt).trim();
    if (alt === f.alt) return;
    if (await ejecutar(() => actions.updateFotoAlt({ id: f.id, alt }))) setFotos((prev) => prev.map((x) => (x.id === f.id ? { ...x, alt } : x)));
  };

  // En cola: con el teclado cada paso guarda, y debe quedar el último.
  const guardarEncuadre = (id: number, encuadre: number) => {
    cola.current = cola.current.then(async () => {
      await ejecutar(() => actions.setEncuadre({ id, encuadre }));
    });
  };

  const usarPortada = async (f: Foto) => {
    if (!(await ejecutar(() => actions.setPortada({ actividadId, fotoId: f.id })))) return;
    foco.current = `[data-id="${f.id}"] .es-portada`;
    setPortadaId(f.id);
  };

  const borrar = async (f: Foto, i: number) => {
    const extra = f.id === portada?.id ? ' Es la portada: se usará la primera foto que quede.' : '';
    if (!confirm(`¿Borrar la foto ${i + 1}? No se puede deshacer.${extra}`)) return;
    if (!(await ejecutar(() => actions.deleteFoto({ id: f.id })))) return;
    const vecina = fotos[i + 1] ?? fotos[i - 1];
    foco.current = vecina ? `[data-id="${vecina.id}"] [data-accion="borrar"]` : '.subida input';
    if (f.id === portadaId) setPortadaId(null);
    setFotos((prev) => prev.filter((x) => x.id !== f.id));
    onBorrada();
  };

  if (fotos.length === 0) return <p>Todavía no hay fotos.</p>;

  return (
    <div class="lista">
      <ol class="fotos">
        {fotos.map((f, i) => (
          <li key={f.id} data-pos={i} data-id={f.id} class="foto">
            <div>
              <img src={f.thumbUrl} alt={f.alt || titulo} width={f.ancho} height={f.alto} style={posicion(f.encuadre)} loading="lazy" />
              <Recorte foto={f} onMover={(encuadre) => setFotos((prev) => prev.map((x) => (x.id === f.id ? { ...x, encuadre } : x)))} onGuardar={(encuadre) => guardarEncuadre(f.id, encuadre)} />
            </div>
            <div>
              <p class="foto-n">
                Foto {i + 1}
                {f.id === portada?.id && (
                  <span class="es-portada" tabIndex={-1}>
                    Portada
                  </span>
                )}
              </p>
              <Campo
                label="Texto alternativo"
                ayuda="Describe la foto para quien no la ve. Si lo dejas vacío, se usa el título."
                value={alts[f.id] ?? f.alt}
                onValue={(v) => setAlts({ ...alts, [f.id]: v })}
                onChange={() => guardarAlt(f)}
                maxLength={300}
              />
              <div class="acciones-item">
                <button type="button" class="b" data-accion="subir" disabled={ocupado || i === 0} aria-label={`Subir foto ${i + 1}`} onClick={() => mover(i, -1)}>
                  Subir
                </button>
                <button type="button" class="b" data-accion="bajar" disabled={ocupado || i === fotos.length - 1} aria-label={`Bajar foto ${i + 1}`} onClick={() => mover(i, 1)}>
                  Bajar
                </button>
                {f.id !== portada?.id && (
                  <button type="button" class="b" disabled={ocupado} aria-label={`Usar la foto ${i + 1} como portada`} onClick={() => usarPortada(f)}>
                    Usar como portada
                  </button>
                )}
                <button type="button" class="b" data-accion="borrar" disabled={ocupado} aria-label={`Borrar foto ${i + 1}`} onClick={() => borrar(f, i)}>
                  Borrar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <SaveStatus estado={estado} />
    </div>
  );
}
