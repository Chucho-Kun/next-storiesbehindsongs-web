# SPEC 10 — Ajuste visual del header, las fichas y las bandas, y búsqueda en letras y cuerpo

> **Estado:** Implemented
> **Depende de:** SPEC 01, SPEC 03, SPEC 04, SPEC 07
> **Fecha:** 2026-12-02
> **Objetivo:** Alinear el header, las fichas de historia y la fila de bandas con las capturas de `screenshots/UX/`, y ampliar la búsqueda a letras y cuerpo para que el nuevo placeholder sea cierto.

## Por qué existe esta spec

SPEC 01 construyó los componentes con una interpretación propia: logo de 44 px, input de búsqueda con botón rojo "Search", ficha con badge negro de texto para la banda, portada 16:9 y grid de 4 columnas. SPEC 07 aclaró el esquema de color, pero dejó intactas la estructura y la tipografía. Las tres capturas nuevas muestran el diseño real del sitio y difieren en puntos concretos:

- La etiqueta de la esquina de la portada **no es un badge de texto**: es el logo de la banda sobre un recuadro blanco con la esquina inferior izquierda redondeada.
- La portada es 4:3 y ocupa 5 columnas en escritorio, no 16:9 en 4 columnas.
- El buscador es una píldora blanca con placeholder itálico en mayúsculas y un icono de lupa, sin botón de texto.
- Los tiles de banda miden 120×100 con borde claro de 2 px, y su fondo (blanco o negro) viene de la propia imagen; Queen y The Rolling Stones ya traen fondo negro en `public/bands/`.
- La referencia usa Montserrat en títulos y una sans de sistema en el texto; hoy todo el sitio usa Geist.
- El placeholder del sitio real promete buscar en letras y en palabras relacionadas con una canción, pero `searchStories` solo compara título, banda y álbum. Hoy esa promesa sería falsa.

Esta spec corrige esas diferencias y amplía la búsqueda para que el texto de la píldora sea cierto. No toca el esquema de la base de datos ni la paginación.

## Alcance

**Dentro:**

- **Tipografía global.** Cargar Montserrat 700 con `next/font/google` en `src/app/layout.tsx`, exponer `--font-heading` en `src/app/globals.css` y aplicar Montserrat a los `h2` de sección y al título de la ficha. El cuerpo del sitio pasa de Geist a una pila de sistema (`Arial, Helvetica, sans-serif`), como en las capturas. Se eliminan las cargas de Geist y Geist Mono, que quedan sin uso.
- **Header** (`src/shared/layout/Header.tsx`):
  - Contenedor `mx-auto max-w-[1440px] px-6 py-3 sm:px-10`, fondo negro y `sticky` como hoy.
  - Logo de 48×48 px a la izquierda.
  - Formulario `GET` a `/search` con nombre `q` (mismo endpoint y parámetro; la cobertura de la búsqueda se amplía en el bloque siguiente), convertido en una píldora blanca `w-full sm:max-w-[500px]`, `h-11` y `rounded-[10px]`.
  - Placeholder "Search for an album, lyrics or word related to a song", visible en mayúsculas e itálicas mediante `placeholder:uppercase placeholder:italic` (no `uppercase` sobre el input, que transformaría también el valor escrito).
  - Botón de envío con icono de lupa en negro y `aria-label="Search"`, sin texto visible.
  - En móvil (<640 px): logo en una fila y píldora a todo el ancho debajo.
