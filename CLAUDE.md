Este proyecto será realizado en la ultima version de Next.js y tomará el diseño que tiene el sitio web https://storiesbehindsongs.com/ pero ajustandolo a nuevas tecnologias como

- TailwindCSS
- Next (ultima version)
- Base de datos en PostgreSQL
- Componentes reciclables
- Optimización para SEO
- Optimización de imágenes en .webp

La base de datos tendrá una estructura parecida a la de /ejemplos/bd/stories.sql

* El front del sitio web deberá estar en idioma inglés y deberá mostrar las siguientes secciones que deberán ser componentes de next separados en la carpeta src/shared/  

Componentes:

A- Header: Fondo color negro con el logo que yo subiré y un buscador a la derecha para encontrar alguna canción por el nombre o la banda 

B- Secciones:

1.- Banner de youtube con vinculo directo al canal https://www.youtube.com/@StoriesBehindTheSongs, esta imagen la proporciono yo

2.- Una sección de tags más populares que se alimenta de la base de datos en postgre

3.- Una sección de "Bands More Popular" que mostrará los logos de las bandas que tienen historias hasta ahora

4.- Una sección de "Recent Articles" que se alimenta de la base de datos de postgre. Estas fichas serán un componente reutilizable que muestra las caracteristicas que muestran en /ejemplos/screenshots/ficha.png (muestra 20 resultados al principio pero deberá llevar un botón "VIEW MORE" para cargar otros 20 siguientes)

5.- Una sección de "Most Popular Songs" igualmente alimentado desde la base de datos de postgre y con el diseño reutilizado de la ficha /ejemplos/screenshots/ficha.png (muestra 20 resultados al principio pero deberá llevar un botón "VIEW MORE" para cargar otros 20 siguientes)

Footer: Se agregan secciones como "About Us", "Notice of Privacy", "Contact", y la lista de las Redes Sociales que te puedo proporcionar

Finalmente un liston negro con el siguiente texto "storiesbehindsongs.com is a platform that publishes and stores information from different articles about popular songs, for the sole purpose of entertainment | 2026"

## Estado de implementación

Este proyecto se está construyendo siguiendo specs versionadas en `specs/`. Este bloque se actualiza a medida que avanza el trabajo; refleja el estado real del código, no solo lo planeado.

### SPEC 01 — Fundación Next.js, PostgreSQL y home completo

**Estado: Implementado (19 de 19 pasos completados, 17 de 17 criterios de aceptación verificados)**

Completado:

- Proyecto Next.js 16 (App Router, TypeScript, `src/`, alias `@/*`) + Tailwind CSS 4 + ESLint. `agentRules: false` y `trailingSlash: true` en `next.config.ts`.
- Tokens de diseño en `src/app/globals.css`: fondo negro fijo (`--bg`), texto blanco (`--fg`), gris (`--muted`), rojo de títulos (`--title-red`, muestreado de `ficha.png`).
- PostgreSQL en Railway conectado por `DATABASE_URL` en `.env.local`. Esquema Drizzle en `src/db/schema.ts` (`bands`, `stories`, `tags`, `storyTags`) migrado con `drizzle-kit`.
- `scripts/parse-legacy-sql.ts`: parsea las 10 sentencias `INSERT` del dump legacy (`ejemplos/bd/stories.sql`) → 75 filas, 8 bandas.
- `scripts/normalize-content.ts`: las 6 reglas de normalización de `texto`/`letra` a HTML limpio, con tests unitarios (`node --test`).
- `scripts/seed.ts`: siembra idempotente por `legacyId` → 75 historias, 8 bandas, 51 tags, 0 historias sin tags.
- `scripts/fetch-assets.ts`: descarga logos, portadas, imágenes de cuerpo y los 3 recursos de marca placeholder (`logo.svg`, `eye.svg`, `youtube-banner.webp`, reutilizados del sitio actual según la spec) → 472/472 descargas exitosas.
- `src/db/queries.ts`: `getRecentStories`, `getPopularStories`, `getPopularTags`, `getBands`, `searchStories` (todas con `limit`/`offset`).
- Componentes en `src/shared/`: `ui/StoryCard`, `layout/Header` (con buscador), `layout/Footer` (redes reales + franja legal), `sections/YoutubeBanner`, `sections/PopularTags`, `sections/PopularBands`, `sections/StoryGrid` (con paginación "VIEW MORE").
- `src/app/page.tsx`: home con las 5 secciones en orden. `src/app/api/stories/route.ts` para la paginación.
- `src/app/api/search/route.ts` + `src/app/search/page.tsx`: búsqueda por ILIKE (título, banda, álbum) con estado vacío.
- Páginas placeholder de rutas del footer: `/about`, `/notice-of-privacy`, `/contact` (solo rutas y enlace, sin contenido real — así lo pide la spec).
- **Paso 19**: buscador del header (`src/shared/layout/Header.tsx`) verificado end-to-end: `<form action="/search" method="GET">` → `src/app/search/page.tsx` (lee `q`, llama `searchStories`) → `StoryGrid` pagina siguientes resultados contra `/api/search/?q=...`. Metadatos SEO del home añadidos en `src/app/page.tsx`: `title`, `description`, `alternates.canonical`, Open Graph (con `youtube-banner.webp`) y JSON-LD `WebSite` con `potentialAction` `SearchAction` apuntando a `/search/?q={search_term_string}`.
- Commit `1609f5b` en la rama `spec-01-fundacion-next-postgres-home`: 502 archivos (schema/queries/scripts, componentes de `src/shared/`, rutas API, páginas placeholder y todos los assets descargados en `public/`).

Verificación final (17 de 17 criterios de `specs/01-fundacion-next-postgres-home.md` pasan):

- Build de producción sin errores ni avisos de TypeScript; conteos 75/8/51 en BD; 0 filas con `::` o `=*` sin convertir; `legacyId` 77 → `polly`/`nirvana`; `friend-fake.webp` y los 389 `.webp` de `public/stories/` presentes; las cinco secciones del home en orden; Recent Articles 20→40 con VIEW MORE; Most Popular Songs encabezado por *We Are the World* (mayor `views`); búsqueda de «polly» con resultado y de «zzzz» con estado vacío; «Popular Tags» encabezado por *based on real events*; los 8 logos de bandas sirviendo desde `public/bands/`; texto 100% en inglés; línea legal del footer exacta.
- Lighthouse en el home (modo escritorio, `npx lighthouse@12`): Performance 92, Accessibility 100, SEO 100.

Pendiente:

- Merge de la rama `spec-01-fundacion-next-postgres-home` a `main` (pendiente de tu autorización explícita).

### SPEC 02 — Página de historia `/read/[band]/[song]/`

**Estado: Implementado (14 de 14 pasos completados, 18 de 18 criterios de aceptación verificados)**

Completado:

- `stories.publishedAt` (`timestamptz`, `NOT NULL DEFAULT now()`) con migración `drizzle/0001_add_published_at.sql`. `scripts/seed.ts` la fija solo en el insert inicial (idempotente); las 75 historias comparten la fecha de migración (2026-09-18).
- `src/db/queries.ts`: `getStoryBySlugs`, `getRelatedStories`, `getAllStorySlugs` y `excludeId` opcional en `getPopularStories`. Tipo `StoryDetail`.
- `src/app/read/[band]/[song]/page.tsx`: pre-renderizada estática (75 páginas con `generateStaticParams`), `notFound()` para slugs inexistentes, `generateMetadata` y los 3 JSON-LD. Fondo `#efefef` solo dentro de esta ruta; Header y Footer negros no cambian.
- Orden de la página: Breadcrumb → StoryHero (título, banda, subtítulo, fecha, vistas, logo + álbum, iframe de YouTube, tags) → YoutubeBanner → StoryBody → StoryLyrics (`#lyrics`) → StoryFaq → MostPopularStories → RelatedSongs.
- Componentes nuevos en `src/shared/`: `ui/Breadcrumb`, `ui/StoryCardGrid`, `sections/StoryHero`, `StoryBody`, `StoryLyrics`, `StoryFaq` (exporta `buildFaqEntries`), `MostPopularStories`, `RelatedSongs`.
- `src/lib/story-seo.ts`: metadatos (title `{Song} by {Band}`, canonical, Open Graph `article`) y JSON-LD `BreadcrumbList`, `BlogPosting` y `FAQPage` (la 4.ª respuesta usa `stories.lyrics` normalizado, no `faqs.lyrics`).
- Decisiones: `dateModified` = `datePublished` (no hay fecha de modificación); `description` sale de `subtitle` (≤160 caracteres) o `faqs.meaning`; sin pestaña «TRANSLATED»; `views` no se incrementa por visita (superado por SPEC 12: ahora se incrementa en cada carga de `/read/`).

Verificación final (18 de 18 criterios de `specs/02-pagina-historia-read.md` pasan):

- Build sin errores ni avisos de TypeScript, 75 páginas SSG; `/read/nirvana/polly/` responde 200 con título, banda, álbum y subtítulo correctos; fecha igual a `publishedAt`; 30 vistas estáticas tras 3 recargas; `friend-fake.webp` en el cuerpo; 6 estrofas de letra; FAQ con las 4 preguntas; 4 tags sin enlace; «Most Popular Stories» (8) y «Related Songs» (8) sin Polly ni duplicados; logo y nombre enlazan a `/bands/nirvana/`; slugs inexistentes → 404; texto 100% en inglés.
- Lighthouse en `/read/nirvana/polly/` (escritorio, `npx lighthouse@12`): tres corridas con Performance 99, Accessibility 100, SEO 100. Una primera corrida dio Performance 87 (Speed Index 3.4 s), atribuida a ruido.

Pendiente:

- Decidir la incoherencia entre el orden Letra → FAQ y el texto «See the full lyrics below ↓» (ver «Notas de implementación» de la spec).
- Confirmar el JSON-LD con el validador de schema.org (no se pasó) y comparar visualmente contra el sitio original.
- Commit de la SPEC 02 y merge de las ramas `spec-01-fundacion-next-postgres-home` y `spec-02-pagina-historia-read` a `main` (pendiente de tu autorización explícita; la rama 02 sale de la 01).

### SPEC 03 — Página de banda `/bands/[band]/`

**Estado: Implementado (11 de 11 pasos completados, 14 de 15 criterios de aceptación verificados; 1 parcial)**

Completado:

- `bands` con `location`, `countryCode`, `founded`, `genre`, `description` y tabla `albums` (migración `drizzle/0002_add_band_profile_and_albums.sql`).
- `scripts/fetch-band-data.ts`: siembra idempotente desde la API del sitio actual (país traducido a inglés con mapa fijo; 8 bandas, 32 álbumes; no pisa `albums.url`). `scripts/fetch-assets.ts` descarga las banderas a `public/flags/`.
- `src/db/queries.ts`: `getBandBySlug`, `getAlbumsByBand`, `getAllBandSlugs` y filtro `bandSlug` en `getRecentStories` y `getPopularStories`. `/api/stories/` acepta `band`.
- `src/app/bands/[band]/page.tsx` (8 páginas estáticas, `notFound()`, fondo oscuro) con `BandInfo`, `AlbumShelf` (+ `ui/AlbumCover`), dos `StoryGrid` y `PopularBands`, ahora con cada logo enlazado a su banda (también en el home).
- `src/lib/band-seo.ts`: metadatos, canonical, Open Graph y JSON-LD `BreadcrumbList` y `MusicGroup`.
- Decisiones: las portadas de álbum son miniaturas de YouTube enlazadas (`youtubevideo.blog` está caído), con recuadro de respaldo cuando el video ya no existe (5 de 32 hoy); `albums.url` conserva los enlaces caídos hasta que se editen en la base.

Verificación final: build sin errores, 8 páginas de banda, `/bands/nirvana/` con ficha y 5 álbumes, 404 para slugs inexistentes, JSON-LD de 2 niveles, Lighthouse Accessibility y SEO 100 y Performance 100 (4 de 5 corridas; una en frío dio 88).

Pendiente:

- Criterio parcial: «VIEW MORE» de Nirvana. Ninguna banda supera las 20 historias (Nirvana tiene 17), así que el botón no aparece; falta decidir si se reescribe el criterio.
- Elegir el destino de `albums.url` y validar el JSON-LD con schema.org.
- Commit de la SPEC 03 y merge de las ramas 01, 02 y 03 a `main` (pendiente de tu autorización explícita; cada rama sale de la anterior).

### Fuera de alcance de las SPEC 01, 02 y 03 (para specs futuras)

- Página `/videos/[band]/` y shorts → spec futura. (`/bands/[band]/` ya existe desde la SPEC 03.)
- Página de filtrado por tag `/tags/[tag]/` (las pills de tags no llevan a ningún sitio), widget de información de banda (país, bandera), botones «VIEW ONLY VIDEO» / «SHORT VIDEO» y pestaña de letra traducida.
- Compartir en redes (ShareThis) e incremento de `views` por visita.
- Contenido real de About Us, Notice of Privacy y Contact (hoy son placeholders).
- `sitemap.xml`, `robots.txt`, feed RSS → spec posterior (la SPEC 03 pasó a ser la página de banda).
- AdSense, GTM, Meta Pixel, Trustpilot, Google Translate.
- Rutas en español (`/leer/`, `/banda/`).
- Panel de administración (reemplazo de `/plataforma/`).
- Despliegue del front y cambio de DNS del dominio.
- Reemplazo de los 3 recursos de marca placeholder por los definitivos que tú proporciones.


### SPEC 09 — Fuente de la verdad, medición y MCPs por proyecto

**Estado: Implementado y archivado en `specs/implementados/09-fuente-de-la-verdad-medicion-y-mcps.md` (actualizado 2026-12-07)**

- `docs/` es la fuente de la verdad: índice con reglas de precedencia, `estrategia/` (objetivos/KPIs, SEO, AdSense), `medicion/` (inventario, eventos, MCPs) y `operacion/` (runbook).
- `docs/` manda sobre `specs/`; `specs/` manda sobre `CLAUDE.md` y el código. Los secretos no entran en `docs/`.
- Medición condicionada por entorno: GA4 con `@next/third-parties`, GTM opcional (se omite si hay GA4 directo), AdSense con `next/script` y cuatro bloques manuales con carga diferida. Sin variables, no se carga nada.
- SEO: `src/app/sitemap.ts` (214 URLs al cierre de la spec; hoy 249 por índices y álbumes), `src/app/robots.ts`, `/search/` con `noindex` y `public/ads.txt`.
- Eventos: `view_more` y `youtube_banner_click` con `src/lib/analytics.ts`.
- GCP: proyecto `sbs-analytics-mcp` con cuentas de servicio `sbs-gsc` y `sbs-ga`; OpenCode apunta a ellas. Google Ads configurado y deshabilitado (falta developer token).
- Railway: repo vinculado a `stories-behind-songs`; el proxy TCP anterior de Postgres estaba caído y provocaba 500 en `/api/*` y `/search/`. Se recreó (`acela.proxy.rlwy.net:20701`) y se actualizó `DATABASE_URL` del servicio. El build de Railway no resuelve `postgres.railway.internal`, así que usa el proxy público.
- `.env.example` lista GA4, GTM, AdSense, Search Console y Google Ads. Está excluido de `.gitignore` con `!.env.example`.

Pendiente:

