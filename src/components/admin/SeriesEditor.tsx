import { actions } from 'astro:actions';
import { useState } from 'preact/hooks';
import { serieInputSchema } from '../../lib/schemas';
import { Formulario, campos, useEnvio } from './form';
import SaveStatus, { type Estado } from './SaveStatus';

type Serie = { id: number; titulo: string; descripcion: string };
const VACIA = { titulo: '', descripcion: '' };

function SerieForm({ serie, onCreada, onBorrar, ocupado }: { serie?: Serie; onCreada?: (s: Serie) => void; onBorrar?: () => void; ocupado: boolean }) {
  const [data, setData] = useState(serie ?? VACIA);
  const { errores, estado, limpiar, enviar } = useEnvio();
  const set = (d: typeof data) => {
    setData(d);
    limpiar();
  };
  const c = campos(data, set, errores);
  const guardar = async () => {
    if (serie) {
      await enviar(serieInputSchema, data, (d) => actions.updateSerie({ ...d, id: serie.id }));
      return;
    }
    const r = await enviar(serieInputSchema, data, (d) => actions.createSerie(d));
    if (!r) return;
    onCreada!({ id: r.res.serie.id, titulo: r.data.titulo, descripcion: r.data.descripcion ?? '' });
    setData(VACIA);
  };
  return (
    <Formulario onGuardar={guardar} estado={estado} errores={errores}>
      <fieldset class="envio" disabled={estado.tipo === 'guardando' || ocupado}>
        {c('titulo', 'Nombre', { maxLength: 200 })}
        {c('descripcion', 'Descripción (opcional)', { area: true })}
        {onBorrar && (
          <button type="button" class="b" onClick={onBorrar}>
            Borrar serie
          </button>
        )}
      </fieldset>
    </Formulario>
  );
}

export default function SeriesEditor({ series: iniciales }: { series: Serie[] }) {
  const [series, setSeries] = useState(iniciales);
  const [estado, setEstado] = useState<Estado>({ tipo: 'inicial' });

  const borrar = async (s: Serie) => {
    if (!confirm(`¿Borrar la serie «${s.titulo}»? Sus actividades no se borran: pasarán a ser actividades sueltas.`)) return;
    setEstado({ tipo: 'guardando' });
    const { error } = await actions.deleteSerie({ id: s.id }).catch(() => ({ error: true }));
    if (error) return setEstado({ tipo: 'error', mensaje: 'No se ha podido borrar. Inténtalo de nuevo.' });
    setSeries(series.filter((x) => x.id !== s.id));
    setEstado({ tipo: 'ok' });
    document.querySelector<HTMLElement>('.serie-nueva input')?.focus();
  };

  return (
    <>
      {series.length === 0 && <p>Todavía no hay series.</p>}
      {series.map((s) => (
        <section key={s.id} class="serie" aria-label={s.titulo}>
          <SerieForm serie={s} onBorrar={() => borrar(s)} ocupado={estado.tipo === 'guardando'} />
        </section>
      ))}
      <SaveStatus estado={estado} />
      <section class="serie-nueva">
        <h2>Nueva serie</h2>
        <SerieForm onCreada={(s) => setSeries([...series, s])} ocupado={false} />
      </section>
    </>
  );
}
