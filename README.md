# Web de DELINDUS

Web de la Delegación de Estudiantes de Ingenierías Industriales de la Universidad de La Laguna: https://delindus.vercel.app

## Para quien edita la web

### Cómo entrar

1. Ve a https://delindus.vercel.app/admin.
2. Pulsa "Entrar con Google" y elige la cuenta delindus@ull.edu.es. Google pregunta siempre qué cuenta usar, así que no importa si tienes abierta otra. Cualquier otra cuenta, aunque sea de la ULL, es rechazada.
3. La sesión dura 30 días. Para salir, pulsa "Cerrar sesión" arriba.

### Qué es cada sección del panel

- **Avisos**: mensajes destacados en la portada. Cada uno tiene una fecha "visible hasta" y desaparece al acabar ese día.
- **Grados**: las titulaciones, con sus enlaces. El orden es GIEIA primero y GIM después; se cambia en Grados con los botones Subir y Bajar.
- **Nuevos alumnos**, **Documentos**, **Equipo**, **Sobre nosotros**, **Contacto** y **Pie**: los textos y enlaces de cada página. Los textos son texto plano y una línea en blanco separa párrafos. Los enlaces van en su propio campo y deben empezar por `http://` o `https://` (si falta, se añade `https://`).
- **Actividades**: eventos con fecha, resumen y fotos. Se crean, se guardan y luego se publican; una actividad sin publicar no se ve en la web. Hay que guardarla antes de poder subir fotos.
- **Series**: agrupan actividades que se repiten, como las Jornadas. En la web salen con una pestaña por año.

### Cuándo se ven los cambios

Los cambios aparecen en la web en menos de un minuto. Si no lo ves, recarga la página.

### Fotos

- Se suben desde el formulario de la actividad. Se convierten solas a WebP, o a JPEG si el navegador del móvil no sabe generar WebP (iPhone). Cada fichero de origen puede pesar hasta 15 MB.
- Si una foto falla (por ejemplo un formato que el navegador no abre), solo falla esa y el resto sigue.
- **Recorte**: en el listado de actividades las fotos salen recortadas. En cada foto, la barra "Recorte en el listado" elige qué parte se ve; se guarda sola. Dentro de la actividad se ven enteras.
- Si se borra la foto de portada, la actividad usa la primera foto o una imagen genérica.
- **Espacio**: el panel avisa al llegar al 80 % del espacio y bloquea las subidas al 100 %. Si se llena, borra fotos de actividades antiguas y vuelve a intentarlo. El límite se cambia con `BLOB_QUOTA_BYTES`.
- **Consentimiento**: pide permiso a las personas que salen en cada foto antes de publicarla (lo mejor es pedirlo al inscribirse en el evento).
- **Si alguien pide retirar una foto** (lo hará escribiendo a delindus@ull.edu.es, como dice la política de privacidad): entra en Actividades, abre la actividad, borra esa foto y contesta al correo para confirmar que ya no está. Hazlo cuanto antes.

### Cómo crear las Jornadas (y las del año siguiente)

La web empieza sin series: la de las Jornadas hay que crearla una vez.

**La primera vez**

1. Entra en Actividades y pulsa "Nueva actividad".
2. Pon el título y la fecha.
3. En el campo Serie, elige "Nueva serie…", escribe el nombre (por ejemplo, "Jornadas de Ingeniería Industrial") y pulsa "Crear serie". También se puede crear antes desde Series, con el botón "Nueva serie".
4. Guarda, sube las fotos si las hay y pulsa Publicar.

**Los años siguientes**

La serie ya existe: no crees otra.

1. Entra en Actividades y pulsa "Nueva actividad".
2. Pon el título y una fecha del año nuevo (por ejemplo, de 2027).
3. En el campo Serie, elige la serie de las Jornadas.
4. Guarda, sube las fotos si las hay y pulsa Publicar.

En la web, la serie mostrará una pestaña nueva con ese año. El año sale de la fecha de la actividad, así que no hay nada más que configurar.

### Si algo falla

**No puedo entrar**

- Sale "Solo la cuenta de la delegación puede acceder": has elegido otra cuenta. Vuelve a pulsar "Entrar con Google" y elige delindus@ull.edu.es.
- La sesión dura 30 días. Si caduca, vuelve a entrar desde https://delindus.vercel.app/admin.
- Sale "Configuración de acceso incompleta" o Google da un error antes de pedir la cuenta: falta algún dato de configuración en Vercel. Avisa a quien mantenga el código (ver la parte técnica).

**Sale "No se ha podido guardar"**

- Si hay campos marcados en rojo, corrígelos (por ejemplo, un enlace que no empieza por `http://` o `https://`) y vuelve a guardar.
- Si no, comprueba la conexión y pulsa Guardar otra vez. No recargues la página antes de guardar, o perderás lo escrito.
- Si sale "La sesión ha caducado. Vuelve a entrar.", abre https://delindus.vercel.app/admin en otra pestaña, entra, y vuelve a la pestaña anterior a guardar.
- Si sigue fallando, copia lo que habías escrito en otro sitio antes de recargar y avisa a quien mantenga el código.

**La web no carga**