- IDs validados el 2026-12-07: propiedad GA4 `443516093` (el `8205413700` era el ID del flujo), medición `G-G0V37QYLQG`, GSC `https://storiesbehindsongs.com/`, AdSense `pub-1429265610923949`. Los MCP de GSC y GA4 ya devuelven datos.
- Railway tenía valores de ejemplo; se alinearon con `.env` sin disparar despliegue. GTM queda vacío para no duplicar page views.
- Modo de anuncios no personalizados implementado como interruptor: `NEXT_PUBLIC_ADSENSE_NPA=true` (off por defecto). Sin CMP, AdSense ya sirve NPA en el EEE.
- **AdSense en producción:** 23 impresiones, 0 clics y MXN 0,41 entre el 2026-12-02 y el 2026-12-06, leídos por el vínculo AdSense–GA4. Cuatro bloques manuales activos con `AdSlot` (display, in-article, in-feed y multiplex) y carga diferida; Auto Ads y anclas se desactivaron el 2026-12-07 y queda esperar la propagación y verificar `/about/`.
- **Dominio:** `storiesbehindsongs.com` sirve el sitio Next desde el 2026-12-07. Las URLs inspeccionadas están indexadas con canónica propia; los 301 legacy responden.
- **CMP:** confirmar en AdSense que el mensaje europeo está publicado y probarlo con una sesión del EEE. La política está en `/notice-of-privacy/`, con botón para reabrir el consentimiento.
- **Sitemaps:** Search Console sigue asociando las URLs a los sitemaps legacy.
  Enviar `/sitemap.xml`, retirar los cuatro antiguos y guardar la captura
  (SPEC 23, archivada en
  `specs/implementados/23-retiro-sitemaps-legacy.md`).
- Google Ads queda pausado (`enabled: false`) hasta tener cuenta y developer token.
- Cargar las variables en Railway y redeployar (las `NEXT_PUBLIC_*` se inyectan en el build).
- Commit y push del código de medición; producción aún corre el commit anterior.

### SPEC 10 — Ajuste visual del header, las fichas y las bandas, y búsqueda en letras y cuerpo

**Estado: Implementado (12 de 12 pasos, 27 de 27 criterios)**

Completado:

- Tipografía: Montserrat 700 con `next/font/google` (variable `--font-montserrat` → `--font-heading`) en los `h2` y en los títulos de ficha; el cuerpo pasa a `Arial, Helvetica, sans-serif`. Se eliminaron Geist y Geist Mono.
- Header: contenedor de 1440 px, logo de 48 px, píldora blanca de 500×44 px con placeholder en mayúsculas itálicas y lupa negra sin botón de texto. Por debajo de `sm`, logo arriba y píldora a todo el ancho.
- `searchStories` busca en título, subtítulo, álbum, banda, letra y cuerpo HTML sin etiquetas, con `ILIKE`, escape de `%`, `_` y `\`, orden `views DESC` y paginación de 20.
- `StoryCard`: portada 4:3, logo de banda en recuadro blanco de 48×40, título Montserrat de 16 px rojo, álbum de 13 px itálico, vistas con ojo alineadas a la derecha y descripción `line-clamp-4`. Ya no existe el badge de texto con la banda.
- `StoryGrid`: línea roja de 2 px, título de 16 px Montserrat, prop opcional `subtitle` y grid de 2/3/4/5 columnas a 1440 px. El home pasa “Latest Song Articles Uploaded” y “Most visited song stories”; banda, tag y búsqueda heredan el encabezado sin subtítulo y quedan dentro de `max-w-6xl`.
- `PopularBands`: icono rojo de 30 px (`public/brand/section-mark.svg`), tiles de 120×100 con borde de 2 px `#efefef` y carrusel horizontal propio por debajo de `sm`. `PopularTags` alineado al contenedor de 1440 px.
- `YoutubeBanner` recibe `priority`: era el elemento LCP y con `loading="lazy"` hundía Performance a 50 con GA4/AdSense activos.

Verificación:

- `npm run build` y `npx tsc --noEmit` sin errores ni avisos de TypeScript.
- Búsqueda: un fragmento de la letra de “Polly” devuelve Polly; una frase que solo está en el cuerpo devuelve Polly; «href» devuelve 0; «zzzz» y la búsqueda vacía muestran el estado vacío; «nirv» devuelve 18 historias; «%» devuelve 1 resultado (escape correcto). Paginación 20/20 sin solapes y en orden de vistas.
- Revisión con navegador headless en `/`, `/bands/nirvana/`, `/tags/dark-song/`, `/search/?q=polly`, `/read/nirvana/polly/` y `/videos/nirvana/polly/` a 390, 768, 1024, 1280 y 1440 px: sin scroll horizontal. Home con 5 fichas por fila a 1440 px y 2 a 390 px; píldora de 500×44; tiles de 120×100; Queen y The Rolling Stones sobre negro.
- Lighthouse de escritorio en `/` con medición activa: Performance 95 y 100 en dos corridas, Accessibility 100 y SEO 100.

Pendiente:

- Merge de la rama `spec-10-ajuste-visual-header-fichas-bandas` a `main` (pendiente de tu autorización explícita).

### SPEC 12 — Contador de visitas en vivo en las fichas de canción

**Estado: Implementado (8 de 8 pasos completados; Lighthouse y Search Console quedan como pendientes)**

Completado:

- `src/db/queries.ts`: `incrementStoryViews(storyId)` con un solo `UPDATE ... SET views = views + 1 ... RETURNING views` (atómico; devuelve `null` si el `id` no existe).
- Orden determinista: `getPopularStories` y `searchStories` pasan a `views DESC, id DESC`; `getRelatedStories` a `count(tags) DESC, views DESC, id DESC`.
- `StoryGrid`: descarta ids ya visibles al recibir «VIEW MORE»; el `offset` avanza con el tamaño crudo de cada respuesta (no con la lista filtrada) y `hasMore` se calcula con ese tamaño.
- `src/app/api/views/route.ts` (nuevo): solo `POST`; valida `{ storyId }` entero > 0 con parseo en `try/catch` (cuerpos vacíos o malformados y `null` → 400); id inexistente → 404; error de base → 500 JSON; éxito → 200 `{ views }` con `Cache-Control: no-store`. Sin autenticación, rate limit, CORS ni filtro de bots.
- `src/shared/ui/StoryViews.tsx` (nuevo): renderiza el entero crudo (sin `toLocaleString`, para evitar mismatch de hidratación), muestra `initialViews` en SSR y hace `POST /api/views/` con `cache: "no-store"` y `keepalive: true`. Un `useRef` guarda el último `storyId` y se asigna **antes** del `fetch`, lo que evita el doble efecto de React en desarrollo; si falla, conserva el valor inicial sin mostrar error.
- `StoryHero`: reemplaza `{story.views}` por `<StoryViews />` dentro del `<span>` existente; icono y estilos intactos.
- ISR `revalidate = 60` en home, `/read/[band]/[song]/`, `/bands/[band]/`, `/tags/[tag]/` y `/videos/[band]/[song]/`.
- `docs/medicion/00-inventario-de-datos.md`: `views` documentado como contador en vivo, anónimo y sin cookies, con sus límites (no-JS, back/forward, bfcache, bots, sin deduplicación) y el coste del update no-HOT.
- `docs/estrategia/01-seo.md`: SSG + ISR de 60 s por instancia, caché del router de 300 s y verificación en Search Console pendiente por el DNS legacy.
- `docs/medicion/01-taxonomia-eventos.md`: corregida la afirmación de que no había contador en vivo; el beacon no emite evento de GA4.

Verificación:

- `npm run build` y `npx tsc --noEmit` sin errores; el build marca las cinco rutas con `Revalidate 1m` y sigue generando las 75 fichas como SSG.
- `POST /api/views/` con `{"storyId":49}` → 200 `{"views":...}` y `Cache-Control: no-store`; `{}`, `null`, cuerpo vacío, JSON malformado, `{"storyId":"abc"}`, `0` y negativo → 400; id inexistente → 404; `GET` → 405; `/api/views` sin barra → 308 (el cliente usa `/api/views/`).
- Chrome headless contra `next start`: cada carga de `/read/michael-jackson/we-are-the-world/` suma 1 y el hero muestra el total nuevo (503 → 504 → dos recargas → 506); `/videos/michael-jackson/we-are-the-world/` no incrementa.
- En `next dev`, un solo montaje suma exactamente 1 pese al doble efecto de React.
- `x-nextjs-stale-time` medido en la ficha: **300 s** (router cache en navegación cliente).
- Sin scroll horizontal a 390, 768, 1024 y 1440 px y sin errores de hidratación en la consola.
- Lighthouse de escritorio en la ficha: Accessibility 100 y SEO 100 (Performance 51 en esa corrida con AdSense/GA activos; no es criterio de esta spec).

Pendiente:

- Merge de `spec-12-contador-visitas-ficha-cancion` a `main` (pendiente de tu autorización explícita; Railway autodespliega `main`).
- Verificación en Search Console cuando el dominio deje de servir el sitio legacy.
- Límite aceptado del `offset`: una historia que cruza el corte entre dos páginas puede quedar fuera (cuadrícula de 39 en lugar de 40), pero nunca se duplica.

### SPEC 14 — Páginas internas de álbum, portadas locales y formulario de administración

**Estado: Implementado (10 de 10 pasos completados)**

Completado:

- `albums` añade `slug` (único por banda), `context`, `cover_data` (`bytea`), `cover_mime` y `updated_at`; `legacy_id` pasa a nullable. Migración `drizzle/0003_album_pages.sql` con backfill de slugs (`nevermind`, `nevermind-2`, …) y los índices `albums_band_slug_unique` y `albums_band_name_idx`.
- `src/lib/album-slug.ts` (`albumSlugify`) y `src/lib/youtube.ts` (`parseYouTubeId`, `normalizeYouTubeUrl`, `normalizeLegacyYouTubeUrl`) con tests en `npm test`.
- `src/lib/album-cover.ts`: firma de bytes JPEG/PNG/WebP/AVIF y pipeline `sharp` (`rotate`, máx. 1200 px, WebP calidad 82, reintento a 75, máximo 1 MiB). Lo usan el formulario y el backfill.
- Consultas nuevas en `src/db/queries.ts`: `coverUrl`, `getAlbumBySlugs`, `getAlbumByBandSlugAndName`, `getAllAlbumSlugs`, `getAllAlbumsForSitemap`, `getBandOptions`, `getAlbumsForAdmin`; `getAlbumsByBand` devuelve `slug`/`coverUrl` y nunca selecciona `cover_data`.
- `GET /media/albums/[id]/cover/` sirve el WebP desde Postgres con `nosniff`, CSP `default-src 'none'` y caché inmutable versionada por `updated_at`; sin portada responde `404`.
- `/albums/[band]/[album]/` (ISR 60 s) con `AlbumDetail`, `AlbumCover` cuadrado, `VideoFacade` (desde la SPEC 22; antes `VideoEmbed`), contexto en párrafos, canonical, Open Graph `music.album`, JSON-LD `MusicAlbum` + `BreadcrumbList`. Si `parseYouTubeId` falla, muestra «This album video is not available yet.» y ningún enlace externo.
- `AlbumShelf` enlaza con `next/link` a la página interna, sin pestaña nueva ni contexto; `StoryHero` acepta `albumHref` y cae a la búsqueda de YouTube para los álbumes que solo existen en `stories.album`.
- Sitemap con las 32 páginas de álbum (`lastModified = updated_at`, prioridad 0.7) y `revalidate = 60`; `robots.txt` añade `Disallow: /admin/`.
- `/admin/albums/` (`force-dynamic`, `noindex, nofollow, noarchive`) con Basic Auth en `src/proxy.ts` (`ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD`, fail closed `503`), CSRF (`X-Admin-Request: 1` + `Origin`), formulario cliente por banda y `POST /api/admin/albums/` transaccional con validación completa, slugs inmutables al editar y `revalidatePath` de banda, álbum y sitemap.
- `scripts/migrate-albums.ts` idempotente: convierte URLs legacy y descarga/procesa portadas; distingue fallo permanente de transitorio. `scripts/fetch-band-data.ts` calcula slug único, normaliza la URL al insertar y en `onConflictDoUpdate` solo actualiza `name` y `releaseDate`.
- `.env.example`, `docs/operacion/02-formulario-albumes.md`, `docs/README.md`, `docs/estrategia/01-seo.md` y `package.json` (`sharp` directo y script `test`) actualizados.

Migración ejecutada sobre la base actual:

- **32/32 URLs** legacy convertidas a `https://www.youtube.com/watch?v={id}` desde el path (0 pendientes).
- **27 portadas** descargadas y guardadas como WebP (~452 kB en total). **5 álbumes** con video eliminado (`404`) quedan con `cover_path = ''` y placeholder local: In Utero, The Spaghetti Incident, Beggars Banquet, Dangerous y Hot Space.
- Segunda ejecución sin cambios (idempotente).

Pasos de despliegue pendientes:

- Aplicar `npx drizzle-kit migrate` en la base destino antes de desplegar el código; un entorno nuevo o restaurado sin `drizzle/0003_album_pages.sql` falla en todas las consultas de álbumes.
- Definir `ALBUM_ADMIN_USER` y `ALBUM_ADMIN_PASSWORD` en Railway antes de desplegar; sin ellas `/admin/albums/` y `/api/admin/albums/` responden `503`.
- Ejecutar `npx tsx scripts/migrate-albums.ts` después de cada `scripts/fetch-band-data.ts` para procesar los álbumes legacy nuevos.
- Revisar manualmente los IDs convertidos desde `youtubevideo.blog` y corregir desde el formulario los que no correspondan al álbum.
- Completar el `context` de los 32 álbumes desde el formulario; las páginas ya están indexadas con portada, año, banda y video.
- Merge de `spec-14-album-pages` a `main` (pendiente de autorización explícita; Railway autodespliega `main`).

### SPEC 15 — Mis favoritos con cookie, botón flotante y reproductor embebido

**Estado: Implementado (6 de 6 pasos completados)**

Completado:

- `src/lib/favorites.ts`: tipo `Favorite`, helpers puros (`songNameFromTitle`, `albumName`, `albumYear`, `favoriteKey`), validación de slugs/`youtubeId`/`coverPath`, encode/decode versionado y límite doble de 20 favoritos o 3 800 bytes codificados.
- `src/lib/favorites-cookie.ts`: lectura/escritura de `sbs_favorites` con caché por valor, `Path=/`, `Max-Age=31536000`, `SameSite=Lax` y `Secure` en HTTPS. Borra la cookie al quedar vacía, verifica la escritura y emite `sbs:favorites-changed` para sincronizar los componentes del layout.
- `src/shared/favorites/`: `FavoriteButton` (Add/Remove con `aria-pressed`), `FavoritesFab` (48×48 px, primer botón de `FloatingActions` desde la SPEC 28, oculto en `/favorites/` y `/admin/`), `FavoriteCard`, `FavoritePlayer` (iframe único con `?autoplay=1` solo tras pulsar la portada), `FavoritesView`, `StarIcon` y el hook `useFavorites` con `useSyncExternalStore`.
- `src/app/favorites/page.tsx`: página estática `noindex, nofollow, noarchive`, fuera del sitemap y de `robots.txt` (rastreable para que el `noindex` se aplique); lista, reproductor, Remove por tarjeta, Clear all con confirmación y gestión de foco.
- `StoryHero` recibe `albumSlug`, construye el favorito y coloca el botón junto a **View Only Video**; `src/app/read/[band]/[song]/page.tsx` pasa `albumSlug` desde la resolución de álbum de la SPEC 14.
- `src/app/layout.tsx` monta `FloatingActions` (SPEC 28), que agrupa favoritos, idioma, campana y volver arriba.
- `src/app/notice-of-privacy/page.tsx`: fila y párrafo para `sbs_favorites`, con `LAST_UPDATED` separado de `EFFECTIVE_DATE`.
- `docs/medicion/01-taxonomia-eventos.md`: eventos `add_to_favorites`, `remove_from_favorites` y `open_favorites` con `source` y `total`.
- `package.json` incluye `src/lib/favorites.test.ts` en `npm test`.

