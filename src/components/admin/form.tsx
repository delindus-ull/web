import type { ActionError } from 'astro:actions';
import { isInputError } from 'astro:actions';
import type { ComponentChildren, TargetedEvent } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { z } from 'zod';
import ListEditor from './ListEditor';
import SaveStatus, { type Estado } from './SaveStatus';

export type Errores = Record<string, string>;
type Issue = { code?: string; path: PropertyKey[]; message: string; maximum?: unknown; format?: string };

function mensaje(i: Issue): string {
  switch (i.code) {
    case 'custom':
      return i.message;
    case 'invalid_type':
    case 'too_small':
      return 'Este campo es obligatorio.';
    case 'too_big':
      return `Máximo ${i.maximum} caracteres.`;
    case 'invalid_format':
      return i.format === 'email' ? 'Email no válido.' : 'Formato no válido.';
    default:
      return 'Valor no válido.';
  }
}

function erroresDe(issues: Issue[]): Errores {
  const e: Errores = {};
  for (const i of issues) e[i.path.join('.')] ??= mensaje(i);
  return e;
}

function sinVacios(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sinVacios);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v)
        .filter(([, x]) => !(typeof x === 'string' && x.trim() === ''))
        .map(([k, x]) => [k, sinVacios(x)]),
    );
  }
  return v;
}

const REVISA: Estado = { tipo: 'error', mensaje: 'Revisa los campos marcados.' };

export function useEnvio() {
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<Estado>({ tipo: 'inicial' });

  const limpiar = () => {
    setErrores({});
    setEstado({ tipo: 'inicial' });
  };

  async function enviar<S extends z.ZodType, R>(
    schema: S,
    raw: unknown,
    call: (data: z.infer<S>) => Promise<{ data?: R; error?: ActionError }>,
  ): Promise<{ data: z.infer<S>; res: R } | null> {
    const r = schema.safeParse(sinVacios(raw));
    if (!r.success) {
      setErrores(erroresDe(r.error.issues));
      setEstado(REVISA);
      return null;
    }
    setErrores({});
    setEstado({ tipo: 'guardando' });
    const { data, error } = await call(r.data).catch(() => ({ data: undefined, error: undefined }));
    if (data === undefined) {
      if (isInputError(error)) {
        setErrores(erroresDe(error.issues as Issue[]));
        setEstado(REVISA);
      } else {
        setEstado({
          tipo: 'error',
          mensaje: error?.code === 'UNAUTHORIZED' ? 'La sesión ha caducado. Vuelve a entrar.' : 'No se ha podido guardar. Inténtalo de nuevo.',
        });
      }
      return null;
    }
    setEstado({ tipo: 'ok' });
    return { data: r.data, res: data };
  }

  return { errores, estado, limpiar, enviar };
}

type CampoProps = {
  label: string;
  value: string | undefined;
  onValue: (v: string) => void;
  error?: string;
  ayuda?: string;
  area?: boolean;
} & Record<string, any>;

export function Campo({ label, value, onValue, error, ayuda, area, ...rest }: CampoProps) {
  const id = useId();
  const describe = [ayuda && `${id}-a`, error && `${id}-e`].filter(Boolean).join(' ') || undefined;
  const comunes = {
    id,
    value: value ?? '',
    'aria-invalid': error ? ('true' as const) : undefined,
    'aria-describedby': describe,
    onInput: (e: TargetedEvent<HTMLInputElement | HTMLTextAreaElement>) => onValue(e.currentTarget.value),
  };
  return (
    <div class="campo">
      <label for={id}>{label}</label>
      {ayuda && (
        <p class="ayuda" id={`${id}-a`}>
          {ayuda}
        </p>
      )}
      {area ? <textarea rows={5} {...rest} {...comunes} /> : <input type="text" {...rest} {...comunes} />}
      {error && (
        <p class="error" id={`${id}-e`}>
          {error}
        </p>
      )}
    </div>
  );
}

export function Formulario({ onGuardar, estado, errores, bloqueado, children }: { onGuardar: () => void; estado: Estado; errores: Errores; bloqueado?: boolean; children: ComponentChildren }) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errores]);
  return (
    <form
      ref={ref}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (estado.tipo !== 'guardando' && !bloqueado) onGuardar();
      }}
    >
      {children}
      <div class="guardar">
        <button type="submit" class="b b-primario" disabled={bloqueado}>
          Guardar
        </button>
        <SaveStatus estado={estado} />
      </div>
    </form>
  );
}

type Obj = Record<string, any>;

export const URL_PROPS = { type: 'url', inputMode: 'url', autoComplete: 'off', spellcheck: false } as const;

export function campos(obj: any, set: (o: any) => void, errores: Errores, prefijo = '') {
  return (key: string, label: string, props: Obj = {}) => (
    <Campo label={label} value={obj[key]} onValue={(v) => set({ ...obj, [key]: v })} error={errores[prefijo + key]} {...props} />
  );
}

export function Enlaces({ items, set, errores, prefijo, clave, nombre = 'Enlace' }: { items: Obj[]; set: (v: Obj[]) => void; errores: Errores; prefijo: string; clave: 'texto' | 'titulo'; nombre?: string }) {
  return (
    <ListEditor
      nombre={nombre}
      items={items}
      onChange={set}
      empty={() => ({ [clave]: '', url: '' })}
      render={(item, onChange, i) => {
        const c = campos(item, onChange, errores, `${prefijo}${i}.`);
        return (
          <>
            {c(clave, clave === 'titulo' ? 'Título' : 'Texto')}
            {c('url', 'Enlace', URL_PROPS)}
          </>
        );
      }}
    />
  );
}
