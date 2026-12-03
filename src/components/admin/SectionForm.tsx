import { actions } from 'astro:actions';
import { useState } from 'preact/hooks';
import { sectionSchemas, type SectionData, type SectionKey } from '../../lib/schemas';
import { Enlaces, Formulario, URL_PROPS, campos, useEnvio, type Errores } from './form';
import FotoMiembro from './FotoMiembro';
import ListEditor from './ListEditor';

const vacio: Record<SectionKey, unknown> = {
  avisos: [],
  'nuevos-alumnos': { titulo: '', enlaces: [] },
  documentos: { grupos: [] },
  equipo: [],
  'sobre-nosotros': { texto: '' },
  contacto: {},
  pie: {},
};

function Campos({ k, data, set, errores, onSubiendo }: { k: SectionKey; data: any; set: (d: any) => void; errores: Errores; onSubiendo: (v: boolean) => void }) {
  const c = campos(data, set, errores);
  switch (k) {
    case 'avisos':
      return (
        <ListEditor
          nombre="Aviso"
          items={data}
          onChange={set}
          empty={() => ({ texto: '', url: '', visibleHasta: '' })}
          render={(item, onChange, i) => {
            const c = campos(item, onChange, errores, `${i}.`);
            return (
              <>
                {c('texto', 'Texto', { area: true })}
                {c('url', 'Enlace (opcional)', URL_PROPS)}
                {c('visibleHasta', 'Visible hasta', { type: 'date', ayuda: 'Incluido ese día.' })}
              </>
            );
          }}
        />
      );
    case 'nuevos-alumnos':
      return (
        <>
          {c('titulo', 'Título')}
          <h2>Enlaces</h2>
          <ListEditor
            nombre="Enlace"
            items={data.enlaces}
            onChange={(enlaces) => set({ ...data, enlaces })}
            empty={() => ({ texto: '', descripcion: '', url: '' })}
            render={(item, onChange, i) => {
              const c = campos(item, onChange, errores, `enlaces.${i}.`);
              return (
                <>
                  {c('texto', 'Texto')}
                  {c('descripcion', 'Descripción (opcional)', { area: true })}
                  {c('url', 'Enlace', URL_PROPS)}
                </>
              );
            }}
          />
        </>
      );
    case 'documentos':
      return (
        <ListEditor
          nombre="Grupo"
          items={data.grupos}
          onChange={(grupos) => set({ ...data, grupos })}
          empty={() => ({ titulo: '', documentos: [] as Record<string, string>[] })}
          confirmarQuitar={(g) => g.documentos.length === 0 || window.confirm(`¿Quitar el grupo «${g.titulo || 'sin nombre'}» y ${g.documentos.length === 1 ? 'su documento' : `sus ${g.documentos.length} documentos`}?`)}
          render={(item, onChange, i) => (
            <>
              {campos(item, onChange, errores, `grupos.${i}.`)('titulo', 'Nombre del grupo', { ayuda: 'Los grupos sin documentos no se muestran en la web.' })}
              <Enlaces nombre="Documento" clave="titulo" items={item.documentos} set={(documentos) => onChange({ ...item, documentos })} errores={errores} prefijo={`grupos.${i}.documentos.`} />
            </>
          )}
        />
      );
    case 'equipo':
      return (
        <ListEditor
          nombre="Persona"
          items={data}
          onChange={set}
          empty={(): SectionData<'equipo'>[number] => ({ nombre: '', cargo: '' })}
          render={(item, onChange, i) => {
            const c = campos(item, onChange, errores, `${i}.`);
            return (
              <>
                {c('nombre', 'Nombre')}
                {c('cargo', 'Cargo')}
                <FotoMiembro url={item.fotoUrl} nombre={item.nombre} onChange={(fotoUrl) => onChange({ ...item, fotoUrl })} onSubiendo={onSubiendo} />
              </>
            );
          }}
        />
      );
    case 'sobre-nosotros':
      return c('texto', 'Texto', { area: true, rows: 14, ayuda: 'Deja una línea en blanco entre párrafos.' });
    case 'contacto':
      return (
        <div class="campos-2">
          {c('email', 'Email', { type: 'email', autoComplete: 'off' })}
          {c('instagramUrl', 'Instagram', URL_PROPS)}
          {c('aula', 'Aula')}
          {c('horarioAtencion', 'Horario de atención', { area: true, rows: 3 })}
          <div class="ancho">{c('direccion', 'Dirección', { area: true, rows: 3 })}</div>
          {c('formContactoUrl', 'Formulario de contacto', URL_PROPS)}
          {c('formUneteUrl', 'Formulario de ¡Únete!', URL_PROPS)}
        </div>
      );
    case 'pie':
      return (
        <>
          {c('nombreLegal', 'Nombre legal')}
          {c('nci', 'NCI')}
          {c('cif', 'CIF')}
        </>
      );
  }
}

export default function SectionForm({ sectionKey, inicial }: { sectionKey: SectionKey; inicial: unknown }) {
  const [data, setData] = useState<any>(inicial ?? vacio[sectionKey]);
  const [subidas, setSubidas] = useState(0);
  const { errores, estado, limpiar, enviar } = useEnvio();
  const set = (d: unknown) => {
    setData(d);
    limpiar();
  };
  const guardar = async () => {
    const r = await enviar(sectionSchemas[sectionKey], data, (d) => actions.saveSection({ key: sectionKey, data: d }));
    if (r) setData((cur: unknown) => (cur === data ? r.data : cur));
  };
  return (
    <Formulario onGuardar={guardar} estado={estado} errores={errores} bloqueado={subidas > 0}>
      <fieldset class="envio" disabled={estado.tipo === 'guardando'}>
        <Campos k={sectionKey} data={data} set={set} errores={errores} onSubiendo={(v) => setSubidas((n) => n + (v ? 1 : -1))} />
      </fieldset>
    </Formulario>
  );
}
