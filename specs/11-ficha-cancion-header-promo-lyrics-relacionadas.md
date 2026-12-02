# SPEC 11 — Rediseño de la ficha de canción: encabezado, promo de canal, letra y Related Songs

> **Estado:** Aprobado
> **Depende de:** SPEC 02, SPEC 06, SPEC 08, SPEC 10
> **Fecha:** 2026-12-02
> **Objetivo:** Alinear `/read/[band]/[song]/` con las capturas `screenshots/Blog/header.png`, `youtube-link.png` y `lyric-desing.png`: encabezado centrado con breadcrumb en caja, nueva tarjeta HTML del canal según el idioma activo, tipografía Open Sans en todo el sitio, letra más limpia y "Related Songs" por tags después de la letra.

## Por qué existe esta spec

La ficha de canción conserva el encabezado de SPEC 02 (título alineado a la izquierda, fecha y vistas debajo, logo de banda sobre fondo negro) y el `YoutubeBanner` de SPEC 01, que es una imagen ancha pensada para el home. El usuario comparte tres capturas de referencia que muestran otra cosa:

- **`header.png`:** breadcrumb dentro de una caja gris, título y banda centrados en azul oscuro, subtítulo centrado, una regla horizontal del mismo azul con la fecha y las vistas alineadas a la derecha, logo de la banda junto a un divisor vertical, álbum con enlace "Listen Full Album" y un bloque de video con barra negra "Music Video".
- **`youtube-link.png`:** un encabezado "Follow us on our YouTube / Dailymotion Channel:" con barra vertical gris y una tarjeta HTML con el logo circular, título, descripción y URL, en lugar de la imagen `youtube-banner.webp`.
- **`lyric-desing.png`:** la letra como texto corrido por estrofas, sin decoración, con tipografía Open Sans.

Además, SPEC 08 eliminó "Related Songs" de la página al introducir el sidebar, pero `getRelatedStories` sigue existiendo en `src/db/queries.ts` sin llamadores. El usuario quiere recuperar esa sección después de la letra, limitada a 10 canciones que compartan al menos un tag.

## Alcance

**Dentro:**

- **Encabezado (`src/shared/sections/StoryHero.tsx`).**
  - El breadcrumb se mueve dentro del hero y se muestra en una caja gris `#efefef` con esquinas redondeadas (`Home › {Banda} › {Canción}`), sin agregar el álbum ni el sufijo "(video)". La página deja de renderizar `Breadcrumb` por separado; el JSON-LD `BreadcrumbList` no cambia.
  - Tarjeta blanca con `rounded-lg`; título `h1` centrado en `#1f517e` (token `--article-accent`), Open Sans 700, `text-3xl sm:text-4xl`, con `translate="no"`.
  - Nombre de la banda centrado y enlazado a `/bands/{band}/`, con `translate="no"`.
  - Subtítulo centrado.
  - Fila divisoria: línea de 3 px `#1f517e` que ocupa el espacio disponible y, a la derecha, fecha de publicación y vistas apiladas y alineadas a la derecha.
  - Fila de álbum: logo de la banda sobre fondo blanco con borde derecho negro de 2 px, separador vertical, nombre del álbum en itálico (con `translate="no"`) y enlace **"Listen Full Album"** en gris que abre una búsqueda de YouTube (`https://www.youtube.com/results?search_query={banda}+{álbum}+full+album`) en pestaña nueva. El año entre paréntesis se excluye de la búsqueda.
  - Bloque de video: contenedor con `rounded-lg` y `overflow-hidden`; barra negra con "Music Video" centrado en blanco y negrita; `VideoEmbed` debajo. Se conserva `loading="lazy"`.
  - Se conservan el botón "View Only Video" y las pills de tags, después del video.
  - El azul se aplica **solo** al `h1` y a la línea divisoria del encabezado. Los `h2` del artículo ("Lyrics", "Related Songs", "FAQ") siguen en `--title-red`.
