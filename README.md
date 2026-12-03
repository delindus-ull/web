# Web de DELINDUS

Web de la Delegación de Estudiantes de Ingeniería Industrial de la ULL: https://delindus.vercel.app

## Para quien edita la web

### Cómo entrar

1. Ve a https://delindus.vercel.app/admin.
2. Pulsa "Entrar con Google" y usa la cuenta delindus@ull.edu.es. Cualquier otra cuenta, aunque sea de la ULL, es rechazada.
3. La sesión dura 30 días. Para salir, pulsa "Cerrar sesión" arriba.

### Qué es cada sección del panel

- **Avisos**: mensajes destacados en la portada. Cada uno tiene una fecha "visible hasta" y desaparece al acabar ese día.
- **Grados**: las titulaciones, con sus enlaces. El orden es GIEIA primero y GIM después; se cambia en Grados con los botones Subir y Bajar.
- **Nuevos alumnos**, **Documentos**, **Equipo**, **Sobre nosotros**, **Contacto** y **Pie**: los textos y enlaces de cada página. Los textos son texto plano y una línea en blanco separa párrafos. Los enlaces van en su propio campo y deben empezar por `http://` o `https://` (si falta, se añade `https://`).
- **Actividades**: eventos con fecha, resumen y fotos. Se crean, se guardan y luego se publican; una actividad sin publicar no se ve en la web. Hay que guardarla antes de poder subir fotos.
- **Series**: agrupan actividades que se repiten, como las Jornadas. En la web salen con una pestaña por año.

### Cuándo se ven los cambios

Los cambios aparecen en la web en menos de 1 minuto.

### Fotos

- Se suben desde el formulario de la actividad. Se convierten solas a WebP, o a JPEG si el navegador del móvil no sabe generar WebP (iPhone). Cada fichero de origen puede pesar hasta 15 MB.
- Si una foto falla (por ejemplo un formato que el navegador no abre), solo falla esa y el resto sigue.
- Si se borra la foto de portada, la actividad usa la primera foto o una imagen genérica.
- **Espacio**: el panel avisa al llegar al 80 % del espacio y bloquea las subidas al 100 %. Si se llena, borra fotos de actividades antiguas y vuelve a intentarlo. El límite se cambia con `BLOB_QUOTA_BYTES`.
- **Consentimiento**: pide permiso a las personas que salen en cada foto antes de publicarla. Si alguien pide retirar una foto, escribe a delindus@ull.edu.es y bórrala del panel.

### Cómo crear las Jornadas del año siguiente

La serie ya existe (Series), no hay que crear otra.

1. Entra en Actividades y pulsa "Nueva actividad".
2. Pon el título y una fecha del año nuevo (por ejemplo, de 2027).
3. En el campo Serie, elige la serie de las Jornadas.
4. Guarda, sube las fotos si las hay y pulsa Publicar.

En la web, la serie mostrará una pestaña nueva con ese año. El año sale de la fecha de la actividad, así que no hay nada más que configurar.

## Parte técnica

### Stack

Astro (`output: 'server'`) en Vercel, con islas de Preact para el panel. Base de datos Postgres con Drizzle: Neon en producción y PGlite en local. Fotos en Vercel Blob. Login con Google (arctic) y cookie de sesión firmada con jose, sin usuarios en la base de datos. Pruebas con Vitest. Gestor de paquetes: pnpm.

### Variables de entorno

Están en `.env.example`. Copia el fichero a `.env` y rellénalo; `.env` no se sube al repositorio. En Vercel se añaden en Settings, Environment Variables.

| Variable | Uso |
| --- | --- |
| `ADMIN_EMAIL` | Única cuenta con acceso (`delindus@ull.edu.es`), con email verificado. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth de Google. URI de redirección: `<PUBLIC_SITE_URL>/api/auth/callback`. |
| `SESSION_SECRET` | Firma de la cookie. `openssl rand -base64 32`. |
| `DATABASE_URL` | Cadena de Neon en producción; `pglite:.data/dev` en local. |
| `BLOB_READ_WRITE_TOKEN` | Token del Blob store. |
| `PUBLIC_SITE_URL` | `https://delindus.vercel.app`. |
| `BLOB_QUOTA_BYTES` | Opcional. Límite de fotos, 1 000 000 000 por defecto. Aviso al 80 %, bloqueo al 100 %. |
| `DEV_ADMIN_BYPASS` | Solo en desarrollo. |

### Desarrollo local

```
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- Con `DATABASE_URL=pglite:.data/dev` la base de datos es un directorio local, sin instalar nada.
- `pnpm db:migrate` y `pnpm db:seed` sobre PGlite imprimen "Migraciones aplicadas" y "Seed aplicado", pero el proceso no termina solo: corta con Ctrl+C cuando salga el mensaje.
- `DEV_ADMIN_BYPASS=1` (junto con `ADMIN_EMAIL`) hace de login: `/admin` entra directamente como la cuenta de la delegación. Solo funciona con `pnpm dev`; en `build` y en producción se ignora y se exige Google.
- El seed no sobrescribe contenido existente. Para recargarlo en local, mueve o borra `.data/dev` y vuelve a ejecutar `pnpm db:migrate` y `pnpm db:seed`.
- Comprobaciones: `pnpm test` y `pnpm check`.

### Migraciones

Las migraciones están en `drizzle/`. `pnpm db:migrate` las aplica a la base que indique `DATABASE_URL`, y `pnpm db:seed` carga el contenido inicial solo donde falte.

### Despliegue

1. Importa el repositorio en Vercel con el nombre de proyecto `delindus`.
2. En Storage, crea la base de datos Neon y un Blob store y enlázalos al proyecto.
3. Añade el resto de variables de entorno.
4. Para migrar y cargar datos en producción: `pnpm dlx vercel env pull .env.production.local`, y con esas variables `pnpm db:migrate && pnpm db:seed`.

### Caché

Las páginas públicas se sirven con `Cache-Control: public, s-maxage=60, stale-while-revalidate=600`, de ahí el minuto de retraso. El panel, la API y las actions van con `no-store`.