- Prueba desde otro dispositivo o red para descartar tu conexión.
- Mira si Vercel o Neon tienen problemas: https://www.vercel-status.com y https://neonstatus.com.
- Si falla justo después de un cambio en el código, en Vercel (proyecto `delindus`, Deployments) se puede volver al despliegue anterior con "Instant Rollback". Si no, avisa a quien mantenga el código.

**El espacio de fotos está lleno**

- El panel avisa al 80 % y al 100 % muestra "Se ha llenado el espacio de fotos. Borra fotos antiguas para subir nuevas."
- Borra fotos de actividades antiguas (o actividades enteras que ya no hagan falta) y vuelve a subir.
- Subir el límite (`BLOB_QUOTA_BYTES`) solo tiene sentido si el plan de Vercel Blob da más espacio; si no, Vercel bloqueará las subidas igualmente.

### Pendiente antes del lanzamiento

- **Privacidad de las fotos**: el apartado sobre fotos está en `src/content/legal/privacidad-fotos-BORRADOR.md`. El presidente de la delegación tiene que aprobarlo; después hay que fusionarlo en `src/content/legal/privacidad.md` y borrar el borrador.
- **Horario de atención**: ahora dice "Consultar en el aula". Ponlo desde el panel, en Contacto, campo "Horario de atención".
- **Horarios y exámenes**: los enlaces "Horarios" y "Calendario de exámenes" de cada grado apuntan todavía a Drive. Sustitúyelos desde el panel (Grados) por los de la web de la ULL.
- **Google Site antiguo**: no se borra. Pon en él un aviso de "Nos hemos mudado" con el enlace a https://delindus.vercel.app.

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
- `pnpm dev` carga `.env` (con `node --env-file-if-exists`); las variables ya definidas en el entorno tienen prioridad. Los argumentos se pasan tal cual: `pnpm dev --port 4399`.
- `DEV_ADMIN_BYPASS=1` (junto con `ADMIN_EMAIL`) hace de login: `/admin` entra directamente como la cuenta de la delegación. Solo funciona con `pnpm dev`; en `build` y en producción se ignora y se exige Google.
- El seed no sobrescribe contenido existente. Para recargarlo en local, mueve o borra `.data/dev` y vuelve a ejecutar `pnpm db:migrate` y `pnpm db:seed`.
- Comprobaciones: `pnpm test` y `pnpm check`.

### Migraciones

Las migraciones están en `drizzle/`. `pnpm db:migrate` las aplica a la base que indique `DATABASE_URL`, y `pnpm db:seed` carga el contenido inicial solo donde falte.

En producción se aplican solas: Vercel ejecuta `vercel-build`, que al desplegar `main` lanza `pnpm db:migrate` después de compilar y antes de publicar. Si la migración falla, el despliegue se cancela y sigue la versión anterior.

- Mientras se publica, la versión anterior sigue funcionando con la base ya migrada. Una migración que borre o renombre columnas necesita dos despliegues: primero el código que deja de usarlas y después la migración.
- Las vistas previas no migran su copia de la base: si una PR añade columnas, las páginas que las usan fallan en su vista previa hasta fusionarla.

**No vuelvas a ejecutar `pnpm db:seed` en producción** después de la primera carga. El seed busca los grados por su dirección (`gim`, `gieia`): si se ha borrado un grado o se le ha cambiado la dirección, lo vuelve a crear con el contenido inicial. `pnpm db:migrate` sí se puede repetir.

### Despliegue

1. Importa el repositorio en Vercel con el nombre de proyecto `delindus`.
2. En Storage, crea la base de datos Neon y un Blob store y enlázalos al proyecto.
3. Añade el resto de variables de entorno.
4. Despliega: las tablas se crean solas. Para cargar el contenido inicial, solo la primera vez, copia la dirección de conexión desde Neon (Storage → Open in Neon) y pégala cuando la pida este comando de zsh. `DATABASE_URL` es secreta en Vercel y no se puede descargar con `vercel env pull`.

   ```zsh
   read -s "DATABASE_URL?Dirección: " && export DATABASE_URL && pnpm db:seed; unset DATABASE_URL
   ```

### Vistas previas

- **Base de datos**: Neon crea una copia de la de producción para cada rama de Git (`preview/<rama>`). Lo que se cambie en ella no llega a la web real.
- **Fotos**: usan el mismo almacén que producción. Borrar una foto desde una vista previa la borra también de la web real.
- **Límite**: el plan gratuito de Neon admite 10 ramas, contando la principal. Al llegar, los despliegues fallan antes de compilar con "Resource provisioning failed".
- **Limpieza**: Neon borra la copia cuando Vercel borra los despliegues de esa rama, no al cerrar la PR. Por eso, en Vercel (Settings, Build and Deployment, Deployment Retention Policy), los plazos de Pre-Production, Errored y Canceled deben estar en 1 día. El de Production no, porque sirve para volver a una versión anterior.
- **Si aun así se llena**: en Vercel, Storage, Open in Neon, Branches, borra las ramas `preview/` de PR cerradas. Nunca la marcada como Default: es la base de la web real.

### Caché

Las páginas públicas se sirven con `Cache-Control: public, s-maxage=60, stale-while-revalidate=600`, de ahí el minuto de retraso. Con `stale-while-revalidate` la primera visita tras ese minuto puede recibir aún la versión anterior mientras se regenera; la siguiente ya ve la nueva. El panel, la API y las actions van con `no-store`.