- **Promo del canal (`src/shared/sections/YoutubeChannelPromo.tsx`, nuevo).**
  - Se usa solo en `/read/[band]/[song]/`; `YoutubeBanner` se retira únicamente de esa página y **sigue igual en el home** (`src/app/page.tsx`).
  - Encabezado "Follow us on our YouTube / Dailymotion Channel:" con barra vertical gris a la izquierda.
  - Tarjeta enlazada: fondo `#f7f7f7`, borde gris de 1 px, `rounded-lg`, logo `public/brand/logo.svg` de 80 px, divisor vertical y bloque de texto:
    - `All the Stories of the Bands`
    - `List of all bands appear on the channel`
    - URL visible del canal activo.
  - El destino se decide en el cliente según el idioma activo del traductor (SPEC 06):
    - Español → `https://www.youtube.com/@WhatAShowMexico`
    - Inglés o cualquier otro idioma → `https://www.youtube.com/@StoriesBehindTheSongs`
  - La URL se resuelve al montar y de nuevo en cada clic, leyendo `localStorage` (`sbs:translate-lang:v1`) y la cookie `googtrans`; el HTML servido por defecto apunta al canal en inglés (sin mismatch de hidratación). Si hay valores distintos, manda `localStorage`, que es lo que escribe el selector.
  - Se mantiene el evento `youtube_banner_click` con `location: "story_channel_promo"` y el `link_url` real. Se actualizan `docs/medicion/01-taxonomia-eventos.md` y `docs/medicion/00-inventario-de-datos.md`.
- **Tipografía global a Open Sans.**
  - Cargar Open Sans (`400`, `600`, `700`, subset `latin`, `display: "swap"`) con `next/font/google` en `src/app/layout.tsx`, variable `--font-open-sans`, y aplicarla al `<html>`.
  - `src/app/globals.css`: `body` y `--font-sans` pasan de `Arial, Helvetica, sans-serif` a `var(--font-open-sans), "Open Sans", Arial, Helvetica, sans-serif`.
  - Montserrat se conserva en los `h2` de sección y en los títulos de ficha (`font-heading`); no se elimina `--font-heading`.
  - El cambio aplica a todo el sitio: home, fichas, bandas, tags, búsqueda, video, header, footer y sidebar.
- **Letra (`src/shared/sections/StoryLyrics.tsx`).**
  - Se conserva el `h2` "Lyrics" (Montserrat, rojo) y el ancla `#lyrics` (la usa el FAQ).
  - Tarjeta blanca, texto Open Sans de 16 px, color `neutral-900`, alineado a la izquierda, `whitespace-pre-line` y estrofas separadas por `space-y-5`.
  - Sin botones, bordes, numeración ni estilos nuevos por estrofa.
- **Related Songs (`src/shared/sections/RelatedSongs.tsx`, nuevo).**
  - Componente de servidor que llama `getRelatedStories(storyId, tagSlugs, 10)`.
  - Muestra hasta 10 fichas `StoryCard` de historias que comparten al menos un tag, excluyendo la historia actual, sin duplicados y ordenadas por cantidad de tags compartidos y luego por vistas (comportamiento ya existente de la consulta).
  - Se aceptan duplicados con el sidebar "Most Popular Stories": cada sección responde a un criterio distinto (tags vs. popularidad).
  - Encabezado con línea roja superior de 2 px y título "Related Songs" en Montserrat y rojo, igual patrón visual que `StoryGrid`.
  - Grid de 2 columnas en móvil y 3 desde `lg`, dentro de la columna de artículo.
  - Se renderiza `null` si no hay coincidencias.
  - Se monta justo después de `StoryLyrics` y antes de `StoryFaq`.
- **Página (`src/app/read/[band]/[song]/page.tsx`).**
  - El grid de dos columnas de SPEC 08 se mantiene: artículo a la izquierda (`md:col-span-2`) y `PopularStoriesSidebar` a la derecha.
  - Dentro de la columna de artículo: `StoryHero` (con breadcrumb), `YoutubeChannelPromo`, `StoryBody`, `AdSlot`, `StoryLyrics`, `RelatedSongs`, `StoryFaq`.
  - Se eliminan el render y el import de `Breadcrumb` y de `YoutubeBanner` en esta ruta. `Breadcrumb` sigue usándose en `/videos/`, bandas y tags.
- **Revisión visual** de `/read/nirvana/polly/` a 390, 768, 1024 y 1440 px, y del home para confirmar que su layout y su banner no cambiaron (solo la tipografía).

