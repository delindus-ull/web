# DELINDUS · Sistema de diseño

Dirección **A, "Estratos"**, con la paleta de la delegación y de la ULL (azul Petróleo). La página se lee como un corte geológico: bandas de color a todo el ancho, una encima de otra, y cada banda muerde la siguiente con un corte en diagonal arriba a la izquierda. Tipografía grande y pesada, sin sombras, sin radios, sin degradados.

Referencia visual: `.superpowers/sdd/plan/mockups/direccion-a-azules.html` con `data-azul="1"`.

## Ficheros

- `src/styles/tokens.css`: `@font-face` y variables en `:root`. Es la única fuente de los valores.
- `src/styles/global.css`: reset, foco, superficies (`.on-*`), estratos, `.wrap`, `.big`, `.btn`, `.skip` y `prefers-reduced-motion`.
- `src/layouts/BaseLayout.astro`: props `{ title: string; description?: string }`. Pinta el enlace de salto, `SiteHeader`, `<main id="main">` y `SiteFooter`.
- `src/components/SiteHeader.astro`: cabecera azul y navegación. En móvil el menú es un `<details>` nativo y desde 1100 px la lista se ve en línea.
- `src/components/SiteFooter.astro`: banda morada de la ULL, datos legales de la sección `pie` y el DELINDUS gigante decorativo (`aria-hidden`).
- `tests/design/contrast.test.ts`: comprueba los tokens y las parejas de contraste de esta tabla.

## Color

| Token | Valor | Uso |
|---|---|---|
| `--azul` | `#2a7484` | Cabecera, portada y banda "Únete". Superficie para texto blanco. |
| `--azul-claro` | `#e5f0f2` | Filas alternas sobre fondo claro. Superficie para texto negro. |
| `--azul-texto` | `#2a7484` | Texto secundario azul sobre blanco o azul-claro. |
| `--azul-luz` | `#6fb3c2` | Acento azul sobre negro: siglas, flechas, DELINDUS gigante y foco. |
| `--oro` | `#c3932d` | Banda de estrato y hover de los botones. Superficie para texto negro. |
| `--morado` | `#5c068c` | Banda de la ULL y enlaces sobre fondo claro. |
| `--negro` | `#000000` | Fondo base y bandas oscuras. |
| `--blanco` | `#ffffff` | Bandas claras y botones. |
| `--niebla` | `#b3c8cc` | Texto secundario sobre negro o roca. |
| `--roca` | `#1a2427` | Marcador de foto vacía. |

### Reglas de contraste (WCAG 2.2 AA)

- Texto blanco sobre azul (5.34), morado (11.29) y negro (21).
- Texto negro sobre oro (7.53), blanco (21) y azul-claro (18.08).
- Sobre negro, el acento azul es azul-luz (8.90). Nunca azul sobre negro ni blanco sobre oro (2.79).
- Enlaces sobre fondo claro en morado: sobre blanco 11.29, sobre azul-claro 9.72.
- Azul-texto sobre blanco 5.34 y sobre azul-claro 4.60.
- Niebla sobre negro 12.05 y sobre roca 9.09.

### Foco

Contorno de 3 px (`--foco`) con 3 px de separación, siempre visible con `:focus-visible`:

- Sobre negro: azul-luz (8.90).
- Sobre azul y morado (`.on-azul`, `.on-morado`): blanco (5.34 y 11.29).
- Sobre oro y claro (`.on-oro`, `.on-light`): morado (4.05 y 11.29).

## Tipografía

Geologica, variable (pesos 100 a 900), subconjunto latino en woff2 y autoalojada en `public/fonts/` con su licencia OFL (`OFL.txt`). Solo se usan 400 (texto), 600 (navegación y etiquetas), 800 (marca, enlaces fuertes y botones) y 900 (titulares).

- Texto base de 18 px con interlineado 1.5. El texto pequeño nunca baja de 16 px.
- Titulares en 900, interlineado de 0.86 a 0.9 y tracking `-0.045em`: `--titulo-gigante` (portada) y `--titulo-grande` (`.big`).

## Espacio y forma

- Margen lateral `--m`: 16 px en móvil y 32 px desde 768 px. Contenido centrado en `.wrap` (máx. 1440 px).
- Estratos (`.stratum`): 72/80 px de padding vertical en móvil y 120/128 px desde 768 px.
- Radios a 0 (`--radio`). Objetivos táctiles de al menos 44 px (`--tactil`).

## Estratos

Cada banda es una `<section class="stratum on-…">` con `style="--prev: var(--color-de-la-banda-anterior)"`. El `::before` pinta el corte en diagonal (`--corte-alto` × `--corte-ancho`) con el color de la banda anterior. Para un corte sin padding (como el pie) se usa `.corte`.

La banda de la ULL del pie corta sobre `--pie-prev` (negro por defecto). La página que termine en otra banda lo indica, por ejemplo con `<style is:global>:root { --pie-prev: var(--blanco); }</style>`.

## Componentes

- **Cabecera**: azul, marca con el logo, la nav (Inicio, GIEIA, GIM, Actividades, Documentos, Nosotros, Contacto, ¡Únete!) y `aria-current="page"` en la ruta actual. "¡Únete!" es un botón blanco que pasa a oro con hover. El menú móvil usa `<details>`: un botón blanco "Menú" que pasa a oro cuando está abierto y abre un panel negro a todo el ancho.
- **Botón** (`.btn`): blanco con texto negro y hover oro, 800, mínimo 64 px de alto. Va sobre superficies oscuras.
- **Pie**: banda morada con el logo de la ULL, cierre negro con la marca, nombre legal, NCI y CIF y los enlaces legales, y DELINDUS gigante en azul-luz recortado por el borde inferior.

## Movimiento

Solo transiciones cortas de color (0.2 s) y desplazamientos con `--ease`. Con `prefers-reduced-motion: reduce`, las animaciones y transiciones se anulan.

## Prohibido

Google Fonts u otras fuentes en ejecución, cookies o rastreadores de terceros, sombras, radios, degradados, texto blanco sobre oro, azul sobre negro y texto por debajo de 16 px.
