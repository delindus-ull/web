import { actions } from 'astro:actions';
import { useEffect, useRef, useState } from 'preact/hooks';
import SaveStatus, { type Estado } from './SaveStatus';

type Item = { id: number; siglas: string; nombre: string };

const FALLO: Estado = { tipo: 'error', mensaje: 'No se ha podido guardar. Inténtalo de nuevo.' };

export default function GradosList({ grados }: { grados: Item[] }) {
  const [items, setItems] = useState(grados);
  const [estado, setEstado] = useState<Estado>({ tipo: 'inicial' });
  const ref = useRef<HTMLDivElement>(null);
  const foco = useRef<string | null>(null);

  useEffect(() => {
    if (!foco.current) return;
    ref.current?.querySelector<HTMLElement>(foco.current)?.focus();
    foco.current = null;
  });

  const mover = async (i: number, d: -1 | 1) => {
    if (estado.tipo === 'guardando') return;
    const j = i + d;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const accion = d < 0 ? (j > 0 ? 'subir' : 'bajar') : j < items.length - 1 ? 'bajar' : 'subir';
    foco.current = `[data-pos="${j}"] [data-accion="${accion}"]`;
    const prev = items;
    setItems(next);
    setEstado({ tipo: 'guardando' });
    const { error } = await actions.reorderGrados({ ids: next.map((g) => g.id) }).catch(() => ({ error: true }));
    if (error) setItems(prev);
    setEstado(error ? FALLO : { tipo: 'ok' });
  };

  const borrar = async (g: Item) => {
    if (estado.tipo === 'guardando') return;
    if (!confirm(`¿Borrar ${g.siglas}? Se quitará de la web y no se puede deshacer.`)) return;
    setEstado({ tipo: 'guardando' });
    const { error } = await actions.deleteGrado({ id: g.id }).catch(() => ({ error: true }));
    if (error) return setEstado(FALLO);
    foco.current = '.nuevo';
    setItems(items.filter((x) => x.id !== g.id));
    setEstado({ tipo: 'ok' });
  };

  return (
    <div ref={ref} class="lista">
      {items.length === 0 && <p>Todavía no hay grados.</p>}
      <ol>
        {items.map((g, i) => (
          <li key={g.id} data-pos={i} class="fila">
            <a href={`/admin/grados/${g.id}`}>
              <b>{g.siglas}</b> {g.nombre}
            </a>
            <div class="acciones-item">
              <button type="button" class="b" data-accion="subir" disabled={i === 0} aria-label={`Subir ${g.siglas}, posición ${i + 1}`} onClick={() => mover(i, -1)}>
                Subir
              </button>
              <button type="button" class="b" data-accion="bajar" disabled={i === items.length - 1} aria-label={`Bajar ${g.siglas}, posición ${i + 1}`} onClick={() => mover(i, 1)}>
                Bajar
              </button>
              <button type="button" class="b" onClick={() => borrar(g)} aria-label={`Borrar ${g.siglas}`}>
                Borrar
              </button>
            </div>
          </li>
        ))}
      </ol>
      <a class="b b-primario nuevo" href="/admin/grados/nuevo">
        Añadir grado
      </a>
      <SaveStatus estado={estado} />
    </div>
  );
}