Verificación:

- `npm run build`, `npx tsc --noEmit`, `npm run lint` (solo warnings preexistentes) y `npm test` (23/23) sin errores.
- Chrome headless contra `next start`: el botón aparece junto a **View Only Video**; Add crea la cookie con `Path=/`, `SameSite=Lax`, sin `HttpOnly`, un año de vigencia y ~275 bytes por favorito; recargar mantiene **Remove from my favorites**; el FAB mide 48×48 px en `bottom-[128px] right-4`.
- `/favorites/` muestra las tarjetas del más reciente al más antiguo, con enlaces `/read/{band}/{song}/` y `/albums/{band}/{album}/`; no hay iframe hasta pulsar una portada y luego solo uno con `autoplay=1`; Remove mueve el foco al siguiente Remove y Clear all lo mueve a **Browse stories**; la confirmación enfoca **Yes, clear all** y Cancelar devuelve el foco a **Clear all**.
- La cookie se borra al vaciar la lista. El HTML sin JS muestra el estado vacío con el aviso `<noscript>`; el sitemap no incluye `/favorites/` y `robots.txt` no la bloquea.
- Con `document.cookie` bloqueado, el botón muestra «Your browser is blocking cookies…» y no cambia de estado. Con 20 favoritos, el alta 21 muestra «Your favorites list is full…» y la cookie conserva sus 20 ítems.
- Lighthouse de escritorio: Accessibility 100 en `/favorites/`; Accessibility 100 y SEO 100 en `/read/nirvana/something-in-the-way/`.

Pendiente:

- Commit de los cambios de la SPEC 15 y merge de `spec-14-album-pages` a `main` (pendiente de autorización explícita; la SPEC 15 se implementó en la rama actual por indicación del usuario).

### SPEC 17 (parcial) — Autoría, bio y entidad del autor

**Estado: Implementado (solo la sección de autoría; el resto de la SPEC 17 sigue en Borrador)**

> Nota: las specs se reestructuraron tras el grilling del 2026-12-03. **SPEC 16 quedó invalidada**: el DNS lo ejecuta Hospedalia y el repo ya está en Railway. Su parte vigente (301 legacy, verificación y línea base) pasó a la **SPEC 17, Fase 0**. **SPEC 17** = Fase 0 + plataforma SEO/IA; **SPEC 18** = contenido editorial por lotes. La autoría forma parte de la SPEC 17 y ya está implementada.

Completado:

- `src/lib/site.ts`: `SITE_NAME` y `SOCIAL_LINKS` como única fuente de las redes; `Footer` compone sus dos filas desde ahí y mantiene sus iconos.
- `src/lib/author.ts`: `AUTHOR` (Jesus Peralta, `Founder & Editor`), bio en inglés de dos frases, `sameAs` vacío, `knowsAbout`, `AUTHOR_PATH` y `AUTHOR_ID`; `authorInitials` y los constructores `buildPersonJsonLd` / `buildProfilePageJsonLd`.
- `src/lib/organization.ts`: `Organization` con `@id`, logo, `sameAs` a las 9 redes y `founder` apuntando al `Person`; se emite en `src/app/layout.tsx` en todas las páginas.
- `src/app/author/[slug]/page.tsx`: página estática `/author/jesus-peralta/` con avatar de iniciales, bio, 9 redes, las 12 historias más recientes y JSON-LD `BreadcrumbList` + `Person` + `ProfilePage`. Un slug desconocido da 404.
- `StoryHero`: firma **By Jesus Peralta** enlazada a la página de autor.
- `buildBlogPostingJsonLd`: `author` (`Person` con `@id` y `url`), `publisher` (`@id` de `Organization`), `inLanguage: "en"` e `isAccessibleForFree: true`.
- `src/lib/json-ld.ts`: `jsonLdString` extraído; `story-seo.ts` lo reexporta para no tocar los imports existentes.
- `sitemap.xml`: incluye `/author/jesus-peralta/`.
- `src/lib/author.test.ts` añadido a `npm test` (28 pruebas en total).
- `docs/estrategia/01-seo.md` y `docs/README.md` actualizados con la autoría implementada.

Verificación:

- `npm run build`, `npx tsc --noEmit`, `npm run lint` (0 errores, 4 warnings preexistentes) y `npm test` (28/28) sin errores.
- Contra `next start`: `/author/jesus-peralta/` 200 con título, bio, iniciales `JP` y JSON-LD `Person`/`ProfilePage`; `/author/nadie/` 404; la ficha muestra la firma enlazada; `BlogPosting` incluye autor y publisher; el home emite `Organization` con `founder` y 9 `sameAs`; el sitemap incluye la URL.

Pendiente:

- Foto y credenciales quedan como campos opcionales vacíos por decisión del usuario.
- `Person.sameAs` queda vacío: los perfiles del footer son de marca y viven solo en `Organization.sameAs`.
- El byline muestra **By Jesus Peralta** con la fecha de publicación al lado; la etiqueta **Updated** sigue pendiente aunque `BlogPosting.dateModified` ya usa `content_updated_at`.
- El resto de la SPEC 17 (hechos, índices, álbumes, `llms.txt`, feed y medición de IA) está implementado; ver el bloque siguiente.
- La SPEC 18 tiene el lote 1 en medición y el lote 2 preparado (6 JSON, sin aplicar); los lotes 3–4 y el cierre de la medición siguen pendientes.
- Commit de estos cambios (la rama actual es `main`).

### SPEC 17 (parcial) — Fase 0: 301 de URLs clásicas

**Estado: Implementado y verificado en local; pendiente commit/push y verificación en el dominio**

- `src/lib/legacy-redirects.ts`: mapa por patrón de 16 reglas (`/bandas/`, `/banda/*.php`, `/leer/`, `/videoclip/`, `/es/`, `/en/`, estáticas, sitemaps, feed and plataforma). `/read/` y `/videos/` no se tocan.
- `src/lib/legacy-redirects.test.ts` añadido a `npm test` (45 pruebas en total).
- `next.config.ts`: `redirects()` con `statusCode: 301`; las fuentes terminan en `/` para no encadenar un 308 por `trailingSlash`.
- `scripts/verify-migration.ts`: matriz de 301 + query + rutas 200 + 404 real, sin seguir redirects.
- `docs/estrategia/05-linea-base-urls-clasicas.md`: baseline de GSC de las URLs clásicas y plan de comparación a 28/90 días.
- `docs/README.md`: indexa el documento.

Verificación:

- `npm test` 45/45; `npx tsc --noEmit` sin errores; `npm run build` 258 páginas; `npm run lint` 0 errores y 4 warnings preexistentes.
- `npx tsx scripts/verify-migration.ts --base http://localhost:3000`: 25/25 PASS, incluido `/bandas/nirvana/?utm=x` → `/bands/nirvana/?utm=x` y un solo salto en `/en/*`.
- `/read/nirvana/polly/` y `/videos/nirvana/polly/` responden 200; `/esta-ruta-no-existe/` responde 404.

Pendiente:

- Commit y push para que Railway despliegue antes del cambio de DNS de Hospedalia.
- Verificar en el dominio después del cambio: 301, `www`/`http`, sitemap y GSC.
- `/es/` y `/en/` responden 301 a `/` según
  `docs/estrategia/03-idioma-espanol.md` (solo inglés por ahora); `/leer/` y
  `/videoclip/` mapean a `/read/` y `/videos/` cuando el slug existe.

### SPEC 17 (continuación) — Índices, agentes de IA y álbumes

**Estado: Implementado y verificado en local (2026-12-03); pendiente commit/push**

Completado:

- `src/app/bands/page.tsx` y `src/app/videos/page.tsx`: índices con
  `CollectionPage` + `ItemList`, `generateMetadata`, migas visibles y
  `revalidate = 60`. `/videos/` agrupa las 75 páginas por banda.
- `src/lib/index-seo.ts`: metadatos, breadcrumbs y JSON-LD de ambos índices.
- `src/db/queries.ts`: `getBandsIndex`, `getVideoIndex`, `getTopTagsByBand`,
  `getOtherStoriesByBand`, `getStoriesByAlbum`, `getRecentStoriesForFeed`,
  `getStoriesForLlms` y `getAlbumsForLlms`.
- `src/app/bands/[band]/page.tsx`: migas Home › Bands › banda y bloque de 3–5
  tags principales. `buildBandBreadcrumbJsonLd` incluye `/bands/`.
- `src/shared/sections/StoryContextLinks.tsx`: bloque **More stories from
  {band}** con 3 enlaces después del cuerpo; no sustituye a Related Songs.
- Footer y «Bands More Popular» enlazan a `/bands/` y `/videos/`; el sitemap
  incluye ambos índices.
- `src/app/llms.txt/route.ts`: `text/plain`, `revalidate = 3600`, resumen,
  política editorial, 8 bandas, 32 álbumes y 75 historias con URL absoluta.
  Con `trailingSlash: true`, `/llms.txt` responde 200 y `/llms.txt/` redirige
  308 a `/llms.txt`; no hizo falta rewrite.
- `src/app/feed.xml/route.ts`: RSS 2.0, 30 historias, solo extracto,
  `application/rss+xml`; `/feed.xml` 200 y `/feed.xml/` 308 al archivo.
  `legacy-redirects.ts` envía `/feed/rss.xml` a `/feed.xml`.
- `src/app/robots.ts`: permite OAI-SearchBot, ChatGPT-User, Claude-SearchBot,
  Claude-User, PerplexityBot, Bingbot y DuckDuckBot; bloquea GPTBot, ClaudeBot,
  Google-Extended, Applebot-Extended y CCBot; conserva `*` con `/api/`,
  `/search/` y `/admin/`.
- `src/lib/ai-referrals.ts` + `src/lib/ai-referrals.test.ts`: mapa de hosts por
  familia y `other`; 5 pruebas añadidas a `npm test`.
- `src/shared/analytics/AiReferralTracker.tsx`: emite `ai_referral` con
  `source` y `landing_path`, reintenta mientras GA4 carga y no crea cookies.
  Montado en `layout.tsx`.
- Admin de álbumes: `AlbumForm` edita fuentes como `Label | https://…`,
  valida 1–6 URLs `https` en cliente y servidor (`parseAlbumSources`) y avisa
  si el contexto tiene menos de 150 palabras o faltan fuentes sin bloquear.
- `getStoriesByAlbum` normaliza el año final de `stories.album`; la página de
  álbum muestra **Stories from this album** (30/32) o **More stories from
  {band}** en *The Spaghetti Incident* y *Off The Wall*. `MusicAlbum` añade
  `@id`, `url`, `image`, `description` y referencia el `@id` del `MusicGroup`.
- `StoryBody` estiliza `h2` y enlaces de los cuerpos editoriales.
- Runbook de verificación: `docs/operacion/05-indices-y-capa-ia.md`.

Verificación:

- `npx tsc --noEmit`, `npm run lint` (0 errores, 4 warnings preexistentes) y
  `npm test` (76/76).
- Contra `next dev`: `/bands/` 200, `/videos/` 200, `/llms.txt` 200
  (`text/plain`, 115 enlaces = 8 + 32 + 75), `/feed.xml` 200
  (`application/rss+xml`, 30 `<item>`), `/robots.txt` con los grupos correctos.
- `getStoriesByAlbum` devuelve 30/32 álbumes con historias; los 2 restantes
  muestran el fallback de banda.

Pendiente:

- Commit y push; verificar los índices y el feed en el dominio.
- `albums.sources` implementado pero vacío en los 32 álbumes.
- Cloudflare: si el DNS final sigue ahí, desactivar «Block AI bots» y Bot Fight
  Mode para los crawlers de recuperación y probar con user-agent real.

### SPEC 18 — Lote 1 aplicado; lotes 2, 3 y 4 preparados

**Estado: Lote 1 en medición (2026-12-04 → 2026-12-31); lote 2 listo en `stories/` y lotes 3–4 listos en `drafts/`, sin aplicar**

- JSONs del lote 1 en `content/seo/stories/`: `guns-n-roses/patience`,
  `guns-n-roses/estranged`, `guns-n-roses/dont-cry`,
  `michael-jackson/we-are-the-world` y `pearl-jam/better-man`.
- Cada ficha del lote 1: `seoTitle` 43–47 caracteres, `seoDescription` 131–142,
  cuerpo de 621–716 palabras, FAQ de 4 respuestas (40–51 palabras), `factSheet`
  con dos o tres fuentes `https` verificadas 200 y 2–3 enlaces internos
  contextuales.
- Baseline del lote 1 exportado de GSC (2026-11-01 → 2026-11-30) y anotado por
  URL en `docs/estrategia/04-experimentos-contenido.md`: 4 clics, 1.104
  impresiones, CTR 0,36 % y posición media ponderada 22,3 para las 5 fichas.
- `scripts/apply-seo-content.ts` incorpora `--restore <stories.json>`: dry-run
  por defecto, `--apply` para escribir, backup previo del estado actual y
  actualización del manifiesto. Probado contra el backup del lote 1.
- Lote 2 preparado (6 JSON, sin aplicar): `the-rolling-stones/gimme-shelter`,
  `the-beatles/let-it-be`, `pearl-jam/rearviewmirror`,
  `led-zeppelin/kashmir`, `the-beatles/i-want-to-hold-your-hand` y
  `michael-jackson/smooth-criminal` (sexta por 63 impresiones en GSC).
  Cuerpos de 627–801 palabras, títulos de 40–52, descripciones de 130–139, 3
  enlaces internos y `factSheet` con 3–4 fuentes verificadas 200.
- Lote 3 preparado en `content/seo/drafts/lote-3/` (6 JSON, fuera de
  `content:apply`): `i-just-cant-stop-loving-you`, `here-comes-the-sun`,
  `black-dog`, `jumpin-jack-flash`, `knockin-on-heavens-door` y `aneurysm`.
  Cuerpos de 631–679 palabras, títulos de 47–52, descripciones de 128–140, 3
  enlaces internos y 3 fuentes por ficha (18 URLs verificadas 200).
- Lote 4 preparado en `content/seo/drafts/lote-4/` (5 JSON): `thriller`,
  `love-me-do`, `i-cant-get-no-satisfaction`, `territorial-pissings` y `black`.
  Cuerpos de 601–637 palabras, títulos de 40–52, descripciones de 123–146, 3
  enlaces internos y 3 fuentes por ficha (15 URLs verificadas 200). Con esto,
  las 22 fichas de la spec tienen contenido final.
- El directorio `content/seo/drafts/` no lo lee el pipeline; evita que un
  `--apply` aplique dos lotes a la vez.
- `npm run content:apply` (dry-run) muestra 6 `update` y ningún `conflict`; la
  base sigue con 5 fichas aplicadas. `npm run content:audit`: 75 historias, 5
  con `seoTitle` y `factSheet`, media de 370 palabras.
- Registro y regla de reversión en
  `docs/estrategia/04-experimentos-contenido.md`; procedimiento en
  `docs/operacion/04-contenido-editorial-lotes.md`.
- Criterio de lote: no se aplica el lote 2 hasta cerrar la ventana
  2026-12-04 → 2026-12-31, revisar hechos/fuentes con el lead y exportar el
  baseline por URL de las 6 fichas (ventana 2026-12-04 → 2026-12-31).
