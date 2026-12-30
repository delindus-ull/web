import { actions } from 'astro:actions';
import { useState } from 'preact/hooks';
import { serieInputSchema } from '../../lib/schemas';
import { Formulario, campos, useEnvio } from './form';
import SaveStatus, { type Estado } from './SaveStatus';

type Serie = { id?: number; titulo: string; descripcion: string };

export default function SerieForm({ serie }: { serie?: Serie }) {
  const [data, setData] = useState<Serie>(serie ?? { titulo: '', descripcion: '' });
  const [estadoBorrar, setEstadoBorrar] = useState<Estado>({ tipo: 'inicial' });
  const { errores, estado, limpiar, enviar } = useEnvio();
  const { id } = data;
  const ocupado = estado.tipo === 'guardando' || estadoBorrar.tipo === 'guardando';
  const set = (d: Serie) => {
    setData(d);
    limpiar();
  };
  const c = campos(data, set, errores);

  const guardar = async () => {
    const input = { titulo: data.titulo, descripcion: data.descripcion };
    if (id !== undefined) {
      await enviar(serieInputSchema, input, (d) => actions.updateSerie({ ...d, id }));
      return;
    }
    const r = await enviar(serieInputSchema, input, (d) => actions.createSerie(d));
    if (!r) return;
    setData({ ...data, id: r.res.serie.id });
    history.replaceState(null, '', `/admin/series/${r.res.serie.id}`);
  };

  const borrar = async () => {
    if (!confirm(`¿Borrar la serie «${data.titulo}»? Sus actividades no se borran: pasarán a ser actividades sueltas.`)) return;
    setEstadoBorrar({ tipo: 'guardando' });
    const { error } = await actions.deleteSerie({ id: id! }).catch(() => ({ error: true }));
    if (error) return setEstadoBorrar({ tipo: 'error', mensaje: 'No se ha podido borrar. Inténtalo de nuevo.' });
    location.href = '/admin/series';
  };

  return (
    <>
      <Formulario onGuardar={guardar} estado={estado} errores={errores} bloqueado={estadoBorrar.tipo === 'guardando'}>
        <fieldset class="envio" disabled={ocupado}>
          {c('titulo', 'Nombre', { maxLength: 200 })}
          {c('descripcion', 'Descripción (opcional)', { area: true })}
        </fieldset>
      </Formulario>
      {id !== undefined && (
        <>
          <button type="button" class="b" disabled={ocupado} onClick={borrar}>
            Borrar serie
          </button>
          <SaveStatus estado={estadoBorrar} />
        </>
      )}
    </>
  );
}