- **Búsqueda** (`src/db/queries.ts`): `searchStories` pasa a comparar también `stories.subtitle`, `stories.lyrics` y el texto plano de `stories.bodyHtml` (sin etiquetas HTML), además de título, banda y álbum. Se mantiene `ILIKE` y el orden `views DESC`; sin columnas, índices ni migraciones nuevas.
  - `%`, `_` y `\` escritos por el usuario se escapan y se tratan como literales, no como comodines de `LIKE`.
- **Ficha de historia** (`src/shared/ui/StoryCard.tsx`):
  - Tarjeta blanca, `rounded-lg`, `p-1.5`.
  - Portada `aspect-[4/3]` con `rounded-lg` y `object-cover`.
  - Logo de la banda (`story.band.logoPath`) en la esquina superior derecha, recuadro blanco de 48×40 px, `rounded-bl-lg`, `object-contain`; sustituye al badge negro de texto.
  - Título de 16 px, Montserrat 700, `--title-red`.
  - Álbum en 13 px itálico gris; vistas en 12 px gris con `public/brand/eye.svg` a 15 px, alineadas a la derecha en la misma fila.
  - Descripción en 13 px, `line-clamp-4`, alineada al borde izquierdo de la portada (sin padding horizontal extra).
  - Se conservan `translate="no"`/`notranslate` en título y álbum para no romper el traductor (SPEC 06).
- **Encabezado de sección en `StoryGrid`** (`src/shared/sections/StoryGrid.tsx`):
  - Contenedor `mx-auto max-w-[1440px] px-6 py-10 sm:px-10`.
  - Línea roja superior de 2 px (`border-t-2 border-title`).
  - Título de 16 px Montserrat en `text-neutral-900`.
  - Nueva prop opcional `subtitle` en gris de 13 px.
  - Grid `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5` con `gap-x-6 gap-y-10 lg:gap-x-8`.
  - Como el componente es compartido, el encabezado y el grid nuevos aplican también en `/bands/[band]/`, `/tags/[tag]/` y `/search/`; el subtítulo solo se pasa en el home.
- **Home** (`src/app/page.tsx`): `StoryGrid` de "Recent Articles" recibe `subtitle="Latest Song Articles Uploaded"`; el de "Most Popular Songs" recibe `subtitle="Most visited song stories"`.
- **"Bands More Popular"** (`src/shared/sections/PopularBands.tsx`):
  - Contenedor `mx-auto max-w-[1440px] px-6 py-10 sm:px-10`.
  - Encabezado en una fila con icono rojo de 30×30 px y título de 16 px Montserrat.
  - Nuevo asset estático `public/brand/section-mark.svg`, copiado de `https://storiesbehindsongs.com/resources/logoShorts.svg` (asset del propio sitio).
  - Tiles de 120×100 px, `rounded-lg`, borde de 2 px `#efefef`, imagen `object-cover` a sangre.
  - Desde `sm`: fila centrada con `gap-2` (8 px). Por debajo de `sm`: una sola línea con `justify-start`, `overflow-x-auto` y `flex-nowrap` (sin scroll de página) para no apilar cuatro filas de logos.
- **"Popular Tags"** (`src/shared/sections/PopularTags.tsx`): solo se amplía el contenedor a `max-w-[1440px] px-6 py-10 sm:px-10` para alinear la sección con el resto del home. No cambia su contenido ni su layout interno.
- **Revisión visual** de `/`, `/bands/nirvana/`, `/tags/dark-song/`, `/search/?q=polly`, `/read/nirvana/polly/` y `/videos/nirvana/polly/` a 390, 768, 1024, 1280 y 1440 px.

**Fuera de alcance (para specs futuras):**

- Layout, contenido o componentes de `/read/[band]/[song]/` y `/videos/[band]/[song]/`: solo heredan el cambio global de tipografía. `SidebarStoryCard` y `PopularStoriesSidebar` no se tocan (SPEC 08).
- `Footer` y franja legal (SPEC 01/07).
- Contenedor del `AdSlot` del home (SPEC 09): conserva su `max-w-6xl` actual.
- `YoutubeBanner`: sigue a ancho completo.
- Recorte o sustitución de los logos de banda: Queen y The Rolling Stones conservan su fondo negro original.
- Botón "VIEW MORE": conserva su estilo rojo actual.
- Barbería visual del `TagPill`, el widget de traducción (SPEC 06) y el botón flotante.
- Rejillas de banda/tag/búsqueda más allá del nuevo `StoryCard` y `StoryGrid`: sus contenedores siguen en `max-w-6xl`.
- Cambios de copy distintos del placeholder del buscador y los dos subtítulos citados.
- Full-text, stemming, ranking por relevancia, resaltado de coincidencias y sinónimos en la búsqueda.
- Extractos del campo donde coincidió la búsqueda y cualquier indicación visual del motivo del match.
- Índices de búsqueda (`pg_trgm` o GIN) y cualquier migración: con 75 historias el escaneo secuencial es suficiente.
- Buscar dentro de `faqs` o de los tags de cada historia.

## Modelo de datos