- **Cambios de plataforma (2026-12-07):** la SPEC 22 aplicó fachada de YouTube,
  anuncios manuales y portada optimizada dentro de la ventana del lote 1. La
  decisión sigue con CTR/posición de GSC; engagement y CWV de esta ventana no se
  comparan. Verificación del 2026-12-07: 6 `update`/0 `conflict`, 19/19 fuentes
  del lote 2, 65/65 enlaces internos, 5 fichas en BD y
  `lint`/`tsc`/`test`/`build`/`audit --strict` en verde.
- `albums.sources` tiene ya una entrada de **Wikipedia en español** en los 32
  álbumes. La SPEC 18 acepta esa fuente terciaria como mínimo; las **64
  entradas** (2 por álbum, una primaria) de
  `docs/operacion/06-fuentes-albumes.md` quedan como mejora opcional.
- Los **32 álbumes** tienen contexto (≥ 150 palabras) desde el 2026-12-04,
  incluidos *Bleach* y *Nevermind*. `npm run content:audit -- --strict` cierra
  en verde (32/32).

### SPEC 19 — Portadas de álbum automáticas desde Deezer

**Estado: Implementado y ejecutado (2026-12-03)**

Rama: `spec-19-portadas-spotify` (el nombre de la rama conserva el proveedor
inicial). El catálogo actual tiene 32 álbumes: 4 sin portada, 24 por debajo de
640 px y 4 de 1000/1200 px que se conservan.

Completado:

- `src/lib/album-match.ts`: normalización (`NFD`, sin tildes ni puntuación),
  puntuación con base 40 + título (50/35/20) + año (10/5/2) + tipo
  (album +5, compilation −5, single −40), rechazo de karaoke/tribute/
  instrumental/cover/live/remix, −3 por palabras de edición (`deluxe`,
  `remaster`, `remastered`, `anniversary`, `edition`, `mix`), umbral 70, margen
  10 y desempate por año → fecha → tipo → menos palabras de edición → título
  más corto. Una variante de edición del mismo título no se declara ambigua.
- `src/lib/album-match.test.ts`: 14 pruebas; añadido a `npm test`.
- `scripts/fetch-album-covers.ts`: Deezer sin credenciales. Busca artista
  (coincidencia normalizada exacta), lista sus álbumes paginando `next`,
  respaldo con `/search/album`, overrides vía `/album/{id}`, descarga
  `cover_xl` (1000×1000) con validación (2 MiB, firma, ≥ 300×300),
  `processAlbumCover`, backup WebP + `manifest.json`, `--restore`, `--dry-run`,
  `--replace-below=<px>`, `--force`, `--only` y `--help`. Informe con `SAVE`,
  `REPLACE`, `SKIP`, `MISS`, `AMBIGUOUS`, `RESTORE` y `ERROR`.
- `scripts/album-overrides.json`: excepción de *We Are the World* al single de
  1985 de U.S.A. For Africa (`https://www.deezer.com/album/1017305`).
- `.env.example` sin variables de Spotify; no hay credenciales nuevas.
  `package.json` con `"covers:fetch": "tsx scripts/fetch-album-covers.ts"`.
- `docs/operacion/03-portadas-album.md` (por qué Deezer, uso, modos,
  emparejamiento, overrides, backup/restore, verificación y derechos),
  enlazado desde `docs/README.md`; `specs/18-contenido-editorial-seo.md`
  registra la excepción y la mejora de resolución; la SPEC 19 queda archivada
  en `specs/implementados/19-portadas-album-automaticas.md`.

Verificación:

- `npm test` (48/48), `npx tsc --noEmit`, `npm run lint` (0 errores) y
  `npm run build` sin errores.
- `npm run covers:fetch -- --replace-below=640 --dry-run`:
  **4 SAVE + 24 REPLACE + 4 SKIP (>=640), 0 MISS, 0 AMBIGUOUS, 0 ERROR**.
  *We Are the World* sale por override con score 100.
- Conteo real en Postgres: 32 álbumes, 4 sin portada, 24 con ancho < 640 px y 4
  con 1000/1200 px.

Ejecución real (2026-12-03):

- `npm run covers:fetch -- --replace-below=640`: **4 SAVE + 24 REPLACE + 4
  SKIP, 0 MISS, 0 AMBIGUOUS, 0 ERROR**.
- Backup completo en `scripts/.backups/album-covers-20261203-165339/` (24
  WebP + `manifest.json`); las 4 faltantes no entran.
- Base: **32 álbumes, 0 sin portada**, todos `image/webp`. Dimensiones:
  **30 a 1000×1000 y 2 a 1200×1200**; las 4 de GNR se conservan
  (*Appetite* 1000, *UYI II* 1000, *GNR Lies* 1200, *UYI I* 1200).
- Backup/restore probado en `queen/the-game`: 480×360 → 1000×1000 → 480×360.
- HTTP: `/media/albums/{24,29,2,3,31}/cover/` responde `200`, `image/webp`,
  `nosniff` y caché inmutable. Las páginas de *Dangerous*, *In Utero*,
  *Hot Space*, *Beggars Banquet*, *Nevermind* y *The Game* apuntan a su
  `/media/albums/{id}/cover/`.
- `docs/README.md` actualizado a 32 portadas / 0 placeholders.

Pendiente:

- Nada. El trabajo está en `main` y la spec archivada en
  `specs/implementados/19-portadas-album-automaticas.md`.

### SPEC 21 — PWA instalable y lectura offline

**Estado: Implementado (2026-12-04, rama `spec-21-pwa-instalable-lectura-offline`)**

- `src/app/manifest.ts` con `short_name: Stories`, `start_url` y `scope` en `/`,
  `display: standalone`, iconos 192/512 any y maskable. `metadata` y `viewport`
  en `src/app/layout.tsx` añaden `appleWebApp`, `formatDetection`, iconos y
  `themeColor`.
- Iconos generados desde `public/brand/logoSBS.png` con
  `npm run icons:pwa` (`scripts/generate-pwa-icons.ts`): `public/icons/*.png` y
  `public/apple-touch-icon.png`. Los `any` conservan transparencia; los maskable
  y el apple touch usan fondo blanco para que el círculo se vea completo.
- Service worker con `@serwist/turbopack` en `/serwist/sw.js`, `SerwistProvider`
  en el layout y route handler en `src/app/serwist/[path]/route.ts`. Estrategias:
  `NetworkFirst` para documentos y RSC, `CacheFirst` para JS/CSS/fuentes,
  `StaleWhileRevalidate` para imágenes y `NetworkOnly` para cross-origin,
  `/api/`, `/admin/` y `/search/`.
- La home no está en el precache: se calienta en `sbs-pages-<revision>` en el
  `install`. Solo se versionan páginas/RSC; imágenes, fuentes, JS y misc se
  conservan entre deploys.
- `/offline/` estática (`force-static`, `noindex`), `OfflineBanner`,
  `PwaInstall` con captura temprana de `beforeinstallprompt`, `PwaUpdatePrompt`
  con `skipWaiting: false` y `PwaLaunchTracker`.
- `trackEvent` encola en `window.dataLayer` si GA4 aún no cargó. Eventos:
  `pwa_install_available`, `pwa_install_prompt`, `pwa_installed`, `pwa_launch`.
- Reversión con `PWA_KILL_SWITCH=true`: `src/sw-kill.ts` limpia cachés y se
  desregistra. Runbook en `docs/operacion/07-pwa.md`.
- `src/lib/pwa.test.ts` valida manifest e iconos; añadido a `npm test`.
- `robots.ts` excluye `/offline/` y `/serwist/`; `next.config.ts` sirve
  `/serwist/*` con `no-store`, `nosniff` y `noindex`.

### SPEC 22 — Velocidad en las fichas, CMP intacto y señal SEO ordenada

**Estado: Implementado en código (2026-12-07, rama `feature/spec-22-rendimiento-seo`); quedan pasos manuales en AdSense y Search Console**

- MCP de GA4 y Search Console movidos del archivo global al `opencode.jsonc` del
  repo, con nombres `sbs-google-analytics` y `sbs-search-console`. Verificado:
  una sola cuenta y una sola propiedad visibles en cada uno.
- La propiedad GA4 tiene el vínculo con AdSense: `publisherAdImpressions`,
  `publisherAdClicks` y `totalAdRevenue` se consultan por el mismo MCP. Al
  2026-12-07: 23 impresiones, 0 clics, MXN 0,41 desde el 2026-12-02.
- Línea base de rendimiento en producción (Lighthouse 12 móvil): ficha
  `/read/guns-n-roses/patience/` Performance 26, LCP 14,2 s (95 % render delay),
  TBT 2.700 ms, 2,26 MB; home Performance 69, LCP 2,6 s.
- Causas medidas: AdSense 2.642 ms de bloqueo, YouTube ~1 MB de descarga (su CPU
  no se aisló), GA4 970 ms de bootup y portada de álbum WebP de 262 KB para
  82×62 px.
- El grilling corrigió: el móvil no está infrarrepresentado (36 sesiones
  orgánicas, 20 móvil / 24 escritorio; 388 directas y 26 de `localhost`), las 5
  fichas ya tienen título optimizado, el CMP lo entrega el tag de AdSense y
  `content-visibility` rompería `#lyrics`.
- Plan: fachada de YouTube, desactivar Auto Ads y verificar que `/about/` deja
  de pedir anuncio, `AdSlot` con inicialización por viewport (el cargador de
  AdSense no se toca), portada optimizada, presupuesto en `npm run perf:audit`,
  envío de `/sitemap.xml` y línea base de posición de las 5 fichas sin
  reescribir títulos.

Pendiente:

- Verificar que la desactivación de Auto Ads y anclas (2026-12-07) ya se
  propagó y que `/about/` deja de pedir anuncio; si la petición automática
  persiste, revertir el `push`
  diferido de `AdSlot`.
- Enviar `/sitemap.xml` y retirar los cuatro sitemaps legacy en Search Console
  (procedimiento en `docs/operacion/05-indices-y-capa-ia.md`). El grilling del
  2026-12-07 decidió no construir sitemap de medios: la exposición medida es
  mínima y Google ya detecta imágenes y videos por el HTML y `VideoObject`
  (SPEC 23, archivada en
  `specs/implementados/23-retiro-sitemaps-legacy.md`).
- Documentar las **comparaciones** de GA4 («tráfico válido» y «sin centro de
  datos») y anotar en cada lectura cuál se usó; el vínculo AdSense–GA4 y las
  métricas están en `docs/medicion/04-adsense-ga4-y-trafico-interno.md`. El
  grilling del 2026-12-08 descartó el filtro por IP: no excluye `localhost`
  porque Google ve la IP pública, y no existe filtro de datos por país. Lo
  ejecuta la SPEC 25.
- Medir la mediana de 3 en producción con `npm run perf:audit` después del
  despliegue y anotar el resultado; la decisión a 28 días de las 5 fichas es el
  2027-01-04.

Implementado:

- `src/shared/ui/VideoFacade.tsx` sustituye a `VideoEmbed` en ficha, álbum y
  `/videos/`. El HTML inicial solo lleva la miniatura (`maxresdefault` con
  respaldo `hqdefault`), un enlace real y `aria-label`; el iframe
  `youtube-nocookie.com/embed/{id}?autoplay=1` se inserta al clic (o con
  Espacio) y emite `video_play` (`{ youtube_id, location }`). Lógica pura y
  pruebas en `src/lib/video-facade.ts` y `src/lib/video-facade.test.ts`. **23 de
  75 fichas conservan un `<iframe>` heredado dentro de `body_html`**; se
  corregirán al reaplicar su contenido (SPEC 18), no en esta spec.
- `AdSlot` ya no hace `push({})` al montar: observa el viewport con
  `rootMargin: 200px`, reserva altura y hace un solo `push`. El sitio renderiza
  los cuatro bloques manuales: dos en home (display e in-feed) y dos en ficha
  (in-article y multiplex), con sus `data-ad-slot`; `/about/` no renderiza
  ninguno. El cargador `adsbygoogle.js` y el CMP no cambian.
- `AlbumCover` usa `next/image` sin `unoptimized`; `sizes="82px"` en la ficha
  hace que el navegador elija 96 px (DPR 1) o 256 px (DPR 2) de un srcset de
  32–3840 px. `next.config.ts` fija `images.minimumCacheTTL` a 30 días y declara
  `localPatterns` (Next 16 exige el patrón para el `?v=` de
  `/media/albums/**`). Verificado en local: 96 px → 3,6 KiB, 256 px → 17,8 KiB y
  *self-fetch* a la ruta de Postgres correcto; falta confirmarlo en preview.
- `scripts/perf-audit.mjs` + `npm run perf:audit`: Lighthouse 12 móvil
  simulado, mediana de 3 corridas y fallo (exit 1) fuera de presupuesto. Si una
  métrica no viene en el reporte, falla en vez de asumir 0. Las funciones puras
  se prueban en `scripts/perf-audit.test.mjs`.
- De las 368 imágenes servidas en `body_html` de las 75 fichas, 367 tienen
  `alt`, `width`, `height` y `loading`; queda un `<img />` vacío en
  `pearl-jam/daughter`. `scripts/normalize-content.ts` conserva los atributos.
- `src/lib/story-seo.test.ts` valida los campos obligatorios de `BlogPosting`
  y su `dateModified`; la validación final en Rich Results Test sigue siendo
  manual sobre la URL desplegada.
- Línea base GSC 2026-11-09 → 2026-12-06 documentada en
  `docs/estrategia/01-seo.md`: `patience` 501 impresiones / posición 16,1,
  `we-are-the-world` 314 / 17,8, `estranged` 101 / 35,3, `better-man` 78 / 20,5
  y `smooth-criminal` 68 / 26,1.

### SPEC 23 — Retiro de los sitemaps legacy y limpieza de la señal SEO

**Estado: Documentación y verificación ejecutadas (2026-12-07, rama
`spec-23-retiro-sitemaps-legacy`); la retirada en Search Console queda como paso
manual y la lectura a 28 días es el 2027-01-04. Sin cambios de código.**

- Producción comprobada el 2026-12-07: `/sitemap.xml` 200 (249 URLs),
  `/sitemaps/stories.xml` 301 al nuevo, y `sitemapImg.xml`, `sitemapNews.xml` y
  `sitemapVideo.xml` 404. No se edita `src/app/sitemap.ts`.
- Línea base GSC (MCP, ventana 2026-11-09 → 2026-12-06, lectura 2026-12-07):
  Imagen 84 impresiones / 0 clics (63 desde `/`, 11 desde `/en/`, 2 desde `/es/`
  legacy y 5 en fichas nuevas) y Vídeo 7 / 0, solo desde la URL legacy
  `/videoclip/michael-jackson/we-are-the-world/`; Noticias y Discover en 0. La
  spec anotó 83 de Imagen; la relectura da 84 por la revisión de datos.
- La inspección de `/videos/michael-jackson/we-are-the-world/` sigue asociando
  `sitemapVideo.xml` (último rastreo 2026-11-30) y la ficha `patience` lo lista
  en `referring_urls`; es caché de GSC y debe cambiar tras la retirada y el
  re-rastreo.
- Criterio a 28 días (2027-01-04): Imagen ≥ 83, Vídeo ≥ 7 y al menos 1
  impresión en una URL nueva de `/videos/`. Si Vídeo sigue en 0, la siguiente
  palanca es contenido y enlazado interno, no reabrir un sitemap de medios.
