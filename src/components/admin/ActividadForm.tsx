import { actions } from 'astro:actions';
import { useId, useState } from 'preact/hooks';
import { actividadInputSchema } from '../../lib/schemas';
import FotoList, { type Foto } from './FotoList';
import { Formulario, campos, useEnvio } from './form';
import PhotoUploader, { type Cuota } from './PhotoUploader';
import SaveStatus, { type Estado } from './SaveStatus';

type Serie = { id: number; titulo: string };
type Actividad = { id?: number; slug?: string; titulo: string; fecha: string; resumen: string; serieId: number | null; publicada: boolean; portadaFotoId: number | null; fotos: Foto[] };
type Props = { actividad?: Actividad; series: Serie[]; cuota: Cuota; hoy: string };

const NUEVA = 'nueva';
const FALLO: Estado = { tipo: 'error', mensaje: 'No se ha podido guardar. Inténtalo de nuevo.' };

function SerieSelect({ series, setSeries, value, onValue, disabled }: { series: Serie[]; setSeries: (s: Serie[]) => void; value: number | null; onValue: (v: number | null) => void; disabled: boolean }) {
  const id = useId();
  const [nueva, setNueva] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [error, setError] = useState('');
  const [creando, setCreando] = useState(false);

  const crear = async () => {
    if (!titulo.trim()) return setError('Escribe el nombre de la serie.');
    setCreando(true);
    const { data, error } = await actions.createSerie({ titulo }).catch(() => ({ data: undefined, error: true }));
    setCreando(false);
    if (!data) return setError(error && typeof error === 'object' && 'code' in error && error.code === 'UNAUTHORIZED' ? 'La sesión ha caducado. Vuelve a entrar.' : 'No se ha podido crear la serie.');
    setSeries([...series, data.serie]);
    onValue(data.serie.id);
    setNueva(false);
    setTitulo('');
    document.getElementById(id)?.focus();
  };

  return (
    <>
      <div class="campo">
        <label for={id}>Serie</label>
        <p class="ayuda" id={`${id}-a`}>
          Para actividades que se repiten cada año, como unas jornadas.
        </p>
        <select
          id={id}
          aria-describedby={`${id}-a`}
          disabled={disabled}
          value={nueva ? NUEVA : (value ?? '')}
          onChange={(e) => {
            const v = e.currentTarget.value;
            setNueva(v === NUEVA);
            setError('');
            if (v !== NUEVA) onValue(v ? Number(v) : null);
          }}
        >
          <option value="">Sin serie</option>
          {series.map((s) => (
            <option key={s.id} value={s.id}>
              {s.titulo}
            </option>
          ))}
          <option value={NUEVA}>Nueva serie…</option>
        </select>
      </div>
      {nueva && (
        <div class="nueva-serie">
          <div class="campo">
            <label for={`${id}-n`}>Nombre de la nueva serie</label>
            <input
              id={`${id}-n`}
              type="text"
              value={titulo}
              disabled={creando}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? `${id}-e` : undefined}
              onInput={(e) => setTitulo(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  crear();
                }
              }}
            />
            {error && (
              <p class="error" id={`${id}-e`}>
                {error}
              </p>
            )}
          </div>
          <button type="button" class="b" disabled={creando} onClick={crear}>
            {creando ? 'Creando…' : 'Crear serie'}
          </button>
        </div>
      )}
    </>
  );
}

