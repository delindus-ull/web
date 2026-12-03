import { actions } from 'astro:actions';
import { useState } from 'preact/hooks';
import { gradoInputSchema } from '../../lib/schemas';
import { slugify } from '../../lib/slug';
import { Enlaces, Formulario, campos, useEnvio } from './form';

type Grado = { id?: number; slug: string; siglas: string; nombre: string; descripcion: string; enlaces: { texto: string; url: string }[] };

export default function GradoForm({ grado }: { grado?: Grado }) {
  const [data, setData] = useState<Grado>(grado ?? { slug: '', siglas: '', nombre: '', descripcion: '', enlaces: [] });
  const { errores, estado, limpiar, enviar } = useEnvio();
  const set = (d: any) => {
    setData(d);
    limpiar();
  };
  const c = campos(data, set, errores);
  const guardar = async () => {
    const r = await enviar(gradoInputSchema, { ...data, slug: slugify(data.slug) }, (d) => actions.saveGrado({ ...d, id: data.id }));
    if (!r) return;
    setData({ ...r.data, id: r.res.id });
    if (data.id === undefined) history.replaceState(null, '', `/admin/grados/${r.res.id}`);
  };
  return (
    <Formulario onGuardar={guardar} estado={estado} errores={errores}>
      <fieldset class="envio" disabled={estado.tipo === 'guardando'}>
        {c('siglas', 'Siglas')}
        {c('nombre', 'Nombre')}
        {c('slug', 'Dirección en la web', { ayuda: 'Por ejemplo, «gim» para delindus.vercel.app/gim.', autoComplete: 'off', spellcheck: false })}
        {c('descripcion', 'Descripción', { area: true, ayuda: 'Deja una línea en blanco entre párrafos.' })}
        <h2>Enlaces</h2>
        <Enlaces clave="texto" items={data.enlaces} set={(enlaces) => set({ ...data, enlaces })} errores={errores} prefijo="enlaces." />
      </fieldset>
    </Formulario>
  );
}