- Documentado en `docs/operacion/05-indices-y-capa-ia.md` (procedimiento,
  estado HTTP, línea base y criterio), `docs/estrategia/01-seo.md`,
  `docs/README.md` y este archivo.

Pendiente manual:

- Enviar `https://storiesbehindsongs.com/sitemap.xml`, retirar los cuatro legacy
  y guardar la captura con solo `/sitemap.xml` en `docs/operacion/`.
- Reinspeccionar `/videos/` y una ficha a los pocos días.
- Leer GSC por tipo de búsqueda el 2027-01-04 y anotar el resultado.

### SPEC 24 — Short por canción para la señal de vídeo

**Estado: Implementado en código (2026-12-08, rama `spec-24-shorts-por-cancion`); pendientes migración/seed en producción y medición a 28 días**

- `stories` añade `short_title`, `short_description`, `short_published_at` y
  `short_duration_seconds` (migración `drizzle/0005_overrated_starbolt.sql`);
  `short_id` se reutiliza y `short_range` no se usa. Una historia es elegible
  solo si los cinco campos están completos.
- `scripts/seed.ts` ya no escribe `short_id` en las actualizaciones: un re-seed
  base no borra los shorts curados. El short pasa a ser propiedad de
  `scripts/seed-shorts.ts` (`npm run shorts:seed`), con validación completa,
  dry-run por defecto, `--apply`, backup en `scripts/.backups/shorts-{timestamp}/`
  y manifiesto. No borra filas ausentes del JSON.
- Inventario manual en `content/shorts/en.json`: 8 canciones de Michael Jackson
  con short principal del canal inglés. `content/shorts/source.json` guarda la
  playlist no listada como procedencia. Sin `YOUTUBE_API_KEY` ni script de
  inventario: la playlist se revisa a mano y no se consulta YouTube en build ni
  en runtime.
- `/videoclip/[band]/[song]/` (ISR 60 s) muestra la fachada vertical, migas,
  `h1` canción, `h2` banda, título/descripción curados, fecha y los botones
  **Read the full story** y **Watch the full video**. `generateStaticParams`
  usa `getAllShortSlugs`; una canción sin short responde `308` a `/videos/` y
  una inexistente `404`.
- `src/lib/short-seo.ts`: `shortPath`, metadatos, `BreadcrumbList` y
  `VideoObject` (`hqdefault` siempre, `duration` ISO 8601, sin `contentUrl`).
  Open Graph `video.other` con `og:video` al embed.
- **VideoFacade** acepta `orientation="portrait"` (`aspect-[9/16]`, máx. 420 px,
  centrado) y `VideoLocation` añade `short_page`. El botón **Read the full
  story** usa `TrackedLinkButton` y emite `short_to_story`
  (`{ youtube_id, band, song, location: "short_page" }`).
- Se retira la regla legacy `/videoclip/:band/:song/` de
  `src/lib/legacy-redirects.ts` y su aserción; si siguiera en `next.config.ts`
  taparía la ruta nueva. `/videos/...` y `StoryHero` enlazan al short solo
  cuando existe. `/sitemap.xml` añade una URL `/videoclip/...` por short
  elegible (prioridad 0.6, `lastModified` del short).
- Pruebas nuevas: `src/lib/shorts.test.ts` (validación del JSON y del
  inventario real) y `src/lib/short-seo.test.ts` (`isoDuration`, metadatos,
  JSON-LD). Ambas en `npm test`. Runbook en
  `docs/operacion/08-shorts-por-cancion.md`.

Pendiente:

- Ejecutar `npx drizzle-kit migrate` y `npm run shorts:seed -- --apply` en la
  base de producción antes de desplegar.
- Verificar las respuestas `200`/`308`/`404`, el sitemap y el Rich Results Test
  sobre la URL desplegada; pedir indexación de una muestra.
- Medir a 28 días: impresiones de Vídeo con `page contains /videoclip/`, al
  menos un `short_to_story` en GA4 y comparación con la línea base de 7
  impresiones (incluido el posible reset de *We Are the World*).

### Medición de YouTube (2026-12-07)

**Estado: Implementado (canales conectados y MCP operativo)**

- Dos canales publican el mismo contenido: `stories` (Stories behind the Songs,
  EN, US, `UCn2pVT9umoWZ8pZxUcsbwXA`, 10.800 subs) y `what-a-show` (What A Show,
  ES, MX, `UCAFDrhBcb7pUWpcx8rDWHDw`, 15.600 subs).
- YouTube Analytics no admite cuentas de servicio: cada canal tiene su cliente
  OAuth en un proyecto distinto y su `refresh_token`. Los archivos viven en
  `~/.config/gcloud/youtube/` con permisos `600`; nunca en el repo.
- `opencode.jsonc` declara `sbs-youtube-analytics` (`~/.local/bin/yt-analytics-mcp`),
  con `list_channels`, `run_report`, `map_videos` y `list_videos`. Es de solo
  lectura y refresca el `access_token` en memoria.
- Línea base 2026-11-09 → 2026-12-06: EN 29.917 vistas / 11.247 minutos /
  40 s por vista; ES 33.952 vistas / 53.250 minutos / 187 s por vista. Los
  Shorts son el 53 % y 52 % de las vistas.
- El sitio recibió **2 sesiones** desde `youtube.com/referral`; el referrer es
  `https://www.youtube.com/` sin ID de video y los enlaces de las descripciones
  no tienen UTM. La atribución por canal exige UTM
  (`utm_campaign=stories-en|what-a-show-es`). Detalle en
  `docs/medicion/03-youtube.md`.
- Ambos proyectos tienen la app OAuth en Testing: la cuenta dueña del canal debe
  estar en **Público → Usuarios de prueba** o el consentimiento devuelve 403.

Pendiente:

- Etiquetar con UTM los 10 videos más vistos de cada canal.
- Separar Shorts de long-form en los reportes de retención.

### SPEC 25 — Adquisición: YouTube, búsqueda y medición

**Estado: Aprobado; Fase 0.3 y 0.6 ejecutadas en datos (2026-12-08). Sin cambios
de código: la Fase 0 y la Fase 1 son operación y consola. La Fase 2 es contenido
editorial.**

- Diagnóstico medido el 2026-12-08: 31 clics y 2.034 impresiones en GSC
  (2026-11-10 → 12-07). La home aporta 24 clics y 305 impresiones; el resto,
  **7 clics con 1.729 impresiones (0,40 %)**. 108 sesiones orgánicas en 90 días
  (83 aterrizan en la home, 77 %) y 1.091 directas; 789 sesiones (64 %) llegan
  de Singapur/China, con 3,25 % de interacción y 0,6 s: bot que aterriza en
  fichas, no en la home. YouTube: 133.986 vistas (EN) + 108.294 (ES) en 90 días
  y solo **11 sesiones** desde `youtube.com/referral` (**0,01 %** de las vistas
  largas).
- El cuello de botella ya no es la posición: en las últimas dos semanas
  `patience` está en 11,9 (261 impresiones, 1 clic) y `we-are-the-world` en 13,2
  (200 impresiones, 0 clics). Es **CTR**. Fase 2 trabaja `subtitle` y metadatos,
  no ranking. **No se toca plantilla ni títulos.**
- Los 15 videos top por canal cubren solo el 41 % (EN) y el 38 % (ES) de las
  vistas, así que las metas se calculan sobre la cobertura etiquetada, no sobre
  las 242.280. La lista real de 30 (formato largo con artículo único) cubre
  **26,4 %**: **37,9 % del EN** y **12,1 % del ES**. La cifra del 38 % del ES
  era del top 15 de todos los formatos; el canal ES concentra sus vistas en
  Shorts y «TOP N» sin artículo único.
- **Ejecución 2026-12-08:** lista de 30 con enlaces UTM y auditoría de
  descripciones en `docs/operacion/10-lista-30-videos.md`; línea base en
  `docs/medicion/05-linea-base-adquisicion.md`. 28/30 videos no incluyen el
  dominio (no tres) y 0/30 usan UTM. La línea base da 2 sesiones desde YouTube
  en 28 días, 470 «tráfico válido» y 255 «sin centro de datos».
- Fases: 0 instrumentación (comparaciones de GA4, sitemap único, piloto de 5
  videos), 1 funnel YouTube → sitio con puerta de piloto a 14 días, 2 CTR de las
  dos fichas y cola larga. La decisión de idioma (2027-03-07), las listas «TOP N»
  y más shorts quedan **fuera** y abren spec propia.
- Correcciones del grilling que cambiaron la spec: el 95 % de sesiones en la
  home era 77 %; «CTR sin marca» es en realidad «páginas distintas de la home»;
  la posición 15–18 era la media de 28 días, no la actual; los 15 videos top no
  cubren el 85 % de las vistas sino ~40 %; GA4 no admite filtro de datos por país
  y el de IP no excluye `localhost`, así que se usan comparaciones guardadas; el
  objetivo de 120 clics/mes no salía de ningún cálculo (queda en 55 a 90 días y
  100 a 180); y la spec no era cerrable porque incluía una decisión del día 180.
- Documentos: `docs/estrategia/07-adquisicion-youtube-y-search.md`,
  `docs/operacion/09-adquisicion-utm.md` y
  `specs/implementados/25-adquisicion-youtube-y-search.md`. Añadida la línea en `specs/TODO.md`
  y alineada la meta de 90 días en `docs/estrategia/00-objetivos-y-kpis.md`.
- El umbral de idioma no se mueve: las consultas en español son ~0,9 % de las
  impresiones y el umbral es 10 %. El canal ES es alcance, no demanda de
  búsqueda.

Pendiente:

- Crear las dos comparaciones en la interfaz de GA4 (documentadas y verificadas)
  y retirar los cuatro sitemaps legacy en Search Console.
- Revisar la lista de 30 con el lead y decidir la excepción de los «TOP N» del
  canal ES y el cambio del puesto 15 de EN por `patience`.
- **Piloto UTM de 5 (3 EN, 2 ES) etiquetado el 2026-12-28** en YouTube Studio:
  enlace UTM del artículo en la descripción y como enlace clicable en la sección
  final del vídeo. Lectura a 14 días el **2027-01-13** (ventana 2026-12-28 →
  2027-01-10; puerta ≥0,1 % sesiones/vista); comentario fijado confirmado en
  ambos canales el 2026-12-28 (reportado por el usuario); CTA en el outro
  pendiente; los 25 restantes solo tras leer el piloto.
- **Enlace de portada con UTM en ambos canales (2026-12-28, reportado por el
  usuario):** `utm_source=youtube&utm_medium=channel&utm_content=channel-links`
  con `utm_campaign=stories-en` (EN) o `what-a-show-es` (ES). Se reporta aparte
  de la métrica puente y de la cobertura de videos; en GA4 se lee por
  `sessionMedium=channel` (puede caer en «Unassigned» en los grupos por
  defecto). Convención y estado en `docs/operacion/09-adquisicion-utm.md`.
- Leer a 28 días en 2027-01-07 contra las metas revisadas.

### SPEC 26 — Notificaciones push manuales para la PWA

**Estado: Implementado en código (2026-12-08, rama
`spec-26-notificaciones-push-manuales`); pendientes migración en producción,
claves VAPID y verificación en Chrome Android/escritorio e iOS**

- Web Push estándar con VAPID y `web-push@4.0.0` (+ `@types/web-push@3.6.4`).
  Migración `drizzle/0006_push_notifications.sql` crea `push_subscriptions`
  (único en `endpoint`, índice activo) y `push_notifications` (único en `tag`).
- `src/lib/push.ts` concentra las reglas puras: destino same-origin o YouTube
  (`m.`, `music.`, `youtu.be`), imagen `https:` o ruta del sitio, UTM que
  conserva query/hash, payload con icono absoluto, validación del endpoint
  contra la lista de servicios push (sufijo con límite de punto), claves de 65
  y 16 bytes, etiqueta `sbs-<8 hex>` y clasificación `success` / `remove` /
  `retry` / `fatal`. Pruebas en `src/lib/push.test.ts` dentro de `npm test`.
- `POST/DELETE /api/push/subscribe` (`runtime = "nodejs"`, `no-store`): cuerpo
  JSON de 4 KB, cabecera `x-push-request: 1`, `Origin` permitido cuando llega,
  upsert por endpoint, `204` idempotente y tope de 5.000 activas (`503`). No
  hay rate limit por IP; se documenta como decisión.
- `src/sw.ts` añade los listeners `push`, `notificationclick` y
  `pushsubscriptionchange` después de `serwist.addEventListeners()`, sin tocar
  cachés ni estrategias. `showNotification` va en `try/catch`; un destino
  externo siempre abre pestaña nueva y uno del sitio enfoca o abre la URL.
- Alta en tres sitios: `PushAlerts` junto a `Install app` en el footer,
  `NotificationBell` (campana flotante, SPEC 28) y `PushAlertsCard` entre
  `StoryBody` y `StoryContextLinks`. Comparten
  `usePushAlerts` (permiso solo tras clic, diálogo nativo, re-sync una vez por
  sesión, `Turn off`). La tarjeta se muestra una vez por sesión y **Not now** la
  oculta para siempre en `localStorage`. iOS sin instalar y Safari macOS fuera de
  modo app no renderizan el alta; el diálogo de `PwaInstall` menciona los avisos.
- `scripts/send-push.ts` (`npm run push:send`) es el único punto de envío:
  dry-run por defecto con base y número de suscriptores, `--send` condicionado a
  `PUSH_SEND_ENABLED=true`, `--list`, `--history`, `--disable <id>` y
  `--only <ids>`. Concurrencia 10, `TTL` 24 h, `timeout` 10 s; `404/410`
  desactiva, `429/5xx` cuenta fallo y desactiva a los 5, `400/401/403` aborta
  sin tocar `failure_count` y sale con código 1. `--image` es obligatorio salvo
  `--no-image`.
- Medición: `push_alerts_available`, `push_permission_result`,
  `push_subscribed`, `push_unsubscribed`, `push_alert_dismissed` y `push_open`
  (una vez por etiqueta y sesión con `utm_content` saneado). Un destino de
  YouTube no genera `push_open`; es un límite documentado.
- Documentación: runbook `docs/operacion/10-notificaciones-push.md`, taxonomía
  actualizada, `/notice-of-privacy/` con sección **Notifications** y
  `.env.example` con las cinco variables.

Pendiente:

- Generar el par VAPID, guardar la privada solo en `.env` y la pública en
  Railway; poner `NEXT_PUBLIC_PUSH_ENABLED=true`.
- Aplicar la migración en producción y verificar el alta, el envío y el clic en
  Chrome Android y escritorio (DevTools > Application > Service Workers >
  **Push**).
- Probar en iPhone/iPad real (iOS 16.4+ con la PWA instalada) antes de anunciar
  la función; si falla, se corrige en spec propia.
- Revisar a 28 días: menos de 3 suscripciones activas o ningún `push_open` en
  destinos del sitio mantiene la capacidad como está, sin panel ni cron.

### SPEC 27 — Visibilidad en asistentes de IA (ChatGPT, Perplexity, Gemini, AI Overviews)

**Estado: Código implementado (2026-12-08, rama `spec-27-seo-agentes-ia`);
Fase 0 en consola y contenido citable pendientes**

- `/llms.txt` se construye en `src/lib/llms.ts` (función pura) y declara dos
  líneas nuevas: **Scope** (historias, bandas y álbumes en inglés, solo HTML
  canónico, índice para agentes y no sitemap) y **Last updated**. La fecha sale
  de `getLlmsLastUpdated()`: `greatest(max(content_updated_at),
  max(published_at))` de `stories`, en UTC; sin fecha escrita a mano.
  Google ignora `llms.txt`; se mantiene por los demás agentes.