Esta spec no introduce tablas, columnas, tipos ni migraciones. Reutiliza el tipo `StoryCard` de `src/db/queries.ts`, que ya incluye `band.logoPath` (el asset que pasa a mostrarse en la esquina de la portada) y `album` con el año (por ejemplo `Nevermind (1991)`). La única consulta que cambia es `searchStories`, que gana tres fuentes de texto ya existentes en la tabla `stories`:

- `subtitle`: texto plano.
- `lyrics`: texto plano (la normalización de SPEC 01 ya quitó los marcadores legacy).
- `bodyHtml`: HTML; se busca sobre su versión sin etiquetas (`regexp_replace(bodyHtml, '<[^>]*>', ' ', 'g')`).

Los únicos artefactos nuevos son estáticos: `public/brand/section-mark.svg` y la fuente Montserrat 700 autohospedada por `next/font`.

Las 75 portadas de `public/covers/` miden 294×218 px (proporción 1.35, prácticamente 4:3) y los 8 logos de `public/bands/` miden 200×167 px (1.20, igual que el tile de 120×100). Por eso el recorte a 4:3 y el `object-cover` de los tiles no pierden contenido.

## Plan de implementación

1. **Tipografía.** En `src/app/layout.tsx` sustituir `Geist`/`Geist_Mono` por `Montserrat({ weight: "700", subsets: ["latin"], variable: "--font-montserrat" })` y dejar solo esa variable en el `<html>`. En `src/app/globals.css`, agregar `--font-heading: var(--font-montserrat)` dentro de `@theme inline`, cambiar el `font-family` del `body` a `Arial, Helvetica, sans-serif` y aplicar `font-family: var(--font-heading)` a `h2`. Verificación: `npm run build` compila; el home ya usa Arial en el texto y los `h2` se ven en Montserrat.
2. **Icono de sección.** Copiar el SVG del sitio actual a `public/brand/section-mark.svg` y dejarlo servir como estático. Verificación: `GET /brand/section-mark.svg` responde 200 y el SVG se ve rojo sobre blanco.
3. **Header de escritorio.** Reescribir `Header.tsx` con el contenedor de 1440 px, logo de 48 px, píldora blanca con placeholder en mayúsculas itálicas y botón de lupa con `aria-label`. Mantener `action="/search"`, `method="GET"` y `name="q"`. Verificación: a 1440 px el header mide ~70 px, la píldora queda a la derecha y una búsqueda de "polly" navega a `/search/?q=polly` con resultados.
4. **Header móvil.** Cambiar el layout a `flex-col` por debajo de `sm` (logo arriba, formulario `w-full` debajo) y devolverlo a fila desde `sm`. Verificación: a 390 px no hay scroll horizontal y el placeholder se lee completo o se recorta con elipsis sin romper la píldora.
5. **Búsqueda en letras y cuerpo.** En `src/db/queries.ts`, ampliar `searchStories` para concatenar `title`, `subtitle`, `album`, `bands.name`, `lyrics` y `bodyHtml` sin etiquetas, y comparar con `ILIKE` sobre ese texto; escapar `%`, `_` y `\` del término antes de armar el patrón. Mantener `orderBy(desc(stories.views))`, `limit` y `offset`. Verificación: buscar un fragmento de la letra de "Polly" devuelve "Polly"; buscar una palabra que solo aparece en el cuerpo de una historia devuelve esa historia; buscar "href" devuelve 0 resultados; "zzzz" sigue vacío.
6. **Ficha.** Reescribir `src/shared/ui/StoryCard.tsx` con la portada 4:3, el logo de banda en la esquina, la tipografía y los tamaños de `fichas.png`. Verificación: el home muestra las cinco fichas con logo arriba a la derecha, título rojo de 16 px, álbum itálico, vistas con ojo y descripción de hasta cuatro líneas; ya no aparece el badge negro con el nombre de la banda.
7. **Encabezado y grid de `StoryGrid`.** Añadir la prop `subtitle`, la línea roja, el título de 16 px y el grid de 5 columnas; ampliar el contenedor a 1440 px. Verificación: en el home, "Recent Articles" muestra la línea roja, el título compacto y "Latest Song Articles Uploaded"; "View More" sigue cargando 20 fichas más.
8. **Subtítulos del home.** Pasar `subtitle="Latest Song Articles Uploaded"` y `subtitle="Most visited song stories"` desde `src/app/page.tsx`. Verificación: ambas secciones muestran subtítulo y línea roja; "Most Popular Songs" sigue abriendo con la canción más vista.
9. **Propagación a banda, tag y búsqueda.** Confirmar que `/bands/nirvana/`, `/tags/dark-song/` y `/search/?q=polly` heredan fichas nuevas, línea roja y título compacto sin pasar subtítulo. Verificación: las tres rutas compilan y se ven coherentes; no aparece subtítulo vacío ni un hueco reservado.
10. **"Bands More Popular".** Reescribir `PopularBands.tsx` con el icono, el título compacto y los tiles de 120×100 centrados. Verificación: los ocho logos aparecen en una fila a 1440 px, con borde claro y esquinas redondeadas; Queen y The Rolling Stones se ven sobre negro y el resto sobre blanco.
11. **Alinear "Popular Tags".** Ampliar solo el contenedor de `PopularTags.tsx` a 1440 px. Verificación: en el home, la fila de tags arranca en el mismo eje izquierdo que la línea roja de "Recent Articles".
12. **Cierre.** `npm run build`, revisión de las seis rutas en los cinco anchos y Lighthouse de escritorio en `/`. Verificación: build sin errores ni avisos de TypeScript; Accessibility 100 y SEO 100; sin scroll horizontal en ningún ancho.

## Criterios de aceptación

- [x] `npm run build` termina sin errores ni avisos de TypeScript.
- [x] El header sigue siendo negro, `sticky`, con el logo a la izquierda y la píldora de búsqueda a la derecha.
- [x] La píldora del buscador es blanca, de ~500×44 px en escritorio, con placeholder itálico en mayúsculas y lupa negra; no existe el botón rojo "Search".
- [x] El placeholder dice exactamente "Search for an album, lyrics or word related to a song" y el texto escrito por el usuario no se fuerza a mayúsculas.
- [x] Enviar "polly" desde el header navega a `/search/?q=polly` y devuelve resultados.
- [x] Buscar un fragmento de la letra de una historia (por ejemplo, una línea de "Polly") devuelve esa historia en `/search/`.
- [x] Buscar una palabra que solo aparece en el cuerpo de una historia devuelve esa historia.
- [x] Buscar "href" devuelve 0 resultados: las etiquetas y atributos del HTML no entran en la búsqueda.
- [x] Buscar "nirv" sigue devolviendo historias de Nirvana (coincidencia parcial sobre el nombre de la banda).
- [x] Una búsqueda vacía y "zzzz" mantienen el estado vacío actual.
- [x] "View More" en `/search/` sigue paginando de 20 en 20 con el orden por vistas.
- [x] A 390 px el logo queda en una fila y la píldora ocupa el ancho completo debajo, sin scroll horizontal.
- [x] En el home, "Recent Articles" muestra una línea roja de 2 px, título de 16 px en Montserrat y el subtítulo "Latest Song Articles Uploaded".
- [x] "Most Popular Songs" muestra la misma línea, título compacto y el subtítulo "Most visited song stories".
- [x] A 1440 px cada sección de fichas muestra 5 fichas por fila; a 390 px muestra 2.
- [x] Cada ficha muestra la portada en 4:3 con esquinas redondeadas, el logo de la banda en un recuadro blanco arriba a la derecha y el título rojo de 16 px en Montserrat.
- [x] Cada ficha muestra álbum en itálico gris, vistas con el icono de ojo alineadas a la derecha y una descripción de hasta 4 líneas.
- [x] El badge negro con el nombre de la banda ya no aparece en ninguna ficha.
- [x] `/bands/nirvana/`, `/tags/dark-song/` y `/search/?q=polly` usan las fichas nuevas, la línea roja y el título compacto de sección, sin subtítulo.
- [x] "Bands More Popular" muestra el icono rojo de 30 px junto al título y los ocho logos en tiles de 120×100 px, centrados desde `sm`, con borde de 2 px `#efefef` y esquinas redondeadas.
- [x] A 390 px la fila de logos ocupa una sola línea con scroll horizontal propio; los ocho logos son alcanzables y no hay scroll horizontal en la página.
- [x] Queen y The Rolling Stones se ven con fondo negro dentro de su tile; el resto, con fondo blanco.
- [x] El texto del sitio usa una sans de sistema (Arial/Helvetica) y los `h2` de sección y títulos de ficha usan Montserrat 700.
- [x] Ninguna página carga ya las fuentes Geist ni Geist Mono.
- [x] `/`, `/bands/nirvana/`, `/tags/dark-song/`, `/search/?q=polly` y `/read/nirvana/polly/` no tienen scroll horizontal a 390, 768, 1024, 1280 ni 1440 px.
- [x] `/read/nirvana/polly/` y `/videos/nirvana/polly/` conservan su layout de columnas y sidebar; solo cambia la tipografía heredada.
- [x] Lighthouse en `/` (escritorio) da Accessibility 100 y SEO 100, y Performance ≥ 90.