**Fuera de alcance (para specs futuras):**

- `/videos/[band]/[song]/`: conserva su encabezado, su orden y sus componentes. Solo hereda la tipografía global.
- Layout, secciones y banner del home: no se tocan; solo heredan Open Sans.
- `/bands/[band]/`, `/tags/[tag]/` y `/search/`: no cambian su estructura; solo heredan Open Sans.
- Encabezado global, footer y `LanguageSwitcher` (SPEC 06/10): no se tocan.
- Esquema de base de datos, migraciones y seed: no se agregan columnas ni tablas.
- Cambiar el orden o el número de fichas del sidebar "Most Popular Stories".
- Excluir del sidebar o de "Related Songs" las canciones repetidas entre ambas secciones.
- Paginación, "VIEW MORE" o filtros dentro de "Related Songs".
- Corregir `albums.url`: los enlaces legacy a `youtubevideo.blog` siguen rotos y no se usan en esta spec.
- Reproducir la URL de playlist que aparece en la captura: la tarjeta mostrará y abrirá el canal, no la playlist.
- Traducciones manuales de los textos de la tarjeta: Google Translate sigue siendo el mecanismo (SPEC 06).
- Cambiar `--title-red` del resto del sitio.
- Incremento de vistas, compartir en redes, AdSense y GTM.

## Modelo de datos

No hay cambios de esquema. Se reutilizan:

- `getStoryBySlugs` → `StoryDetail` con `band.name`, `band.logoPath`, `album`, `publishedAt`, `views`, `subtitle`, `lyrics`, `tags`.
- `getRelatedStories(storyId, tagSlugs, limit)` → historias distintas de la actual que comparten al menos un tag, agrupadas por historia, ordenadas por `count(tags)` descendente y `views` descendente. El límite pasa de 8 (uso anterior en SPEC 02) a 10.
- `docs/medicion/01-taxonomia-eventos.md` y `docs/medicion/00-inventario-de-datos.md`: se documenta el nuevo origen del evento `youtube_banner_click` y el valor `story_channel_promo`.

El enlace del álbum se construye en el servidor con `story.band.name` y `story.album` (sin el año entre paréntesis); no se consulta `albums`.

## Plan de implementación

1. **Tipografía global.** Cargar `Open_Sans` en `src/app/layout.tsx`, agregar la variable al `<html>` y cambiar `body` y `--font-sans` en `src/app/globals.css` a Open Sans con fallback a Arial. Mantener `--font-heading` (Montserrat) y la regla `h2`. Verificación: build correcto; home, ficha, banda y búsqueda se ven en Open Sans; los `h2` y títulos de ficha siguen en Montserrat.
2. **Token azul.** Agregar `--article-accent: #1f517e` en `:root` y `--color-article-accent` en `@theme inline` para poder usar `text-article-accent` y `bg-article-accent`. Verificación: el token existe y el build lo acepta.
3. **Encabezado.** Reescribir `StoryHero.tsx` con el breadcrumb en caja, título/banda/subtítulo centrados, divisoria azul con fecha y vistas a la derecha, fila de logo + álbum + "Listen Full Album" y bloque "Music Video" redondeado. Verificación: en Polly se ve el orden de `header.png`; el enlace del álbum abre una búsqueda de YouTube en pestaña nueva.
4. **Página.** Quitar `Breadcrumb` y `YoutubeBanner` del render de la ficha y montar `YoutubeChannelPromo` en el lugar del banner. Verificación: `/read/nirvana/polly/` ya no carga la imagen ancha; el JSON-LD conserva sus 3 niveles.
5. **Helper de idioma.** Extender `src/lib/google-translate.ts` con una función que devuelva el idioma activo desde `localStorage` o la cookie `googtrans`, con `SOURCE_LANGUAGE` como valor por defecto y prioridad para `localStorage`. Verificación: con `sbs:translate-lang:v1=es` devuelve `es`; sin nada devuelve `en`.
6. **Promo del canal.** Crear `YoutubeChannelPromo.tsx` como cliente: URLs por idioma, `href` actualizado al montar y antes de cada clic, diseño de tarjeta y evento de analítica. Verificación: en inglés el clic abre `@StoriesBehindTheSongs`; tras elegir español abre `@WhatAShowMexico`; el home conserva el banner de imagen.
7. **Letra.** Ajustar `StoryLyrics.tsx` a 16 px, `neutral-900`, estrofas con `space-y-5`, manteniendo `#lyrics` y el `h2`. Verificación: la letra de Polly conserva sus 6 estrofas y el enlace del FAQ sigue haciendo scroll al ancla.
8. **Related Songs.** Crear `RelatedSongs.tsx` con el grid de `StoryCard`, límite 10 y encabezado con línea roja. Montarlo después de `StoryLyrics` y antes de `StoryFaq`. Verificación: Polly muestra 10 canciones, ninguna es Polly, todas comparten al menos un tag y no hay duplicados.
9. **Documentación de medición.** Actualizar la taxonomía y el inventario con el nuevo origen del evento. Verificación: el evento conserva nombre y parámetros.
10. **Cierre.** `npm run build`, `npx tsc --noEmit`, revisión visual en 4 anchos y Lighthouse de escritorio en `/read/nirvana/polly/`. Verificación: sin errores de TypeScript, sin scroll horizontal, Accessibility y SEO en 100.