- `robots.txt` pasa a `src/lib/robots.ts` (`buildRobots`, exposición de
  `RETRIEVAL_BOTS` y `TRAINING_BOTS`). Añade a recuperación
  `Perplexity-User`, `DuckAssistBot`, `meta-webindexer` y
  `meta-externalfetcher`, verificados en la documentación vigente el
  2026-12-08. `OAI-AdsBot` se descarta (solo anuncios) y
  `meta-externalagent` (entrenamiento) no se toca sin probar con UA real.
- Pruebas nuevas: `src/lib/llms.test.ts` y `src/lib/robots.test.ts` en
  `npm test` (143/143). `tsc`, `lint` y `build` sin errores.
- Verificación en producción (2026-12-08): `OAI-SearchBot`, `PerplexityBot`,
  `Claude-SearchBot` y `Bingbot` responden 200 con contenido en
  `/read/guns-n-roses/patience/`; el HTML con UA de bot y de navegador es
  idéntico (`5419d146…`), sin cloaking.
- Runbook con la verificación, los pasos de consola y la plantilla de la
  auditoría de prompts: `docs/operacion/11-visibilidad-asistentes-ia.md`.
  `docs/operacion/05-indices-y-capa-ia.md`, `docs/estrategia/01-seo.md` y
  `docs/README.md` actualizados.
- Ya estaban implementados de antes: bloque **Sources** en `StoryFacts` (2.2),
  el envoltorio `<article>` pendiente de la ventana del lote 1 (1.6) y la
  etiqueta **Updated** (2.3), que se hará junto con el `<article>` después del
  2026-12-31.

Pendiente:

- Consola (Fase 0): confirmar el control de IA generativa de Search Console,
  exportar el CSV del informe de IA, registrar `source` y `landing_path` en
  GA4, guardar la exploración «IA», verificar Bing/Copilot y correr los 20
  prompts con la plantilla del runbook.
- Fase 2: primer párrafo respondón y fuentes visibles en las fichas con
  `fact_sheet` (hoy 5), autor con credenciales y grupo de propiedades
  sitio + YouTube en GSC.
- Fase 3: lecturas mensuales del CSV, de los prompts y de `ai_referral`;
  decidir `Google-Extended` cuando exista `__usage_ai-training`.
- Commit de esta rama y verificación de `/llms.txt` y `/robots.txt` en el
  dominio tras el despliegue.

### SPEC 28 — Campana flotante para alertas e instalación

**Estado: Implementado en código (2026-12-09); verificación manual en
navegadores pendiente**

- `src/shared/ui/FloatingActions.tsx` sustituye los tres montajes sueltos del
  layout por una sola columna fija `bottom-4 right-4 z-50` con el orden
  favoritos → idioma → campana → volver arriba. El orden del DOM coincide con
  el visual y con el del tabulador. `FavoritesFab`, `LanguageSwitcher` y
  `ScrollToTopButton` pierden su `fixed` y conservan tamaño, color y acción.
- `src/shared/pwa/NotificationBell.tsx` (48×48 px, `#C23434`): sin PWA
  instalada abre el prompt de Chromium o la guía de iOS; con la PWA instalada
  abre **Get alerts**; suscrito ofrece **Turn off alerts**; bloqueado muestra el
  aviso. Sin instalación posible pero con push, cae a **Get alerts**; sin
  ninguna de las dos acciones no se renderiza. El icono es campana normal con
  las alertas activas o en modo instalación, y campana tachada
  (`BsBellSlashFill`) cuando están apagadas o bloqueadas.
- `src/lib/pwa.ts` añade la función pura `resolveBellAction`, la marca
  `localStorage["sbs_pwa_installed"]` y sus helpers. La instalación se detecta
  por `display-mode: standalone`, `navigator.standalone`, `appinstalled` y la
  marca persistida. Pruebas en `src/lib/pwa.test.ts` (`npm test` 147/147).
- `src/shared/pwa/usePwaInstall.ts` extrae la lógica que vivía en `PwaInstall`
  (evento capturado en el layout, iOS, `appinstalled`, eventos) y la comparten
  footer y campana, con deduplicación de `pwa_install_available` y
  `pwa_installed` una vez por carga. `PwaInstall` queda como vista del hook.
- `IosInstallDialog.tsx` se comparte y `PushAlertsDialog` admite las variantes
  `confirm`, `on` y `blocked`; ambos usan `useId` porque footer y campana
  pueden coexistir en el DOM.
- Medición: `notification_bell_click` con `action` (`install`, `install_guide`,
  `alerts`, `alerts_on`) y `placement: "fab"` en los eventos de push.
- Documentación: `specs/implementados/28-boton-flotante-campana.md`,
  `docs/operacion/07-pwa.md`, `docs/operacion/10-notificaciones-push.md`,
  `docs/medicion/01-taxonomia-eventos.md` y `docs/README.md`.

Pendiente:

- Verificar con `npm run build && npm start` en Chrome/Edge sin instalar (campana
  → **Install app**), tras instalar (campana → **Get alerts**), Firefox de
  escritorio (campana → **Get alerts**), iOS 16.4+ y Safari de macOS (sin
  campana). Comprobar 390, 768, 1024 y 1440 px.
- Probar en iPhone/iPad real que, tras instalar y abrir en standalone al menos
  una vez, Safari deja de ofrecer la guía y muestra **Get alerts**.
- Revisar a 28 días `notification_bell_click` frente al footer: si la campana
  no se usa y el footer sigue concentrando las altas, se mantiene sin cambios.

### SPEC 29 — Ingresos de AdSense: bloques donde se lee y medición honesta

**Estado: Implementado y en producción (2026-12-10); Fase 0 de AdSense
cerrada (2026-12-15); lectura a 14/28 días pendiente**

- `src/lib/story-body-ads.ts`: `splitBodyForAds` pura. Parte solo por `</p>` de
  nivel superior (verifica el balance y no parte dentro de `<a>`, `<img>` ni
  `<iframe>`) y reensambla los tramos originales sin reescribir el HTML.
  Defaults: `afterShort = 2`, `afterLong = 6`, `longThreshold = 9`,
  `minGap = 4`; con < 3 párrafos no hay bloques y nunca se inserta uno tras el
  último. Pruebas en `src/lib/story-body-ads.test.ts`, añadidas a `npm test`.
- `StoryBody` recibe `adSlot` y monta uno o dos `AdSlot` in-article entre los
  tramos (250 px reservados, `my-4`). Sin `adSlot` conserva el HTML completo en
  un solo bloque, como antes. La ficha ya no monta el in-article después de
  «Quick facts».
- `PopularStoriesSidebar` recibe `adSlot` e inserta el bloque tras la 2.ª
  tarjeta, `hidden md:block`, sin `sticky`.
- Home monta `SLOT_MULTIPLEX` (`autorelaxed`, 360 px) entre «Recent Articles» y
  «Most Popular Songs»; bandas y álbumes montan `SLOT_HOME` (250 px) al cierre,
  en el contenedor de la página. `/about/` sigue sin bloques.
- Verificación local: thriller (≥ 9 párrafos) renderiza dos in-article, el
  sidebar y el multiplex; rearviewmirror (6) y kashmir (8) uno, sidebar y
  multiplex; el cuerpo con ≥ 9 párrafos inserta el segundo bloque tras el 6.º.
  Home renderiza display → in-feed → multiplex sin repetir `data-ad-slot`;
  bandas y álbumes uno cada uno; `/about/` cero. `npm run lint` (0 errores,
  4 warnings preexistentes), `npx tsc --noEmit`, `npm test` (159/159) y
  `npm run build` en verde.
- Línea base congelada: semana 2026-12-02 → 2026-12-08, 485 páginas vistas,
  39 impresiones, **0,080 impresiones/pv**, MXN 0,701284 y 3 de 5 fichas con
  impresión. El KPI es cobertura por ficha; el ingreso se reporta.
- `docs/estrategia/02-monetizacion-adsense.md`,
  `docs/medicion/04-adsense-ga4-y-trafico-interno.md` y `docs/README.md`
  actualizados con la ubicación, la ventana semanal y los guardarraíles.

Pendiente:

- Confirmar/aplicar el filtro de tráfico interno en GA4 si no se hizo antes.
- Lectura a 14 días (impresiones en `/read/` ≥ 20 y CLS ≤ 0,05) y a 28 días
  (cobertura de todas las fichas con ≥ 5 vistas, `ad_impression` ÷ `scroll`
  ≥ 1,1, engagement ≥ 20,78 % y páginas/sesión ≥ 1,27).

### SPEC 31 — Ingresos de AdSense: fill medible, CMP y huecos de inventario

**Estado: Implementada y desplegada en producción (2026-12-11); Fase 0 manual
cerrada (2026-12-15); lecturas a 7/14/28 días y gate pendientes**

- `ad_slot_view` por visibilidad real (`threshold: 0.5`, sin margen) en
  `AdSlot`, lógica pura en `src/lib/ad-slot.ts`; el `push({})` sigue diferido
  a 200 px.
- Loader de AdSense con `<script async>` plano sin `next/script` (sin
  `data-nscript`), conservando el flag NPA por efecto.
- Display de cierre con `SLOT_HOME` en `/tags/[tag]/` y
  `/videos/[band]/[song]/`.
- **Fase 0 manual cerrada (2026-12-15):** `storiesbehindsongs.com` en **Ready**,
  Policy center sin problemas, CMP **publicada** desde antes de la migración y
  verificada con sesión del EEE (`cmpId: 300`, aceptar y rechazar), Auto Ads/
  ancla/sticky desactivados y sin `<ins>` sin slot; producción sirve `/` 3,
  `/read/nirvana/polly/` 4, `/tags/...` 1 y `/videos/...` 1; `/about/`,
  `/search/` y `/favorites/` 0; sin `data-nscript`.
- **Lectura MCP de fase 0:** 2026-12-08 → 14: 195 sesiones, 347 pv, 77
  impresiones, 0 clics, MXN 0,711599 (0,222 imp/pv); 2026-12-12 → 15: 77
  sesiones, 121 pv, 42 impresiones, 0 clics, MXN 0,323835, `ad_slot_view` 140,
  `ad_impression` 42, fill **0,30**. `requests`/`matched` no los expone el MCP
  de GA4; desde el 2026-12-28 se leen con el MCP `sbs-adsense` (API de AdSense).
- **Fill manual:** 20 cargas (5 URLs × 4) en teléfono real, datos móviles y
  ventana privada: polly 2, patience 3, `/bands/nirvana/` 1, `/es/` → home 2;
  reportadas 8 con anuncio → `fill_manual = 8/20 = 0,40` (si `/` se contó aparte
  con 2 cargas, 10/20 = 0,50).
- Documentación actualizada: `specs/31-ingresos-fill-cmp-e-inventario.md`,
  `docs/estrategia/02-monetizacion-adsense.md`,
  `docs/medicion/04-adsense-ga4-y-trafico-interno.md`,
  `docs/operacion/01-cmp-adsense.md`, `specs/TODO.md`.

Pendiente:

- Gate de 7 días de fill (ventana 2026-12-12 → 18), cobertura a 14 días
  (2026-12-12 → 25) y decisión a 28 días (2026-12-12 → 2027-01-08).
- Aplicar la tabla de decisión por ramas A/B/C y actualizar/archivar la spec.
- Confirmar/aplicar el filtro de tráfico interno de GA4 si no estaba hecho.

### SPEC 30 — CTR de búsqueda y TOP 20 de Nirvana

**Estado: Implementado en código (2026-12-10, rama
`feat/spec-30-ctr-top-20-nirvana`); metadata aplicada en producción y lectura a
14/28 días pendiente**

- Línea base congelada (GSC 7–9 dic): 3.776 impresiones, 15 clics, CTR 0,40 %
  y posición media 8,6. La ventana anterior (30 nov–6 dic) fue 729 impresiones,
  12 clics y 1,65 %. El crecimiento es de visibilidad, no de clics; el *zero
  click*/AI Overviews queda como hipótesis.
- Sprint de 5 fichas: `smooth-criminal`, `polly`, `we-are-the-world`,
  `patience` y `killer-queen`. `content/seo/meta/<banda>/<canción>.json` +
  `scripts/apply-story-meta.ts` (`npm run meta:apply`): dry-run por defecto,
  `--apply`, backup en `content/seo/meta/backup/<timestamp>/meta.json`,
  manifiesto e idempotencia. Solo escribe `seo_title`, `seo_description` y
  `content_updated_at`; nunca `body_html`, `faqs`, `fact_sheet`, `short_*` ni
  `views`. Parser puro y pruebas en `src/lib/story-meta.ts` y
  `src/lib/story-meta.test.ts`. Aplicado el 2026-12-10: 5 `update`, segunda
  pasada 5 `noop`, backup y manifiesto en `content/seo/meta/`.
- `StoryQuickAnswer` (`src/shared/sections/StoryQuickAnswer.tsx`) se monta entre
  `StoryHero` y `YoutubeChannelPromo` en los 5 slugs del sprint y, desde el
  2026-12-14, en 4 fichas fuera de la ventana experimental
  (`led-zeppelin/black-dog`, `nirvana/territorial-pissings`,
  `michael-jackson/thriller`, `the-beatles/love-me-do`) con respuesta directa
  propia; usa `subtitle` + `QUICK_ANSWER_OVERRIDES` o las primeras 3 frases de
  `faqs.meaning`. La lógica pura vive en `src/lib/story-quick-answer.ts`
  (probada). Las 7 fichas de control no muestran el bloque.
- **Ampliación Prioridad 1 (2026-12-14):** metadatos + Quick answer aplicados a
  las 4 fichas libres; `meta:apply` escribió 4 `update` (backup en
  `content/seo/meta/backup/2026-12-14T15-44-34-976Z/meta.json`) y los
  borradores de los lotes 3/4 quedan sincronizados con esos títulos y
  descripciones. Baseline GSC 2026-11-15 → 2026-12-12: 910 impresiones, 0 clics
  (`black-dog` 337/0, `territorial-pissings` 246/0, `thriller` 188/0,
  `love-me-do` 139/0). **Lectura a 14 días (2026-12-29, corte GSC 2026-12-15 →
  2026-12-27, 13/14 días; el 28 no estaba publicado):** 4 clics / 1.051
  impresiones / CTR 0,38 % / posición 8,7 (`black-dog` 1/216/0,46 %/10,3;
  `territorial-pissings` 3/569/0,53 %/7,9; `thriller` 0/91/0 %/9,9;
  `love-me-do` 0/175/0 %/9,0). Contra el previo de 14 días (2/1.249/0,16 %):
  CTR sube y las impresiones/día caen −9 % frente a −29 % del sitio. GA4
  limpio (15–28 dic): 16 sesiones / 10 con interacción / 16 PV (baseline
  16/3/16). Decisión: **no revertir; mantener las 4 fichas sin ampliar el lote**
  hasta la lectura a 28 días (~2027-01-13). Detalle en
  `docs/estrategia/04-experimentos-contenido.md`.
- Overrides de metadata solo para `/bands/nirvana/`
  (`Nirvana Songs, Stories & Genre`, prefijo «Grunge.») y
  `/albums/led-zeppelin/physical-graffiti/`; las plantillas globales y las otras
  38 páginas no cambian. `src/lib/seo-overrides.ts` con pruebas de longitudes,
  claves y aplicación en `band-seo`/`album-seo`.