export default function ActividadForm({ actividad, series: seriesIniciales, cuota: cuotaInicial, hoy }: Props) {
  const [data, setData] = useState<Actividad>(actividad ?? { titulo: '', fecha: hoy, resumen: '', serieId: null, publicada: false, portadaFotoId: null, fotos: [] });
  const [actId, setActId] = useState(actividad?.id);
  const [series, setSeries] = useState(seriesIniciales);
  const [fotos, setFotos] = useState(actividad?.fotos ?? []);
  const [portadaId, setPortadaId] = useState(actividad?.portadaFotoId ?? null);
  const [cuota, setCuota] = useState(cuotaInicial);
  const [publicada, setPublicada] = useState(actividad?.publicada ?? false);
  const [estadoPub, setEstadoPub] = useState<Estado>({ tipo: 'inicial' });
  const { errores, estado, limpiar, enviar } = useEnvio();
  const guardando = estado.tipo === 'guardando';
  const set = (d: Actividad) => {
    setData(d);
    limpiar();
  };
  const c = campos(data, set, errores);

  const guardar = async () => {
    const input = { titulo: data.titulo, fecha: data.fecha, resumen: data.resumen, serieId: data.serieId };
    if (actId !== undefined) {
      const r = await enviar(actividadInputSchema, input, (d) => actions.updateActividad({ ...d, id: actId }));
      if (r) setData({ ...data, ...r.data });
      return;
    }
    const r = await enviar(actividadInputSchema, input, (d) => actions.createActividad(d));
    if (!r) return;
    setData({ ...data, ...r.data, slug: r.res.slug });
    setActId(r.res.id);
    history.replaceState(null, '', `/admin/actividades/${r.res.id}`);
  };

  const publicar = async () => {
    setEstadoPub({ tipo: 'guardando' });
    const { error } = await actions.setPublicada({ id: actId!, publicada: !publicada }).catch(() => ({ error: true }));
    if (error) return setEstadoPub(FALLO);
    setPublicada(!publicada);
    setEstadoPub({ tipo: 'ok' });
  };

  const borrar = async () => {
    if (!confirm(`¿Borrar «${data.titulo}» y todas sus fotos? No se puede deshacer.`)) return;
    setEstadoPub({ tipo: 'guardando' });
    const { error } = await actions.deleteActividad({ id: actId! }).catch(() => ({ error: true }));
    if (error) return setEstadoPub(FALLO);
    location.href = '/admin/actividades';
  };

  const refrescarCuota = async () => {
    const { data } = await actions.getQuota({}).catch(() => ({ data: undefined }));
    if (data) setCuota(data);
  };

  return (
    <>
      <Formulario onGuardar={guardar} estado={estado} errores={errores}>
        <fieldset class="envio" disabled={guardando}>
          {c('titulo', 'Título', { maxLength: 200 })}
          {c('fecha', 'Fecha', { type: 'date' })}
          <SerieSelect series={series} setSeries={setSeries} value={data.serieId} onValue={(serieId) => set({ ...data, serieId })} disabled={guardando} />
          {c('resumen', 'Resumen', { area: true, ayuda: 'Deja una línea en blanco entre párrafos.' })}
        </fieldset>
      </Formulario>
      {actId === undefined ? (
        <p class="nota">Guarda la actividad para poder subir fotos y publicarla.</p>
      ) : (
        <>
          <h2>Publicación</h2>
          <p>
            {publicada ? (
              <>
                <b>Publicada.</b> Se ve en la web.
              </>
            ) : (
              <>
                <b>Borrador.</b> No se ve en la web hasta que la publiques.
              </>
            )}
          </p>
          <div class="acciones-item">
            <button type="button" class="b b-primario" disabled={estadoPub.tipo === 'guardando'} onClick={publicar}>
              {publicada ? 'Pasar a borrador' : 'Publicar'}
            </button>
            {publicada && data.slug && (
              <a class="b" href={`/actividades/${data.slug}`}>
                Ver en la web
              </a>
            )}
            <button type="button" class="b" disabled={estadoPub.tipo === 'guardando'} onClick={borrar}>
              Borrar actividad
            </button>
          </div>
          <SaveStatus estado={estadoPub} />
          <h2>Fotos</h2>
          <PhotoUploader
            actividadId={actId}
            cuota={cuota}
            onCuota={setCuota}
            onFoto={(f) => {
              setFotos((prev) => [...prev, f]);
              setPortadaId((p) => p ?? f.id);
            }}
          />
          <FotoList actividadId={actId} titulo={data.titulo} fotos={fotos} setFotos={setFotos} portadaId={portadaId} setPortadaId={setPortadaId} onBorrada={refrescarCuota} />
        </>
      )}
    </>
  );
}