## Criterios de aceptación

- [ ] `npm run build` y `npx tsc --noEmit` terminan sin errores ni avisos de TypeScript.
- [ ] En `/read/nirvana/polly/`, el breadcrumb aparece dentro de una caja gris redondeada, dentro del hero, con los niveles Home › Nirvana › Polly.
- [ ] El título "Polly" está centrado, en Open Sans 700 y color `#1f517e`; la banda debajo, centrada y enlazada a `/bands/nirvana/`; el subtítulo debajo, centrado.
- [ ] La fecha "March 18, 2026" y las vistas aparecen alineadas a la derecha, debajo de una línea horizontal de 3 px del mismo azul.
- [ ] Los títulos "Lyrics", "Related Songs" y "FAQ" conservan el rojo `--title-red` y Montserrat; el azul no se propaga fuera del `h1` y la línea.
- [ ] El logo de Nirvana se muestra sobre fondo blanco con un divisor vertical, seguido de "Nevermind (1991)" en itálico y el enlace "Listen Full Album".
- [ ] "Listen Full Album" abre en pestaña nueva una búsqueda de YouTube de Nirvana + Nevermind + full album (sin el año en la consulta).
- [ ] El video aparece bajo una barra negra con "Music Video" centrado en blanco, dentro de un contenedor con esquinas redondeadas.
- [ ] "View Only Video" y las pills de tags siguen visibles después del video.
- [ ] La ficha ya no renderiza `YoutubeBanner`; en su lugar aparece el encabezado "Follow us on our YouTube / Dailymotion Channel:" con barra vertical gris.
- [ ] La tarjeta del canal muestra el logo circular, "All the Stories of the Bands", "List of all bands appear on the channel" y la URL del canal activo.
- [ ] Con el sitio en inglés (o sin idioma guardado), el clic en la tarjeta abre `https://www.youtube.com/@StoriesBehindTheSongs`.
- [ ] Con el sitio traducido a español, el clic en la tarjeta abre `https://www.youtube.com/@WhatAShowMexico`.
- [ ] El clic en la tarjeta sigue emitiendo `youtube_banner_click` con `location: "story_channel_promo"` y `link_url` correcto.
- [ ] El home conserva su `YoutubeBanner` y su layout; solo cambia la tipografía.
- [ ] Todo el sitio usa Open Sans en el texto corrido; los `h2` de sección y los títulos de ficha siguen en Montserrat.
- [ ] "Lyrics" conserva su título y su ancla `#lyrics`, con la letra en blanco, alineada a la izquierda y separada por estrofas.
- [ ] "Related Songs" aparece inmediatamente después de la letra y antes del FAQ.
- [ ] "Related Songs" muestra como máximo 10 historias, ninguna es la historia actual, no hay duplicados y todas comparten al menos un tag con Polly.
- [ ] Se aceptan canciones repetidas entre "Related Songs" y el sidebar "Most Popular Stories".
- [ ] Si una historia no tiene tags o no hay coincidencias, la sección no reserva espacio ni muestra un encabezado vacío.
- [ ] El sidebar "Most Popular Stories" sigue visible a la derecha en escritorio y apilado debajo en móvil.
- [ ] La página no tiene scroll horizontal a 390, 768, 1024 ni 1440 px.
- [ ] Lighthouse de escritorio en `/read/nirvana/polly/` mantiene Accessibility 100 y SEO 100.