- TOP 20: `content/top-songs/nirvana.json` (20 entradas, 17 con ficha y 3 sin
  historia), validación pura en `src/lib/top-songs.ts`, ruta
  `/bands/nirvana/top-20/` con `generateStaticParams` solo para bandas con
  archivo (el resto 404), `TopSongsList`, `ItemList` + `BreadcrumbList`,
  canonical propio y entrada en el sitemap (prioridad 0,7). Un `AdSlot`
  (`SLOT_HOME`, 250 px) después de la 10.ª entrada; ningún bloque antes de la
  primera y sin multiplex.
- Enlaces internos: banda → TOP 20 (tarjeta tras `BandInfo`), TOP 20 → banda y
  fichas, y `StoryContextLinks` añade el enlace al TOP 20 en las fichas de
  Nirvana. Sin playlists nuevas ni cambios en `/videoclip/`.
- Medición: 14 días para CTR/CLS y 28 días para clics. Umbral del TOP 20: ≥ 25
  clics continúa, ≥ 100 expande a Queen, MJ y GNR. Si el sprint no supera 0,8 %
  de CTR a 14 días, se activa la fase 1b (respuestas directas y FAQ).

Pendiente:

- Repetir el SERP exacto de EE. UU. (10 consultas) cuando haya navegador;
  documentado como limitación en la spec.
- Lectura a 14 días (CTR de las 5 fichas, CLS, control intacto) y a 28 días
  (clics del TOP 20, páginas/sesión, `ad_impression` ÷ `scroll`).

### SPEC 32 — TOP The Beatles Songs: playlist vertical, página propia y anuncios

**Estado: Implementado en código (2026-12-14, rama
`spec-32-top-beatles-songs`); lectura a 14/28 días pendiente**

- `content/top-beatles-songs.json`: snapshot de la playlist `PLK3tj8T5ktko`
  (30 Shorts verticales; 3 erratas corregidas en
  `content/top-beatles-songs.overrides.json`). Generado con
  `scripts/sync-beatles-playlist.ts` (`npm run beatles:sync`), OAuth del canal
  inglés, `--dry-run` por defecto, `--apply` idempotente; la validación pura y
  el parser viven en `src/lib/top-beatles-songs.ts` y sus pruebas en
  `src/lib/top-beatles-songs.test.ts`.
- `/bands/the-beatles/`: `TopBeatlesSongsTeaser` justo encima de `AlbumShelf`
  («Listen Full Album») con las 5 primeras miniaturas verticales
  (`oar2.jpg` 720×1280 con fallback `hqdefault.jpg`), enlaces
  `/top-the-beatles-songs/#video-<id>` y botón «See all 30 songs →».
- `/top-the-beatles-songs/` (`revalidate = 60`): página propia con los 30 vídeos
  en orden, `VideoFacade` vertical (`video_play` con
  `location=top_beatles_songs`), botones `Read the story` (`short_to_story` con
  el mismo `location`) y `Full Song` (`/videos/the-beatles/<slug>/`) en las 9
  canciones con ficha, `ItemList` +
  `BreadcrumbList`, canonical, Open Graph y entrada en el sitemap.
- Anuncios manuales solo en la página nueva: `SLOT_HOME` tras el vídeo 6,
  `SLOT_IN_FEED` con `layoutKey` tras el 18 y `SLOT_MULTIPLEX` al cierre;
  `/bands/the-beatles/` conserva su único bloque.
- Línea base congelada (2026-11-16 → 2026-12-13): `/bands/the-beatles/` 2 pv /
  2 sesiones, 0 impresiones AdSense y MXN 0; GSC 17 impresiones, 0 clics,
  posición 12,4; `/read/the-beatles/*` 16 pv. Umbral realista: mantener con
  ≥ 1 clic a artículo; expandir solo con ≥ 10 sesiones y ≥ 3 clics a artículos.
- Docs actualizados: `docs/estrategia/02-monetizacion-adsense.md`,
  `docs/estrategia/04-experimentos-contenido.md`,
  `docs/medicion/01-taxonomia-eventos.md` y `specs/TODO.md`.

Pendiente:

- Lectura a 14 días (mecanismo) y 28 días (decisión) y commit/merge de la rama
  (pendiente de autorización explícita).

### SPEC 33 — Crecimiento orgánico: CTR no-home, inventario y medición limpia

**Estado: implementado y desplegado (2026-12-16, rama
`spec-33-crecimiento-organico-ctr-fill-medicion`); filtros de hostname GA4
activos (localhost y loopback; loopback confirmado Activo el 2026-12-28);
pendientes gate de fill y lecturas a 14/28 días**

- Línea base congelada: GSC 2026-11-17 → 2026-12-14 con 100 clics, 21.887
  impresiones (CTR 0,46 %), no-home 0,30 % (63/21.326), álbumes 5.277/10 y
  bandas 1.578/3 (0,19 %). GA4/AdSense 2026-12-02 → 15: 122 impresiones, 0
  clics y MXN 1,537951. Fill consolidado 2026-12-12 → 15: **53/168 = 31,5 %**
  (sustituye al parcial 42/140 del 15 dic). Regla de lectura: excluir
  `localhost`/`127.0.0.1`, `/admin/*`, y leer sesiones sin Singapur/China;
  GA4 no tiene filtro de datos por `pagePath`. Documentado en
  `docs/medicion/04-adsense-ga4-y-trafico-interno.md`.
- Fase 1: `src/lib/seo-batch-overrides.ts` (módulo nuevo, `title` +
  `description?`) con overrides para 17 álbumes y 4 bandas accionables con ≥ 100
  impresiones; `band-seo.ts` y `album-seo.ts` lo consultan sin tocar
  `src/lib/seo-overrides.ts` ni su test. `src/lib/seo-batch-overrides.test.ts`
  valida claves kebab-case, títulos ≤ 60, descripciones 120–160, unicidad y no
  solapamiento con SPEC 30. `seo-metadata.test.ts` actualizado: SPEC 30 intacto,
  batch aplicado y control con plantilla sin cambios.
- Fichas libres (4): `content/seo/meta/` de
  `michael-jackson/i-just-cant-stop-loving-you`,
  `led-zeppelin/stairway-to-heaven`, `the-beatles/here-comes-the-sun` y
  `the-rolling-stones/jumpin-jack-flash`. `npm run meta:apply -- --apply`
  aplicado el 2026-12-16 16:35 UTC: 4 `update`, 0 `conflict`, backup en
  `content/seo/meta/backup/2026-12-16T16-35-03-512Z/meta.json`, manifiesto
  actualizado y segunda pasada 13 `noop`. Desplegado con el merge a `main`
  (Railway autodeploy). La verificación SERP de EE. UU. no pudo ejecutarse; el
  usuario confirmó el 2026-12-16 que no puede validarla y autorizó aplicar y
  desplegar documentando la limitación.
- Grupo de control sin tocar: 14 páginas de álbum/banda con 20–99 impresiones
  (12 álbumes y 2 bandas; 629 imp / 1 clic), más los paneles abiertos de fichas
  (SPEC 30, lote 14 dic, lote 1). No se toca `/bands/nirvana/`, Physical
  Graffiti, `/bands/*` index, ni las 12 fichas de la SPEC 30.
- Fase 2 (reubicar el `AdSlot` de cierre de álbumes y bandas a in-content):
  **condicionada** al gate de fill de la SPEC 31 (2026-12-18) y a la lectura de
  `requests`/`matched` de AdSense (hecha vía `sbs-adsense` el 2026-12-28:
  21–27 dic, 267 solicitudes / 72 coincidentes / 68 impresiones / MXN 0,74 /
  74,63 % visibilidad). Fases 3/4 (acciones manuales de AdSense y mantenimiento
  YouTube/UTM) quedan en la spec y `docs/medicion/03-youtube.md` (renovación
  de `what-a-show` verificada 2026-12-16).
- Docs actualizados: `docs/medicion/04-adsense-ga4-y-trafico-interno.md`,
  `docs/estrategia/01-seo.md`, `docs/estrategia/02-monetizacion-adsense.md`,
  `docs/estrategia/04-experimentos-contenido.md`, `docs/README.md` y
  `specs/TODO.md`. La spec sigue en `specs/` hasta completar lectura y decisión.
- Filtros de tráfico de desarrollo GA4 (2026-12-16): `internal_dev_localhost`
  (`localhost`) e `internal_dev_loopback` (`127.0.0.1`) **Activo** (el segundo
  confirmado por el usuario el 2026-12-28; no verificable por API). Son filtros
  de datos de tipo **Tráfico de nombre de host web**.
- Gate SPEC 31 leído el 2026-12-16 (AdSense Sites, fila
  `storiesbehindsongs.com`, últimos 7 días): 417 solicitudes, 98 coincidentes
  (23,50 % cobertura), 96 impresiones, 0 clics, MXN 0,87, visibles 55,43 %.
  GA4 9–15 dic: 83 impresiones, 0 clics, MXN 0,836667, fill 31,5 % (53/168).
  Rama **B**; el bloque de cierre de álbumes/bandas tiene `ad_slot_view` casi
  nulo (10 de 168 eventos del 12–15 dic en detalle de álbum/banda). Se cumple
  la condición de la Fase 2, pendiente de autorización/despliegue.
- **Fase 2 desplegada (2026-12-16, commit `7007983`, rama
  `spec-33-fase2-reubicacion-adslot`):** `AdSlot` único movido tras
  `AlbumShelf` en `/bands/[band]/` y tras «About the album» en
  `AlbumDetail.tsx`; `SLOT_HOME`, `minHeight="250px"`, carga diferida y un
  bloque por página. Producción verifica 1 `<ins>` en álbum/banda, 0 en
  `/about/` y `/search/`, home 3 y ficha 4 sin cambios. Perf local: CLS 0,003
  en álbum/banda; LCP móvil simulado sigue > 2,5 s (álbum 5.376 ms, banda
  2.531 ms) y la ficha no tocada también falla (5.806 ms, CLS 0,095), así que
  el guardarraíl LCP no queda en verde: re-medir con CrUX/otra red y decidir.
- **Decisión de LCP de la Fase 2 (2026-12-28):** mantener la reubicación del
  `AdSlot` con **waiver** del umbral absoluto LCP ≤ 2,5 s (PSI móvil sin datos
  de campo; `perf:audit` de producción con el control `patience` incumpliendo:
  Performance 46, LCP 5.890 ms, TBT 3.575 ms, CLS 0,095, 59 peticiones; home
  interrumpida por timeout de DevTools; CLS 0,003 en álbum/banda). Condiciones:
  guardarraíl relativo local + CLS ≤ 0,05 desde el 2027-01-14; revertir si
  empeora o si CrUX muestra LCP > 2,5 s atribuible; revisión cuando haya CrUX
  o el 2027-03-18.
- **Dispensa SERP explícita (2026-12-29):** el usuario concedió la dispensa
  explícita de la verificación SERP de EE. UU. («Para el tema del SERP de EEUU
  solicito la dispensa de forma explícita»); cierra el criterio 4 con waiver
  documentado (el intento anti-bot del 2026-12-18 sigue registrado; no se
  presenta como verificación hecha).
- Pendiente: lecturas a 14/28 días con decisión de ampliar/ajustar/revertir.
  El lote del 14 dic, fuera de esta spec pero usado como referencia, ya tuvo su
  lectura a 14 días el 2026-12-29 (`docs/estrategia/04-experimentos-contenido.md`):
  sin reversiones y sin ampliar hasta la lectura a 28 días (~2027-01-13).

### SPEC 34 — Ingresos AdSense: CTR cualificado, fill por unidad y distribución

**Estado: Fase 0/1 y preparación de Fase 2 ejecutadas el 2026-12-18 (rama
`spec-34-ingresos-adsense-ctr-cualificado-fill-distribucion`); sin cambios de
código ni de anuncios; ventanas y decisiones humanas pendientes**

- Línea base y metas actualizadas el 2026-12-18 en `docs/estrategia/00`, `01`,
  `07`, `docs/medicion/04`, `docs/README.md` y `specs/TODO.md` (GSC 7–16 dic:
  95 clics / 24.079 imp / CTR 0,395 %; no-home 0,287 %; GA4 limpio 7–17 dic:
  232 sesiones / 458 PV / MXN 1,400; AdSense: 115 imp / MXN 1,408; fill 32,7 %;
  metas CTR no-home ≥0,50 % a 60 d y ≥0,80–1,00 % a 90 d).
- **Fase 0/1:** `docs/medicion/06-auditoria-fill-unidad-2026-12-18.md`. Fill
  limpio del sitio 12–17 dic **69/200 = 34,5 %**; la base congelada 69/211 =
  32,7 % incluye 11 `ad_slot_view` de `localhost` del 14 dic
  (`/top-the-beatles-songs/` 6, `/` 2, `come-together` 2,
  `/videos/the-beatles/yesterday/` 1). Home 49/23 = 46,9 %; `/read/*` 134/41 =
  30,6 %; `/albums/*` 7/3; `/bands/*` 8/2. 16 páginas generan las 69
  impresiones; 34 tienen `ad_slot_view` sin impresión y 16 con `AdSlot` tienen
  PV y 0 vista. `customEvent:ad_slot` devolvía 400 al 2026-12-18; las
  dimensiones de evento `ad_slot`, `ad_format` y `ad_layout` quedaron
  registradas y validadas el **2026-12-28** (valores desde el 2026-12-23;
  211/211 `ad_slot_view` en 23–28 dic; `ad_impression` no trae parámetros).
  Mapa de los 5
  bloques y plan de cambios propuestos (sidebar/tamaño fijo con extensión de
  `AdSlot` y tests, validez del `layoutKey` in-feed, `SLOT_HOME` reutilizada en
  6 familias); colapso de `unfilled` descartado por ahora por CLS. Nada
  aplicado.
- **Fase 2 (preparación):** `docs/estrategia/08-triage-consultas-ctr-2026-12-18.md`.
  GSC 3–16 dic: 2.286 consultas, 11.511 impresiones, 31 clics, 23 con clic.
  Prioridad significado/historia/autoría; no perseguir ad-libs, álbum/tracklist
  y solo-letra. El top 60 está en páginas de ventanas activas (29/30 dic,
  31 dic, 7 ene, 30 dic/13 ene): no hay páginas desbloqueadas con volumen
  material antes del 30 dic. **El lote del 14 dic ya se leyó el 2026-12-29**
  (sin reversiones; 28 días ~2027-01-13). Borradores de metadatos/Quick answer
  propuestos sin aplicar. SERP de EE. UU. (`gl=us&hl=en`) intentada y
  bloqueada por anti-bot; **dispensa explícita concedida por el usuario el
  2026-12-29** (la verificación no se presenta como hecha; limitación
  documentada).
- Pendiente: lecturas de ventanas y cambios de unidades desde el 14 ene (un
  cambio por ventana, con reversión si CLS > 0,05, LCP > 2,5 s o cae el
  engagement); fases 3–4 y revisión del 2027-03-18. La spec sigue en `specs/`.

### SPEC 35 — Ingresos AdSense: estrategia con enfoque mixto (C)

**Estado: implementada la parte ejecutable el 2026-12-21 (rama
`spec-35-ingresos-adsense-estrategia-enfoque-mixto`); estrategia abierta con
pendientes manuales de UI, ventanas y carriles 2–3. Sin cambios de anuncios,
bloques, contenido ni variables de entorno.**

