import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

type Props<T> = {
  items: T[];
  render: (item: T, onChange: (item: T) => void, index: number) => ComponentChildren;
  empty: () => T;
  onChange: (items: T[]) => void;
  nombre?: string;
  confirmarQuitar?: (item: T) => boolean;
};

export default function ListEditor<T>({ items, render, empty, onChange, nombre = 'Elemento', confirmarQuitar }: Props<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const foco = useRef<string | null>(null);
  const n = nombre.toLowerCase();
  const fila = (i: number) => `:scope > ol > [data-pos="${i}"]`;

  useEffect(() => {
    if (!foco.current) return;
    ref.current?.querySelector<HTMLElement>(foco.current)?.focus();
    foco.current = null;
  });

  const mover = (i: number, d: -1 | 1) => {
    const j = i + d;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const accion = d < 0 ? (j > 0 ? 'subir' : 'bajar') : j < items.length - 1 ? 'bajar' : 'subir';
    foco.current = `${fila(j)} > fieldset > .acciones-item > [data-accion="${accion}"]`;
    onChange(next);
  };

  const quitar = (i: number) => {
    if (confirmarQuitar && !confirmarQuitar(items[i])) return;
    foco.current = items.length > 1 ? `${fila(Math.min(i, items.length - 2))} > fieldset > .acciones-item > [data-accion="quitar"]` : ':scope > [data-accion="anadir"]';
    onChange(items.filter((_, k) => k !== i));
  };

  const anadir = () => {
    foco.current = `${fila(items.length)} :is(input, textarea)`;
    onChange([...items, empty()]);
  };

  return (
    <div ref={ref} class="lista">
      {items.length > 0 && (
        <ol>
          {items.map((item, i) => (
            <li key={i} data-pos={i}>
              <fieldset>
                <legend>
                  {nombre} {i + 1}
                </legend>
                {render(item, (v) => onChange(items.map((x, k) => (k === i ? v : x))), i)}
                <div class="acciones-item">
                  <button type="button" class="b" data-accion="subir" disabled={i === 0} aria-label={`Subir ${n} ${i + 1}`} onClick={() => mover(i, -1)}>
                    Subir
                  </button>
                  <button type="button" class="b" data-accion="bajar" disabled={i === items.length - 1} aria-label={`Bajar ${n} ${i + 1}`} onClick={() => mover(i, 1)}>
                    Bajar
                  </button>
                  <button type="button" class="b" data-accion="quitar" aria-label={`Quitar ${n} ${i + 1}`} onClick={() => quitar(i)}>
                    Quitar
                  </button>
                </div>
              </fieldset>
            </li>
          ))}
        </ol>
      )}
      <button type="button" class="b" data-accion="anadir" aria-label={`Añadir ${n} ${items.length + 1}`} onClick={anadir}>
        Añadir
      </button>
    </div>
  );
}