## Decisiones

- **Sí:** mantener el layout de dos columnas de SPEC 08. Las capturas muestran solo la columna de artículo; el sidebar no se elimina. Decisión explícita del usuario.
- **Sí:** conservar el `h2` "Lyrics" aunque el recorte no lo muestre. Mantiene el ancla del FAQ y la estructura semántica; el usuario lo confirmó.
- **Sí:** montar "Related Songs" justo después de la letra, antes del FAQ. Es el orden literal pedido por el usuario.
- **Sí:** enlazar "Listen Full Album" a una búsqueda de YouTube. Los `albums.url` de la base apuntan a `youtubevideo.blog`, que está caído, y el usuario eligió esta salida funcional.
- **Sí:** detectar el idioma con la selección del traductor (localStorage/cookie), no con `Accept-Language`. El sitio se traduce en el cliente con Google Translate y no tiene locales de Next; `Accept-Language` no refleja el idioma elegido en el selector.
- **Sí:** resolver la URL también en el clic. Si el usuario cambia de idioma después de cargar la página, el destino sigue siendo el correcto.
- **Sí:** mostrar la URL del canal en la tarjeta, no la URL de playlist de la captura. La captura muestra una playlist de ejemplo y el clic debe llevar al canal; mostrar el destino real evita una promesa falsa.
- **Sí:** retirar `YoutubeBanner` solo de la ficha. El home conserva el banner de imagen porque cumple otra función (banner de marca a ancho completo). Decisión explícita del usuario.
- **Sí:** aplicar el nuevo encabezado solo a `/read/`. La captura parece de la ficha de video, pero el pedido fue sobre la ficha de canción; `/videos/` queda intacta. Decisión explícita del usuario.
- **Sí:** el azul `#1f517e` se limita al `h1` y a la línea divisoria del encabezado. Los `h2` conservan el rojo de marca para no romper la identidad del sitio. Decisión explícita del usuario.
- **Sí:** Open Sans reemplaza Arial en todo el sitio, no solo en el artículo. Es un cambio de identidad tipográfica global; Montserrat se mantiene en los `h2` y títulos de ficha. Decisión explícita del usuario.
- **Sí:** aceptar canciones repetidas entre "Related Songs" y el sidebar. Cada sección obedece a un criterio distinto (tags vs. popularidad) y excluirlas reduciría los resultados por tags o exigiría cambiar la consulta. Decisión explícita del usuario.
- **Sí:** conservar el botón "View Only Video" después del video. Sigue siendo el puente a `/videos/[band]/[song]/` y el usuario decidió no eliminarlo. Decisión explícita del usuario.
- **Sí:** colocar la tarjeta del canal donde hoy está `YoutubeBanner`: entre el hero y el cuerpo del artículo. Es el reemplazo directo del banner y no altera el orden editorial del contenido. Decisión explícita del usuario.
- **Sí:** breadcrumb de 3 niveles (Home › Banda › Canción) para que el JSON-LD `BreadcrumbList` siga siendo fiel a lo visible. Decisión explícita del usuario.
- **Sí:** reutilizar `getRelatedStories` en vez de crear una consulta nueva. Ya implementa exactamente "al menos un tag en común", exclusión de la historia actual y deduplicación.
- **Sí:** reutilizar `StoryCard` para las fichas de "Related Songs". Es el componente de ficha del resto del sitio y evita una variante nueva.
- **Sí:** nuevo componente `YoutubeChannelPromo` en vez de reescribir `YoutubeBanner`. El banner de imagen sigue en uso en el home.
- **No:** agregar el álbum y "(video)" al breadcrumb. La captura corresponde a la ficha de video; en la ficha de lectura se mantienen los 3 niveles reales.
- **No:** paginar "Related Songs". El límite es fijo en 10, como pidió el usuario.
- **No:** corregir los enlaces de álbum en la base ni modificar el esquema. Va en una spec de datos si se decide arreglar `albums.url`.