- **Lectura base (2026-12-21):** GA4/AdSense hasta 2026-12-20, GSC hasta
  2026-12-19, YouTube hasta 2026-12-18. Fin de semana 19–20: 19 impresiones,
  0 clics, MXN 0,06735, fill 19/38 = 50,0 %. Semana 14–20: 78 impresiones, 0
  clics, MXN 0,6908, eCPM MXN 8,86, fill limpio **39,2 % (78/199)** frente a
  34,5 % limpio (12–17 dic) y 32,7 % congelada; ingreso −25,6 % frente a 7–13
  (MXN 0,9288) por mezcla geográfica/eCPM. En corte limpio Organic Search
  aporta 63 impresiones y MXN 0,6628 (96 % del ingreso semanal); Direct 11
  impresiones y MXN 0,0187. 28 días (23 nov–20 dic): 169 impresiones, MXN
  2,0305 (ventana nueva; no sobrescribe la base de SPEC 34). Registrado en
  `docs/medicion/04-adsense-ga4-y-trafico-interno.md` y
  `docs/medicion/06-auditoria-fill-unidad-2026-12-18.md`.
- **Carril 0 — triage GSC:** `docs/medicion/07-triage-gsc-2026-12-21.md`.
  GSC 14–19: 41 clics / 9.336 impresiones / posición ponderada 9,64 frente a
  7–13: 68 / 17.834 / 8,86; impresiones/día 2.547,7 → 1.556,0 (−39 %), clics/día
  9,71 → 6,83 (−30 %); posición diaria 9,22 (14), 9,20 (15), 9,35 (16), 9,73
  (17), 10,85 (18), 10,78 (19). Caída amplia por dispositivo y país, concentrada
  en `/read/*` (−58 % en la suma por página) y presente en significado/historia
  (−60 %), letra/ad-lib (−75 %) y álbum/navegación (−28 %). Las 6 URLs
  inspeccionadas están `PASS`, indexadas y con canónica propia; el lote de
  metadatos del 16 dic no explica la caída (lote −26,4 % vs control −29,1 %;
  `/read/*` sin lote −58,8 %; `better-man` cayó el 11–12 dic). No se revierte ni
  se tocan páginas en ventana activa; se vigila el 20 dic y la siguiente semana.
- **Carril 1 — cierre de medición:** lectura y protocolo **Cadencia semanal
  (SPEC 35)** documentados en `docs/medicion/04` (checklist y consultas
  reproducibles, sin scripts ni tareas programadas). **Dimensiones de evento
  `ad_slot`/`ad_format`/`ad_layout` registradas y validadas el 2026-12-28**
  (valores desde el 2026-12-23; leer en `ad_slot_view`), **`internal_dev_loopback`
  confirmado Activo el 2026-12-28** (reportado por el usuario) y **lectura de
  AdSense hecha con `sbs-adsense` el 2026-12-28**: 21–27 dic, 267 solicitudes /
  72 coincidentes (26,97 %) / 68 impresiones / 0 clics / MXN 0,74 / 74,63 %
  visibilidad; por unidad en `docs/medicion/04`.
- **Carril 2 — coordinación:** tráfico cualificado/distribución sigue siendo el
  carril principal; se coordinan y referencian SPEC 18/25/30/32/33/34 y sus
  runbooks sin duplicar ediciones. Ventanas: **lote del 14 dic leído el
  2026-12-29** (sin reversiones; 28 días ~2027-01-13), 31 dic, 7 ene, 30 dic/13
  ene. **Piloto UTM de YouTube (SPEC 25) etiquetado el 2026-12-28** (5 vídeos,
  descripción + enlace clicable al final); se mide hasta sesiones atribuidas e
  impresiones/ingreso con lectura a 14 días el **2027-01-13**.
- **Carril 3 — capacidad de unidades:** `AdSlot` admite `width`/`height`
  opcionales para un tamaño fijo con reserva exacta y
  `data-full-width-responsive="false"` mediante `adSlotLayout` en
  `src/lib/ad-slot.ts`, con tests en `src/lib/ad-slot.test.ts`; los usos
  actuales conservan su comportamiento responsive. **No se crea ninguna unidad,
  variable ni bloque ni se aplica a páginas**; el gate del 2027-01-13 decidirá
  si algún experimento (sidebar de escritorio, `layoutKey`, separar
  `SLOT_HOME`, páginas con 0 impresión) la usa, con un cambio por ventana desde
  el 2027-01-14 y aprobación explícita si toca AdSense/Railway. Colapso de
  `unfilled` descartado por ahora por CLS; ancla inferior fuera de alcance.
- **Guardarraíl de LCP desde 2027-01-14:** relativo al mismo entorno
  (`npm run perf:audit` antes/después, mediana de 3, contra línea base local;
  tolerancia máxima del mayor entre +10 % o +100 ms) + CLS ≤0,05 absoluto;
  2,5 s absoluto solo con campo/CrUX cuando exista. SPEC 33 y SPEC 34 siguen
  abiertas (primeras fechas posibles 2027-01-13 y 2027-03-18). Plan:
  `docs/superpowers/plans/2026-12-21-ingresos-adsense-enfoque-mixto.md`.

### SPEC 36 — Contador de visitas en álbumes, «Albums More Popular» y videos de YouTube

**Estado: implementado, mergeado a `main`, pusheado y desplegado en Railway
(2026-12-24; commits `7ccfc49`, `f2d9fe4`, `9e23ab6`, incluidos en el deploy
actual `d55189b` del 2026-12-28 23:53 UTC, `SUCCESS`). Migraciones
`0007_album_views` y `0008_album_playlist` aplicadas. Verificado en producción
el 2026-12-29: home con «Albums More Popular» y álbum con contador y
Tracklist.**

- **Contador de álbumes:** `albums.views` (`integer NOT NULL DEFAULT 0`) e
  índice `albums_views_idx (views DESC, id DESC)` (migración
  `drizzle/0007_album_views.sql`, aplicada en Railway). `getAlbumBySlugs`
  devuelve `views`; `incrementAlbumViews` hace un único `UPDATE ... RETURNING`
  sin tocar `updated_at`; `getPopularAlbums` filtra `views > 0`, ordena
  `views DESC, id DESC` y no expone `views`.
- **Endpoint y UI:** `POST /api/album-views/` con la misma validación que
  `/api/views/` (200 con `Cache-Control: no-store`, 400, 404, 405 en GET, sin
  308 en la barra final). `AlbumViews` muestra el valor inicial y lo corrige al
  montar con un solo incremento por montaje; icono de ojo junto al año en
  `AlbumDetail`. Verificado en dev/headless: `Bleach` suma 1, `/bands/` no
  incrementa, `updated_at` y `?v=` no cambian.
- **«Albums More Popular»:** `PopularAlbums` (servidor) en el home entre
  `PopularBands` y el `AdSlot`; oculta si no hay `views > 0`, hasta 10
  portadas clicables de 120 px con `AlbumCover` (`sizes="120px"`, `fit="cover"`),
  sin nombres visibles ni totales, `aria-label` con álbum y banda, scroll
  interno por debajo de `xl` y sin scroll horizontal de página a 390–1440 px.
- **Playlists oficiales de YouTube (aprobado 2026-12-24):** `albums.url` acepta
  video o playlist (`parsers` nuevos en `src/lib/youtube.ts`, `parseYouTubeId`
  intacto para historias). Migración `drizzle/0008_album_playlist.sql` añade
  `albums.youtube_thumbnail_id` nullable (aplicada en Railway). El admin
  valida/normaliza ambas URLs y resuelve la miniatura por oEmbed; `VideoFacade`
  reproduce con `youtube-nocookie.com/embed/videoseries?list=…` y emite
  `video_play` con `youtube_playlist_id`. Las 16 páginas caídas se actualizaron
  desde `/admin/albums/` con playlists oficiales `OLAK5uy_…` (We Are the World
  usa la playlist oficial de 1 pista aprobada); las otras 16 conservan su video
  individual. 5 bandas afectadas, 25 `updated_at` cambiados; nombre, año,
  contexto, fuentes y bytes de portada intactos. Auditoría final **32/32**
  reproducibles y embebibles. Registro en
  `docs/operacion/12-auditoria-videos-albumes.md` y
  `docs/operacion/02-formulario-albumes.md`.
- **Docs y verificación:** `docs/medicion/00-inventario-de-datos.md`,
  `docs/estrategia/01-seo.md`, `docs/medicion/01-taxonomia-eventos.md`,
  `docs/README.md`. `npm run build`, `npx tsc --noEmit`, `npm run lint`
  (0 errores; 4 warnings preexistentes) y `npm test` (236/236) pasan. Los datos
  de prueba de `albums.views` se revirtieron a 0 antes de cerrar.
- **Pendiente:** medir a 14 y 28 días la navegación desde `/` a `/albums/*`,
  PV de `/` y `/albums/*` y impresiones AdSense home/álbumes (el deploy autorizado
  es el actual `d55189b`; la línea de medición cuenta desde 2026-12-24/28).

## SPEC 37 — Tracklist de la playlist en la página de álbum (mergeada, pusheada y desplegada, 2026-12-24)

- **Datos:** `content/album-playlists.json` versionado (31 playlists, 349 pistas con duración) generado con `npm run albums:sync-playlists` (`scripts/sync-album-playlists.ts`, OAuth del canal inglés). Lib pura `src/lib/album-playlists.ts` (validación, duración/ISO 8601, `getAlbumPlaylist`) y loader de servidor `src/lib/album-playlists-server.ts`; si falta el snapshot de una playlist, la página degrada sin Tracklist, sin segundo anuncio y sin `track` en JSON-LD.
- **UI:** en `/albums/[band]/[album]/` con playlist el orden es About → `AdSlot` actual → `Tracklist` → segundo `AdSlot` (`SLOT_HOME`, 250 px). `AlbumPlayerProvider` (cliente) comparte estado entre `VideoFacade` y `AlbumTracklist`; al pulsar una canción se carga `embed/{videoId}?list={playlistId}&autoplay=1&enablejsapi=1` y se emite `video_play` con `youtube_id`, `youtube_playlist_id` y `location=album_video`. La fila que está sonando se resalta con `bg-red-50` sincronizada por los mensajes `infoDelivery`/`onStateChange` del iframe (sin cargar la IFrame API), incluido el avance automático. Títulos crudos, duración `m:ss`/`h:mm:ss`, playlist de 1 pista visible, enlaces reales a YouTube sin JS. Páginas con video individual sin cambios (1 `<ins>`, sin Tracklist).
- **SEO:** `buildAlbumJsonLd(album, tracks)` añade `numTracks` y `track[]` (`MusicRecording` con `position`, `name` y `duration` ISO 8601 cuando existe).
- **Docs:** `docs/medicion/01-taxonomia-eventos.md`, `docs/estrategia/02-monetizacion-adsense.md`, `docs/operacion/12-auditoria-videos-albumes.md` y `docs/operacion/02-formulario-albumes.md`.
- **Verificación:** `npm test` (245/245), `npx tsc --noEmit`, `npm run lint` (0 errores; 4 warnings preexistentes) y `npm run build` pasan; HTML generado verificado (in-utero 2 `<ins>`, 12 filas, JSON-LD con `numTracks=12`; nevermind 1 `<ins>` sin Tracklist; We Are the World 1 fila).
- **Pendiente:** medición a 14/28 días del segundo bloque y del clic en pistas (código en `main` desde `b9ba03c`, deploy actual `d55189b` del 2026-12-28 23:53 UTC; verificado en producción el 2026-12-29: `/albums/nirvana/nevermind/` con Tracklist y `numTracks` 13).

## SPEC 38 — Memoria en producción: diagnóstico de fuga, reducción y guardarraíles (mergeada, pusheada y desplegada, 2026-12-28)

- **Alcance stories:** `next-storiesbehindsongs-web` y su runbook `docs/operacion/13-memoria-y-fugas.md`; `viajabus-web` / Project Azuna se trabaja en su repo y rama propios (`spec-38-memoria-viajabus`).
- **Endpoint:** `GET /api/admin/runtime-metrics/` (`src/app/api/admin/runtime-metrics/route.ts`, `src/lib/runtime-metrics.ts`), `runtime = "nodejs"`, `dynamic = "force-dynamic"`, `Cache-Control: no-store`. Usa la Basic Auth admin existente (`isAdminAuthorized`): 401 sin credenciales, 503 si faltan `ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD`, 200 con `timestamp`, `uptimeSeconds`, `nodeVersion`, `commit`/`deploymentId`, `memory` (`rss`, `heapTotal`, `heapUsed`, `external`, `arrayBuffers`, `heapUsedRatio`) y `pgPool` (`totalCount`, `idleCount`, `waitingCount`). Sin secretos.
- **Pool explícito `pg`:** `src/db/pool-config.ts` (`max: 5`, `idleTimeoutMillis: 10000`, `connectionTimeoutMillis: 10000`; overrides válidos `DB_POOL_MAX` 1–50, `DB_POOL_IDLE_TIMEOUT_MS`, `DB_POOL_CONNECTION_TIMEOUT_MS` 1000–600000); `src/db/index.ts` lo usa y exporta `pool`.
- **Probe local solo lectura:** `npm run mem:probe` (`scripts/memory-probe.mjs`, tests en `scripts/memory-probe.test.mjs`). Hace solo GET a rutas públicas y al endpoint de métricas; calcula evolución de `rss`/`heapUsed`, memoria por 1.000 requests y pendiente tras warm-up. Requiere la build local (`npm run build && npm start`) y las credenciales admin en el entorno.
- **Diagnóstico local (2026-12-28):** dos tandas de 160 requests con warm-up de 60: `heapUsed` 61,35→62,27 MiB y 60,87→53,62 MiB (oscila con GC, sin crecimiento monotónico); RSS con dientes de sierra; `pgPool` 0/0/0. Tres heap snapshots comparativos: nodos 471.455→451.432→448.406 y `self_size` 55,5→54,2→54,5 MiB; crecimiento solo de code objects/JIT (≤0,6 MiB) y sin caches/estructuras propias creciendo → **H1 respaldada**, H2/H3/H4 sin evidencia local, H5 pendiente de la lectura de Railway. No se cambia `next.config.ts` ni Serwist.
- **Verificación:** `npm test` (260/260), `npx tsc --noEmit`, `npm run lint` (0 errores; 4 warnings preexistentes), `npm run build` y `curl`/`mem:probe` contra `next start` local (401/401/200 con `no-store`).
- **Deploy verificado (2026-12-29):** `main` = `origin/main` = `d55189b`; deploy Railway `7392f5f9-1ade-4bfd-9dca-6ad473f2a49c`, commit `d55189bd3785a33dd83a2b9dfbbd6fb9f93af156`, `SUCCESS` (creado 2026-12-28 23:53:55 UTC, actualizado 23:56:07 UTC), 1 réplica online, 0 issues. El endpoint `/api/admin/runtime-metrics/` responde 503 en producción porque `ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD` no están definidas en el servicio Railway (nombres verificados); el código responde 503 sin ellas y 200 con credenciales. `POST /api/album-views/` vacío devuelve 400 y GET 405.
- **Pendiente:** configurar la alerta de uso del workspace `NEXT Projects` (~$35–40/mes); si se quiere usar el endpoint de métricas en producción, definir `ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD` en Railway; tras 72 h (2027-01-01 23:53 UTC) evaluar límite de memoria (~1,5 GiB) y documentar valor/fecha/reversión; medición Railway a 72 h y 7 días (7 días: 2027-01-05 23:53 UTC) sin crecimiento monotónico y registrar resultados en `docs/operacion/13-memoria-y-fugas.md` y `specs/TODO.md`. Azuna se cierra en su rama.