## Decisiones

- **Sí:** buscar por substring (`ILIKE`) en vez de full-text. Reutiliza el patrón que ya existe, permite coincidencias parciales ("nirv" → Nirvana) y no exige migraciones con 75 historias. Decisión explícita del usuario.
- **Sí:** incluir título, banda, álbum, subtítulo, letra y cuerpo sin etiquetas. Es lo mínimo para que "album, lyrics or word related to a song" sea cierto.
- **Sí:** mantener el orden `views DESC` y la paginación de 20. No hay ranking por relevancia en esta spec; cambiar el orden alteraría la experiencia actual sin datos que lo justifiquen.
- **Sí:** escapar `%`, `_` y `\` del término de búsqueda. Evita que un `%` suelto devuelva todo el catálogo; no cambia el comportamiento de las búsquedas normales.
- **No:** crear índices (`pg_trgm`, GIN) ni una columna de texto normalizado. Con 75 filas el escaneo secuencial tarda milisegundos; se reevalúa cuando el corpus crezca.
- **No:** full-text, stemming, sinónimos, resaltado ni ranking. Queda para una spec de búsqueda avanzada si hace falta.
- **Sí:** el placeholder se queda como en la captura porque la búsqueda ahora cumple lo que promete. Decisión explícita del usuario.
- **No:** mostrar un extracto o resaltar el término cuando la coincidencia está en la letra o el cuerpo. Las tarjetas se mantienen idénticas y el usuario comprueba la coincidencia al abrir la historia. Decisión explícita del usuario; si se vuelve un problema, va en una spec de búsqueda avanzada.
- **Sí:** aplicar el nuevo diseño de ficha en todo el sitio, no solo en el home. `StoryCard` es el mismo componente en banda, tag y búsqueda, y una variante paralela habría duplicado mantenimiento. Decisión explícita del usuario.
- **Sí:** ampliar a `max-w-[1440px]` el header y las secciones del home. Con 1152 px las cinco fichas quedan en ~200 px y se alejan de la captura. Decisión explícita del usuario.
- **Sí:** Montserrat 700 solo en `h2` de sección y títulos de ficha; el resto del texto pasa a la sans del sistema. Es la lectura literal de la captura y la opción elegida por el usuario. Los `h1` de página (nombre de banda, tag, "All Tags") conservan la sans del sistema.
- **Sí:** eliminar Geist y Geist Mono en vez de mantenerlas cargadas sin uso. Evita dos descargas de fuente y código muerto.
- **Sí:** el encabezado con línea roja y título compacto aplica en todas las páginas que usan `StoryGrid`; el subtítulo es opcional y solo se pasa en el home. Un título de 24 px junto a fichas de 5 columnas se habría visto desproporcionado. Decisión explícita del usuario.
- **Sí:** sustituir el badge de texto por el logo de la banda. En el sitio de referencia, la etiqueta "NIRVANA" es la imagen del logo sobre un recuadro blanco, no un badge con el nombre. Decisión respaldada por las capturas y por el HTML del sitio actual.
- **Sí:** reutilizar `logoShorts.svg` del sitio actual como `public/brand/section-mark.svg`. Es un asset propio, ya diseñado para el encabezado de esa sección. Decisión explícita del usuario.
- **Sí:** placeholder en mayúsculas itálicas y texto escrito en su forma normal. Mejora la legibilidad de lo que se escribe, a diferencia del `text-transform: uppercase` global del sitio legacy. Decisión explícita del usuario.
- **Sí:** header en dos filas por debajo de 640 px. Con un logo de 48 px y una píldora de 500 px, una sola fila comprimiría el placeholder hasta hacerlo ilegible. Decisión explícita del usuario.
- **Sí:** tiles de 120×100 con `object-cover`. La proporción coincide con la de los assets (200×167) y replica el recorte a sangre de la captura.
- **Sí:** en móvil la fila de logos va con scroll horizontal, no envuelta en cuatro filas. Mantiene la portada compacta y reproduce el patrón del sitio actual. Decisión explícita del usuario.
- **No:** ampliar a 1440 px los contenedores de banda, tag y búsqueda. La captura solo define el home; esas páginas conservan `max-w-6xl` y sus fichas quedan en ~208 px. Decisión explícita del usuario.
- **No:** recolorear o invertir los logos de Queen y The Rolling Stones. Su fondo negro ya viene en el asset y coincide con la referencia.
- **No:** cambiar `--title-red` (#d42e36) por el rojo exacto del sitio legacy (#d62b30). La diferencia es imperceptible y el token ya está consolidado desde SPEC 01.
- **Sí:** esta spec reemplaza la decisión de SPEC 07 de no agregar íconos decorativos junto a los encabezados de sección. El icono rojo de 30 px forma parte de la captura de referencia y el usuario lo aprobó explícitamente. El resto de encabezados sin icono se mantiene como en SPEC 07.
- **No:** tocar `SidebarStoryCard`, `PopularStoriesSidebar`, el Footer ni el `AdSlot`. Quedan fuera del alcance visual de esta spec.
- **No:** sombras, hover con transformaciones ni bordes en la ficha. La captura muestra una tarjeta plana sobre blanco.
- **No:** truncar la descripción con más de 4 líneas. `line-clamp-4` mantiene las filas parejas sin recortar los textos de la referencia.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| A 1280 px, cinco columnas dejan fichas de ~215 px y el título puede quebrar en tres líneas | Se revisa en 1280 px; si el título queda mal, el paso a 5 columnas sube de `xl` (1280 px) a `min-[1360px]`, sin cambiar el diseño base. |
| Cambiar la fuente del cuerpo altera métricas en todo el sitio, incluidas `/read` y `/videos` | Revisión visual de las seis rutas y Lighthouse en el paso 12; el cambio es solo de `font-family`, sin tocar tamaños ni line-heights. |
| El recuadro blanco del logo de banda pierde contraste sobre portadas claras | Los assets de banda son blanco/negro de alto contraste; si alguna portada lo oculta en la revisión, se evalúa un borde sutil en una spec posterior, no en esta. |
| El SVG copiado del sitio actual cambia o desaparece en el futuro | Se guarda como asset local en `public/brand/section-mark.svg`; el sitio nuevo no depende del remoto. |
| La píldora del header ocupa demasiado alto en móvil y el header `sticky` tapa contenido | Se mantiene `sticky` y se revisa el primer scroll a 390 px; si estorba, se reduce el `py` del header, sin cambiar el patrón de dos filas. |
| La fila de logos con scroll en móvil puede pasar desapercibida | El contenedor deja un tile parcialmente cortado en el borde derecho como pista visual; además se conserva el scroll táctil nativo, sin barra visible. |
| La ampliación a 1440 px deja el `AdSlot` del home desalineado | Decisión explícita: el `AdSlot` conserva su contenedor actual; no se considera defecto de esta spec. |
| `ILIKE '%término%'` sobre cuerpo y letra hace un escaneo secuencial y no escala | Con 75 historias es despreciable; la spec deja explícito que al crecer el corpus se migra a `pg_trgm`/GIN o full-text. |
| La búsqueda por substring devuelve falsos positivos ("art" dentro de "heart" o "part") | Es el comportamiento esperado de una búsqueda parcial y el mismo que ya existe en título/banda/álbum; el ranking por relevancia queda fuera de alcance. |
| `regexp_replace` deja entidades HTML (`&nbsp;`, `&amp;`) buscables | El criterio de "href" verifica que no se filtran etiquetas ni atributos; las entidades son texto visible y no generan resultados engañosos. |
| Un resultado por letra o cuerpo no muestra en la ficha el motivo de la coincidencia | Decisión explícita: se acepta y se documenta; el extracto/resaltado queda para una spec de búsqueda avanzada. |
