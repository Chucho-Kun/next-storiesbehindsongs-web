# Estrategia SEO

> **Estado:** Vigente
> **Última actualización:** 2026-12-29
> **Responsable:** SEO / contenido

## Contexto

Cada historia compite por consultas de intención muy específica: «meaning of
[canción]», «who wrote [canción]», «[canción] lyrics meaning», «story behind
[canción]». Son consultas de cola larga, con volumen bajo por término pero alta
conversión a lectura y a impresiones de anuncio. La ventaja competitiva no es el
volumen de publicaciones sino la **cobertura de la consulta**: historia, autor,
hechos, letra y preguntas relacionadas en una sola URL canónica.

## Estado técnico actual

Ya implementado y verificado:

- Renderizado estático (SSG) con `generateStaticParams` de 75 historias, 8
  bandas, 51 tags y 32 álbumes.
- ISR de 60 s **por instancia** en las rutas que muestran `views` o el ranking
  de popularidad: home, `/read/{banda}/{canción}/`, `/bands/{banda}/`,
  `/albums/{banda}/{álbum}/`, `/tags/{tag}/` y `/videos/{banda}/{canción}/`.
  El build las sigue pre-renderizando; la regeneración no las convierte en
  dinámicas. La página de álbum muestra el contador `albums.views` en vivo y la
  home ordena «Albums More Popular» por ese contador (SPEC 36).
- Canonical en todas las rutas de contenido; `trailingSlash` consistente.
- Metadatos por página: `title`, `description`, Open Graph y Twitter.
- JSON-LD: `WebSite` + `SearchAction` (home), `BlogPosting`, `FAQPage`,
  `BreadcrumbList` (historias), `MusicGroup` (bandas), `MusicAlbum` +
  `BreadcrumbList` (álbumes), y `Organization` + `Person` (autor) en todo el
  sitio.
- Autoría visible: `/author/jesus-peralta/` con bio, avatar de iniciales,
  `Person` + `ProfilePage` (sin `sameAs` personal) y firma **By Jesus Peralta**
  en cada ficha; `author`/`publisher` en `BlogPosting` y `Organization` con el
  `sameAs` de las redes.
- `sitemap.xml` generado desde la base (home, `/bands/`, `/videos/`, estáticas,
  bandas, tags, historias, videos y álbumes), con ISR de 60 s.
- Índices `/bands/` y `/videos/`: `CollectionPage` + `ItemList`, migas visibles,
  enlaces desde el footer y desde «Bands More Popular». Cada banda muestra sus
  3–5 tags principales y la ficha añade el bloque **More stories from {band}**.
- `robots.txt` con `Disallow: /api/`, `/search/`, `/admin/`, `/offline/` y
  `/serwist/`; permite los crawlers de recuperación (OAI-SearchBot,
  ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User,
  Bingbot, DuckDuckBot, DuckAssistBot, meta-webindexer, meta-externalfetcher) y
  bloquea los de entrenamiento (GPTBot, ClaudeBot, Google-Extended,
  Applebot-Extended, CCBot).
- `/llms.txt` con resumen, política editorial, **línea de alcance**, **fecha de
  actualización calculada de la base** (`greatest` de `content_updated_at` y
  `published_at`), 8 bandas, 32 álbumes y 75 historias con URL absoluta;
  `/feed.xml` con las 30 historias más recientes y solo extracto.
  `/feed/rss.xml` redirige 301 a `/feed.xml`. Google ignora `llms.txt`: se
  mantiene por los demás agentes, no como palanca.
- `ai_referral` en GA4 para visitas desde asistentes de IA, sin cookies nuevas.
- Pipeline editorial `content/seo/stories/{banda}/{cancion}.json` con backup,
  hash por ficha, dry-run, `--apply` y manifiesto.
- 5 fichas del lote 1 con `seo_title`, `seo_description`, `fact_sheet`, tabla
  **Quick facts**, `MusicRecording`, FAQ y 2–3 enlaces contextuales. Las otras
  53 conservan su contenido actual.
- Álbumes: `albums.sources` editable en el admin con validación `https` y aviso
  de contexto/fuentes; **Stories from this album** con 30/32 coincidencias y
  fallback a la banda en *The Spaghetti Incident* y *Off The Wall*.
- `BlogPosting.dateModified` usa `content_updated_at` cuando existe.
- Imágenes locales en `.webp` con `next/image`.
- **Shorts por canción (SPEC 24):** `/videoclip/{banda}/{canción}/` abre una
  *watch page* con `VideoObject` propio para las 8 canciones de Michael Jackson
  que tienen short curado. Las canciones sin short conservan `308` a
  `/videos/...`; las URLs de short entran al sitemap.

La verificación operativa de índices, `llms.txt`, feed, robots y `ai_referral`
está en
[../operacion/05-indices-y-capa-ia.md](../operacion/05-indices-y-capa-ia.md).
La visibilidad en asistentes de IA (informe de GSC, auditoría de prompts,
Bing/Copilot y límites de atribución) está en
[../operacion/11-visibilidad-asistentes-ia.md](../operacion/11-visibilidad-asistentes-ia.md).

Las 32 páginas de álbum se indexan y entran al sitemap desde el primer deploy
aunque su `context` esté vacío: tienen portada, año, banda y video, que ya
responden a la consulta «[álbum] full album». El contexto se completará después
desde el formulario. Si Search Console muestra contenido delgado, se puede
pasar ese tipo de página a `noindex` en una spec posterior.

Verificación en el dominio (2026-12-07): `storiesbehindsongs.com` ya sirve el
sitio Next (`server: railway-hikari`, `x-nextjs-cache: HIT`). Las tres URLs
inspeccionadas (home, `patience`, `we-are-the-world`) devuelven
`Submitted and indexed`, canónica de Google igual a la del usuario y
`robots.txt` permitido. Los 301 legacy responden en un solo salto.

La retirada de los sitemaps legacy queda documentada y lista para ejecutar
(SPEC 23, archivada en
[`specs/implementados/23-retiro-sitemaps-legacy.md`](../../specs/implementados/23-retiro-sitemaps-legacy.md)).
A 2026-12-07 `/sitemap.xml` responde 200 y los legacy están muertos (tres 404 y
uno 301), así que el paso pendiente es de consola: enviar `/sitemap.xml` y
retirar los cuatro antiguos. No se construye un sitemap de medios: Google ya
detecta imágenes y videos por el HTML y `VideoObject`. Línea base de exposición
(GSC, ventana 2026-11-09 → 2026-12-06, lectura 2026-12-07): Imagen 84
impresiones y 0 clics; Vídeo 7 impresiones y 0 clics, solo desde la URL legacy
`/videoclip/michael-jackson/we-are-the-world/`. El criterio a 28 días
(2027-01-04) y las condiciones de reapertura están en
[../operacion/05-indices-y-capa-ia.md](../operacion/05-indices-y-capa-ia.md).

Caché del router: medido con el header `x-nextjs-stale-time` en la ficha con
Next.js 16.3.5, el cliente reutiliza payloads RSC hasta **300 s**. Por eso, en
navegación cliente, las vistas de las tarjetas pueden ir hasta 5 minutos
atrasadas; una recarga completa respeta el ISR de 60 s. No se ajusta
`experimental.staleTimes`: afectaría a todo el sitio y multiplicaría las
peticiones RSC por un dato secundario.

### Rendimiento (línea base 2026-12-07)

Lighthouse 12 en móvil simulado sobre producción. La ficha con más impresiones
es también la más lenta, y el culpable no es el servidor (TTFB simulado 659 ms,
respuesta del servidor 80 ms): es el *render delay* de los terceros.

| Ruta | Performance | LCP | TBT | CLS | Peso | Peticiones |
| --- | --- | --- | --- | --- | --- | --- |
| `/read/guns-n-roses/patience/` | 26 | 14,2 s | 2.700 ms | 0,08 | 2,26 MB | 76 |
| `/` | 69 | 2,6 s | 1.560 ms | 0 | 1,78 MB | 127 |

Reparto del bloqueo en la ficha: AdSense 2.642 ms, YouTube ~1 MB de descarga
(su CPU no se aisló) y GA4 970 ms de *bootup*. La portada del álbum se sirve
como WebP de 262 KB para un hueco de 82×62 px.

La estrategia y el presupuesto objetivo (Performance ≥ 75 en ficha, LCP ≤ 2,5 s,
TBT ≤ 300 ms) están en la SPEC 22. El grilling del 2026-12-07 fijó que primero
se desactivaron Auto Ads y anclas (antes `/about/` pedía anuncio sin tener
bloques),
que el cargador de AdSense se queda temprano por el CMP y que solo se difiere la
inicialización de cada bloque; GA4 no se toca y no se reescriben títulos ya
optimizados. La regla de negocio no cambia: si AdSense deja de servir, se
revierte el `push` diferido y se conservan las mejoras que no dependen de
terceros.

### Cambios aplicados (2026-12-07)

- **YouTube:** `VideoFacade` sustituye al iframe en ficha, álbum y `/videos/`.
  El HTML inicial solo lleva la miniatura (`maxresdefault`, con `hqdefault` de
  respaldo), un enlace real y `video_play` al hacer clic. El iframe
  `youtube-nocookie.com` se inserta después; se elimina ~1 MB de descarga del
  camino crítico en las 52 fichas sin iframe heredado dentro del cuerpo.
  **Brecha conocida:** 23 de las 75 fichas conservan un `<iframe>` de YouTube
  dentro de `body_html` (heredado del sitio anterior). Queda fuera de alcance
  porque reescribir cuerpos no entra en esta spec. Solo 4 de esas 23 están
  entre las 22 fichas de la SPEC 18 (`smooth-criminal`,
  `i-just-cant-stop-loving-you`, `thriller` y `territorial-pissings`) y se
  limpian al aplicar sus lotes; las otras 19 quedan pendientes de una limpieza
  de `body_html`.
- **AdSense:** el sitio renderiza cuatro bloques manuales: dos en home (display
  e in-feed) y dos en ficha (in-article tras Quick facts y multiplex al cierre).
  `AdSlot` reserva altura y hace el `push` una sola vez, cuando el bloque entra
  en el margen de viewport (200 px). El cargador y el CMP no cambian. Esto
  reemplaza el criterio anterior de «un bloque por página».
- **Portada de álbum:** `AlbumCover` ya no usa `unoptimized`. La imagen pasa por
  `/_next/image` con el ancho del hueco (`sizes="82px"`; el srcset va de 32 a
  3840 px y el navegador elige 96 px a DPR 1 y 256 px a DPR 2) y
  `images.minimumCacheTTL` de 30 días. En local, 96 px pesa 3,6 KiB y 256 px
  17,8 KiB; el *self-fetch* a `/media/albums/{id}/cover/` funciona, pero falta
  confirmarlo en un preview de Railway.
- **Imágenes de cuerpo:** de las 368 imágenes servidas en `body_html`, 367
  llevan `alt`, `width`, `height` y `loading="lazy"`. Queda una etiqueta
  `<img />` sin atributos en `pearl-jam/daughter`, heredada del contenido
  anterior. `daughter` no está entre las 22 fichas de la SPEC 18, así que queda
  pendiente de una corrección puntual del `body_html`; el pipeline de
  normalización conserva los atributos.
- **Presupuesto:** `npm run perf:audit` mide producción en móvil simulado,
  mediana de 3 corridas, y falla si una ruta supera el presupuesto. La
  herramienta se validó en local con una corrida (reporta las seis métricas y
  devuelve exit 1 fuera de presupuesto); localhost no se usa como resultado.

Auto Ads y anclas se desactivaron el 2026-12-07; queda esperar la propagación y
confirmar en producción que `/about/` ya no pide anuncio. Si esa petición
persiste, se revierte el `push` diferido.

### Línea base de posición (ventana 2026-11-09 → 2026-12-06)

Fuente: Search Console, dimensión `page`, propiedad
`https://storiesbehindsongs.com/`. Las cinco fichas con más impresiones:

| Ficha | Impresiones | Clics | CTR | Posición media |
| --- | --- | --- | --- | --- |
| `/read/guns-n-roses/patience/` | 501 | 1 | 0,20 % | 16,10 |
| `/read/michael-jackson/we-are-the-world/` | 314 | 1 | 0,32 % | 17,79 |
| `/read/guns-n-roses/estranged/` | 101 | 0 | 0 % | 35,33 |
| `/read/pearl-jam/better-man/` | 78 | 0 | 0 % | 20,46 |
| `/read/michael-jackson/smooth-criminal/` | 68 | 0 | 0 % | 26,10 |

No se reescriben sus metadatos: ya están dentro de límites y el problema es la
posición. La lectura a 28 días se hace el **2027-01-04** con la misma ventana de
28 días y se compara contra esta tabla. La decisión de contenido o enlazado pasa
a la SPEC 18 después del cierre del lote 1 (2026-12-31).

### Datos estructurados

`BlogPosting` cubre los campos que Rich Results exige (`headline`, `image`,
`datePublished`, `dateModified`, `author`, `publisher`, `mainEntityOfPage`) y
`src/lib/story-seo.test.ts` los vigila. La validación final con el Rich Results
Test es manual sobre la URL desplegada. `FAQPage` se conserva por semántica y
para asistentes de IA, pero no se espera *rich result*: Google lo reserva a
salud y gobierno desde 2023.

Huecos conocidos:

- Solo 5 de las 22 fichas de la SPEC 18 están aplicadas; las otras 17 ya tienen
  contenido final en `content/seo/` (lote 2 listo para aplicar y lotes 3–4 en
  borradores), y las 53 restantes siguen con el cuerpo heredado.
- Los 32 álbumes tienen contexto (≥ 150 palabras) desde el 2026-12-04,
  incluidos *Bleach* y *Nevermind*. Los 32 tienen al menos una entrada en
  `albums.sources`; la primaria + secundaria de
  [../operacion/06-fuentes-albumes.md](../operacion/06-fuentes-albumes.md) es
  una mejora opcional.
- Contenido solo en inglés; no hay `hreflang` ni versión en español. La
  decisión y su umbral de revisión están en
  [03-idioma-espanol.md](03-idioma-espanol.md).
- El byline no muestra aún la etiqueta **Updated** aunque `dateModified` ya usa
  `content_updated_at`.
- `/about/` sigue siendo un placeholder; la confianza descansa en la página de
  autor, que aún no publica foto ni credenciales.
- Las fuentes de los hechos se citan en la tabla; la auditoría de imágenes de
  cuerpo queda casi cerrada: 367 de 368 con `alt`, `width`, `height` y
  `loading`; falta la etiqueta vacía de `pearl-jam/daughter` (fuera de las 22
  fichas de la SPEC 18).
- 23 fichas conservan un `<iframe>` de YouTube dentro de `body_html`; el cuerpo
  no se reescribe en esta spec, así que la fachada solo cubre el video del
  hero.

### Shorts por canción (SPEC 24)

Google no tiene markup específico para la sección **Videos cortos**: la palanca
que controlamos es una *watch page* dedicada por vídeo, indexada, con título y
descripción únicos, miniatura estable y `VideoObject`. La primera entrega crea
una página por canción (no por short) en `/videoclip/{banda}/{canción}/` para
las **8 canciones de Michael Jackson** con short curado del canal inglés. El
resto de bandas queda para una fase posterior con la misma arquitectura.

Decisiones que condicionan el SEO:

- **Una página por canción, short principal curado.** Los demás shorts de esa
  canción no tienen página. No hay admin ni sync con YouTube: el inventario vive
  en `content/shorts/en.json` y se actualiza a mano.
- **Reaprovechar la URL legacy.** `/videoclip/...` tenía en Google 7 impresiones
  de Vídeo en 28 días y hoy era un `301` a `/videos/`. Se retira ese redirect
  para las canciones con short; las que no lo tienen siguen con `308`. *We Are
  the World* pasa del vídeo largo al short y se acepta el posible reset de sus
  7 impresiones; se compara con la línea base y se anota aunque baje.
- **Dos vídeos, dos canonicals.** `/videos/...` conserva la suya y su
  `VideoObject`; la página del short declara canónica propia. No compiten por la
  misma intención: vídeo completo frente a pieza corta, con enlaces cruzados.
- **Markup completo o nada.** La página solo se publica si hay `short_id`,
  `short_title`, `short_description`, `short_published_at` y
  `short_duration_seconds`. `VideoObject` lleva `name`, `description`,
  `thumbnailUrl` (`hqdefault`), `uploadDate`, `duration` y `embedUrl`; **sin
  `contentUrl`** porque el archivo solo vive en YouTube.
- **Contenido propio.** El título y la descripción son curados y únicos; no se
  reutiliza el título de YouTube ni el subtítulo del artículo.
- **Descubrimiento.** Sitemap (`lastModified` del short, prioridad 0.6), enlace
  **Watch the short** desde `/videos/...` y **View Short** desde la ficha. No se
  añade badge al índice `/videos/` ni un sitemap de vídeo.

Éxito a 28 días: ≥1 impresión de Vídeo en `/videoclip/`, ≥1 evento
`short_to_story` en GA4 y sin caída de las impresiones totales de Vídeo frente a
la línea base (7 en 28 días). Se mide con GSC (`page contains /videoclip/`) y el
Rich Results Test. Procedimiento en
[../operacion/08-shorts-por-cancion.md](../operacion/08-shorts-por-cancion.md).


### Sprint de CTR y TOP 20 de Nirvana (SPEC 30, 2026-12-10)

El pico de impresiones no trajo clics: entre el 7 y el 9 de diciembre GSC sumó
**3.776 impresiones y 15 clics** (CTR 0,40 %, posición media 8,6), frente a 729
impresiones y 12 clics (1,65 %) en los tres días anteriores. La posición mejoró
casi seis puestos, pero las impresiones crecieron 5,2× y el CTR cayó 76 %. La
lectura es de visibilidad, no de adquisición; una parte puede ser *zero-click* o
AI Overviews y queda como hipótesis, no como hecho.

Se congelan dos experimentos con la misma ventana de 14/28 días:

- **Sprint de 5 fichas:** `smooth-criminal`, `polly`, `we-are-the-world`,
  `patience` y `killer-queen`. Reciben metadatos con ángulo propio y un bloque
  **Quick answer** (subtítulo + primeras frases de `faqs.meaning`) antes del
  primer párrafo. No se reescribe `bodyHtml` ni se añaden campos.
- **Grupo de control de 7 fichas:** `another-one-bites-the-dust`, `better-man`,
  `dont-cry`, `breed`, `crazy-little-thing-called-love`, `drain-you` y
  `somebody-to-love`. No se tocan; separan el efecto del sprint del ruido de la
  ventana. `another-one-bites-the-dust` queda fuera porque su consulta dominante
  es el modismo, no la canción.

El experimento principal es un único **TOP 20 de Nirvana** en
`/bands/nirvana/top-20/`: 20 entradas editoriales, 17 con enlace a su ficha y 3
sin historia (*All Apologies*, *Pennyroyal Tea*, *You Know You're Right*) con
nota propia. Lleva `ItemList` + `BreadcrumbList`, canonical propio, enlace
bidireccional con `/bands/nirvana/` y entrada en el sitemap. No se replica en
otras bandas hasta la lectura de 28 días. También se añaden dos overrides de
metadata —solo `/bands/nirvana/` y
`/albums/led-zeppelin/physical-graffiti/`—; las plantillas globales y las otras
38 páginas no cambian.

Umbrales: a 14 días se lee mecanismo (CTR ≥ 1,2 % en las 5 fichas y CLS ≤ 0,05);
a 28 días, clics del TOP 20 (**≥ 25 continúa, ≥ 100 expande**). Si el CTR del
sprint no supera 0,8 % a 14 días, se activa la fase 1b (respuestas directas y
FAQ) y no se añaden más páginas. **Playlists de shorts fuera:** no se curan
playlists nuevas ni se amplían páginas `/videoclip/`; YouTube se mide en YouTube.

### Crecimiento orgánico y CTR no-home (SPEC 33, 2026-12-16)

La ventana GSC 2026-11-17 → 2026-12-14 cierra con 100 clics y 21.887
impresiones (CTR 0,46 %, posición 9,3). La home aporta 37 clics con 561
impresiones (6,60 %); el resto del sitio queda en **63 clics / 21.326
impresiones = 0,30 %**, y las páginas de álbum y banda suman 6.855 impresiones
y 13 clics (0,19 %). El cuello de botella es el clic.

- **Lote de metadatos SPEC 33 (25 páginas):** 17 álbumes y 4 bandas accionables
  con ≥ 100 impresiones, más 4 fichas libres
  (`i-just-cant-stop-loving-you`, `stairway-to-heaven`, `here-comes-the-sun`,
  `jumpin-jack-flash`). Los overrides de banda/álbum viven en
  `src/lib/seo-batch-overrides.ts` (title ≤ 60 y description 120–160) y se
  aplican en `band-seo.ts` / `album-seo.ts`; `src/lib/seo-overrides.ts` y su
  test de la SPEC 30 no se modifican. Las fichas usan
  `content/seo/meta/` + `scripts/apply-story-meta.ts`.
- **Control:** 14 páginas de álbum/banda con 20–99 impresiones quedan sin
  tocar; las fichas en experimentos abiertos (SPEC 30, lote 14 dic, lote 1)
  tampoco se tocan. `/bands/nirvana/` y Physical Graffiti conservan su override
  de la SPEC 30.
- **Medición:** KPI principal CTR no-home (objetivo operativo ≥ 0,60 % a 14
  días y ≥ 0,80 % a 28 días); clics y sesiones orgánicas como secundarios. La
  lectura se atribuye por separado, sin mezclarla con la SPEC 30, la SPEC 32,
  el lote 14 dic ni el lote 1.
- **Estado (2026-12-16):** `npm test`, `lint`, `tsc` y `build` en verde.
  Metadatos de las 4 fichas aplicados en la base de producción el 2026-12-16
  16:35 UTC (4 `update`, backup en
  `content/seo/meta/backup/2026-12-16T16-35-03-512Z/meta.json`, manifiesto
  actualizado; segunda pasada 13 `noop`) y código desplegado con el merge a
  `main`. La verificación SERP de EE. UU. no pudo ejecutarse; el usuario
  confirmó que no puede validarla y autorizó aplicar/desplegar documentando la
  limitación (dispensa explícita concedida el 2026-12-29). La medición a 14/28
  días y la ampliación a las páginas en experimento quedan pendientes.
- **Detalle:** `specs/33-crecimiento-organico-ctr-fill-medicion.md`.

### Lectura 2026-12-18 (SPEC 34)

GSC hasta 2026-12-16; GA4/AdSense hasta 2026-12-17. El salto del 6 de diciembre
se consolida y cambia la base de trabajo:

| Ventana GSC | Clics | Impresiones | CTR | Posición media |
| --- | ---: | ---: | ---: | ---: |
| 19 nov → 5 dic (pre-salto) | 15 | 1.184 | 1,27 % | 15,0 |
| 6 → 16 dic (post-salto) | 102 | 24.351 | 0,42 % | 8,96 |
| **7 → 16 dic (run-rate, 10 días)** | **95** | **24.079** | **0,395 %** | **8,96** |

- El run-rate es **~9,5 clics/día (~285 clics/mes)** y ~2.400 impresiones/día,
  con posición media ponderada 8,96. El problema ya no es el volumen absoluto de
  clics frente a 55/mes (meta superada), sino convertir impresiones en clic:
  **no-home 68 / 23.676 = 0,287 %** frente a home 27 / 403 = 6,70 %. Las 28
  jornadas completas (19 nov–16 dic) cierran en 117 clics / 25.535 impresiones,
  CTR 0,46 % y posición 9,24.
- **Por sección (28 días, 19 nov → 16 dic):** home 614 / 43 (7,0 %);
  `/read/*` 16.041 / 49 (0,31 %); `/albums/*` 6.595 / 13 (0,20 %);
  `/bands/*` 1.944 / 6 (0,31 %).
- **Top de páginas (7–16 dic):** `smooth-criminal` 2.385 / 1 (0,04 %),
  `dont-cry` 1.667 / 7, `we-are-the-world` 1.492 / 4,
  `another-one-bites-the-dust` 1.410 / 4, `patience` 1.398 / 6,
  `polly` 1.107 / 10 (0,90 %), `killer-queen` 1.046 / 6 (0,57 %),
  `physical-graffiti` (álbum) 1.026 / 1, `/bands/nirvana/` 773 / 2.
- **Intención:** de 2.236 consultas visibles, solo **23 tuvieron clics**. Las
  mayores son de intención baja o potencialmente *zero-click*: `physical
  graffiti` 886/0, `another one bites the dust meaning` 616/0, `annie are you
  ok` 569/0, `beggars banquet` 311/0, `hot space` 129/0, `what genre is
  nirvana` 111/0, `gnr lies` 93/0, `appetite for destruction` 79/0, `killer
  queen meaning` 83/0, `drain you nirvana meaning` 69/0, `breed nirvana
  meaning` 66/0. Sigue siendo **hipótesis** hasta la verificación SERP de EE. UU.
  pendiente de la SPEC 33.
- **Decisiones:** no se toca ninguna página en ventana activa antes de su fecha
  de lectura (lote 14 dic 29/30 dic; lote 1 SPEC 18 31 dic; SPEC 30 7 ene;
  lote SPEC 33 y Fase 2 30 dic / 13 ene; SPEC 32 sus lecturas). El siguiente
  trabajo de CTR debe priorizar intención de significado/historia/autoría sobre
  letras y nombres de álbum, y requiere verificación SERP previa (dispensada
  explícitamente por el usuario el 2026-12-29; limitación documentada). Las metas de
  clics y CTR se actualizan en
  [`00-objetivos-y-kpis.md`](00-objetivos-y-kpis.md) y
  [`07-adquisicion-youtube-y-search.md`](07-adquisicion-youtube-y-search.md).
- **Detalle:** `specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md`.

### Triage de consultas (2026-12-18, preparación Fase 2)

Ventana GSC 3–16 dic (14 días): **2.286 consultas visibles, 11.511 impresiones
y 31 clics; solo 23 consultas tienen algún clic**. Las 60 consultas con más
impresiones suman 5.225 impresiones y 10 clics. Se prioriza
**significado/historia/autoría** (469 consultas / 4.254 impresiones / 10 clics
en la clasificación heurística) y se documentan como **no perseguibles**
ad-libs (`annie are you ok` 569/0), nombres/tracklist/fecha de álbum
(`physical graffiti` 886/0, `beggars banquet` 311/0, etc.) y solo-letra
(0 clics). El top 60 aterriza en páginas que están en ventanas activas
(29/30 dic, 31 dic, 7 ene, 30 dic/13 ene; SPEC 32): **no hay páginas
desbloqueadas con volumen material del 18 al 30 dic** y no se fuerza lote.
Verificación SERP de EE. UU. (`gl=us&hl=en`) intentada el 2026-12-18 y bloqueada
por anti-bot; **dispensa explícita concedida por el usuario el 2026-12-29**
(la verificación no se presenta como hecha; limitación documentada). Detalle,
tabla top 60 y borradores propuestos (no aplicados) en
[`08-triage-consultas-ctr-2026-12-18.md`](08-triage-consultas-ctr-2026-12-18.md).

### Triage de la caída del 17–19 de diciembre (2026-12-21, SPEC 35)

GSC hasta el 2026-12-19 (el 20 dic aún no está publicado al consultar). La
semana 14–19 suma **41 clics / 9.336 impresiones / posición ponderada 9,64**
frente a **68 clics / 17.834 impresiones / posición 8,86** en 7–13;
impresiones/día caen ~39 % (2.547,7 → 1.556,0) y clics/día ~30 % (9,71 → 6,83).
La posición diaria pasa de 9,22 (14 dic) y 9,20 (15) a 9,35 (16), 9,73 (17),
10,85 (18) y 10,78 (19). La caída es amplia por dispositivo y país
(EE. UU. −53 %, Reino Unido −42 %, Australia −54 %, Canadá −47 %), se
concentra en `/read/*` (−58 % en la suma por página) y afecta tanto a
significado/historia (−60 % en consultas visibles) como a letra/ad-lib (−75 %)
y álbum/navegación (−28 %).

El triage descarta problema técnico en las 6 URLs inspeccionadas (todas `PASS`,
indexadas, canónica propia) y **no sostiene como causa el lote de metadatos del
16 dic** (lote −26,4 % frente a control álbum/banda −29,1 %; `/read/*` sin lote
−58,8 %; `better-man` ya cayó el 11–12 dic). No se revierten metadatos ni se
tocan páginas en ventana activa. Se vigila el 20 dic y la siguiente semana; si
persiste o se extiende, se abrirá SERP de EE. UU. y matriz página × consulta.
Detalle en
[`../medicion/07-triage-gsc-2026-12-21.md`](../medicion/07-triage-gsc-2026-12-21.md).

**Actualización 2026-12-22 (20 dic ya publicado, ventana 14–20 completa):** la
semana 14–20 suma **44 clics / 10.164 impresiones / posición 9,74** frente a
68 / 17.834 / 8,86 en 7–13 (impresiones/día −43,0 %, clics/día −35,3 %); el
20 dic marca el mínimo de la serie con 3 clics / 828 impresiones / posición
10,83. La caída persiste y se amplía a `/read/*` (−54,3 %), `/bands/*`
(−42,9 %) y a los tres dispositivos; la matriz página × consulta muestra
caídas en casi todas las consultas de `another-one-bites-the-dust`,
`smooth-criminal`, `polly` y `better-man`. Sin evidencia técnica ni de
metadatos: no se toca contenido, páginas ni anuncios. **Pendiente:** comprobación
SERP de EE. UU. (manual) con intento documentado o dispensa explícita
(**dispensa concedida por el usuario el 2026-12-29**); próxima lectura semanal
el lunes 28 dic. Todo el detalle y la matriz están en
[`../medicion/07-triage-gsc-2026-12-21.md`](../medicion/07-triage-gsc-2026-12-21.md).

### Lectura 2026-12-29 (lote de metadatos del 14 dic)

GSC **2026-12-15 → 2026-12-27** (13 de 14 días: el 28 no estaba publicado al
consultar) y GA4 limpio **2026-12-15 → 2026-12-28**. Es la lectura a 14 días del
lote de metadatos + Quick answer aplicado el 14 dic a 4 fichas fuera de la
SPEC 30 (`led-zeppelin/black-dog`, `nirvana/territorial-pissings`,
`michael-jackson/thriller`, `the-beatles/love-me-do`), contra baseline GSC
2026-11-15 → 2026-12-12 (0 clics / 910 imp / 0,00 % / posición 8,1).

| URL | Baseline 28 d (clics / imp / CTR / pos) | Previo 14 d (1–14 dic) | Lectura 13 d (15–27 dic) | Decisión |
| --- | ---: | ---: | ---: | --- |
| `led-zeppelin/black-dog` | 0 / 337 / 0,00 % / 9,1 | 0 / 433 / 0,00 % / 8,4 | 1 / 216 / 0,46 % / 10,3 | Revisar sin revertir |
| `nirvana/territorial-pissings` | 0 / 246 / 0,00 % / 6,0 | 1 / 395 / 0,25 % / 6,1 | 3 / 569 / 0,53 % / 7,9 | Revisar sin revertir (señal positiva) |
| `michael-jackson/thriller` | 0 / 188 / 0,00 % / 8,4 | 1 / 239 / 0,42 % / 8,4 | 0 / 91 / 0,00 % / 9,9 | Revisar sin revertir |
| `the-beatles/love-me-do` | 0 / 139 / 0,00 % / 9,1 | 0 / 182 / 0,00 % / 9,4 | 0 / 175 / 0,00 % / 9,0 | Revisar sin revertir |
| **Total** | **0 / 910 / 0,00 % / 8,1** | **2 / 1.249 / 0,16 % / 7,8** | **4 / 1.051 / 0,38 % / 8,7** | **Mantener sin ampliar** |

- **Resultado:** 4 clics / 1.051 impresiones / CTR 0,38 % / posición 8,7 frente
  a 0/910/0,00 % del baseline y 2/1.249/0,16 % del previo de 14 días. En el
  mismo corte el sitio completo cae −29 % en impresiones/día frente al previo
  (1.495 → 1.065) y el lote cae −9 % (89,2 → 80,8 imp/día); su CTR sube de
  0,16 % a 0,38 %. **GA4 limpio:** 16 sesiones / 10 con interacción (62,5 %) /
  16 PV frente a 16 / 3 (18,8 %) / 16 PV del baseline (muestra mínima, apoyo
  descriptivo).
- **Lectura estratégica:** primera señal **débil y mixta**, no concluyente. Solo
  2 de 4 URLs convierten clic: `territorial-pissings` (3 clics, pero
  impresiones/día +398 % vs baseline y +55 % vs previo, cambio de universo >
  30 %) y `black-dog` (1 clic en `black dog led zeppelin meaning`, 50 imp,
  posición 10,72); ambas pierden entre 1,2 y 1,8 puestos de posición.
  `thriller` (0 clics, pierde impresiones y posición) y `love-me-do` (0 clics,
  estable) no muestran mejora. Las 4 fichas son de intención de significado y
  solo la mitad convirtió, así que la muestra tampoco permite concluir que ese
  estándar baste ni para llevarlo a más páginas. No hay caída de CTR que
  justifique revertir; tampoco evidencia para ampliar el lote.
- **Implicaciones para futuras decisiones SEO:**
  1. **14 días es seguimiento de mecanismo; 28 días es cierre.** Con 4 clics en
     el lote no se decide ampliar ni revertir: la decisión de lote queda para la
     lectura a 28 días (~**2027-01-13**, ventana 2026-12-15 → 2027-01-11), junto
     con SPEC 33 y SPEC 25.
  2. **Comparar contra ventana previa de igual duración y tasa diaria**, no solo
     contra el baseline congelado de 28 días; el salto del 6 dic y la caída
     posterior del sitio distorsionan la comparación cruda. Marcar como
     «revisar sin revertir» cuando las impresiones cambien > 30 %.
  3. **Registrar el rezago de GSC:** el corte de 13/14 días se documenta como
     tal; no se imputa el día faltante ni se presenta como cero. No tocar las 4
     fichas hasta la lectura a 28 días. La dispensa SERP quedó concedida
     explícitamente por el usuario el 2026-12-29 (la verificación no se
     presenta como hecha).
- **Detalle completo:** `docs/estrategia/04-experimentos-contenido.md`
  (sección «Ampliación de CTR fuera de la ventana (2026-12-14)») y
  `specs/TODO.md`. Lectura registrada también en
  [`00-objetivos-y-kpis.md`](00-objetivos-y-kpis.md).

## Prioridades

### P0 — Fundamentos que ya no se tocan

Sitemap, robots, canonicals, schema y SSG con ISR de 60 s se consideran
cerrados. Cualquier cambio que los altere requiere una spec y una verificación
en Search Console.

### P1 — Cobertura de consulta en historias existentes

Para las 22 historias seleccionadas en la SPEC 18, por lotes de 5–6:

1. Reescribir el primer párrafo para responder «quién, cuándo y por qué».
2. Añadir una sección de hechos verificables con fuente.
3. Ampliar el FAQ a las preguntas reales de «People Also Ask».
4. Enlazar 2–3 historias relacionadas dentro del cuerpo, no solo en el sidebar.
5. Registrar `content_updated_at` al aplicar el lote.

El lote 1 (5 fichas) está aplicado y en medición hasta el 2026-12-31. La SPEC 22
cambió la plantilla de ficha el 2026-12-07 (YouTube, anuncios, portada); la
medición no se reinicia y se decide con CTR/posición de GSC. El lote 2
(6 fichas: las 5 más cortas más `smooth-criminal`) tiene JSON y fuentes
preparados, pero no se aplica hasta cerrar esa ventana. Los lotes 3 y 4 también
están redactados y viven en `content/seo/drafts/lote-3/` y `drafts/lote-4/`
para que no se apliquen junto al lote 2. Las 22 fichas de la spec tienen ya
contenido final. Ver [04-experimentos-contenido.md](04-experimentos-contenido.md)
y el procedimiento en
[../operacion/04-contenido-editorial-lotes.md](../operacion/04-contenido-editorial-lotes.md).

### P2 — Arquitectura de enlazado

Completado: índices `/bands/` y `/videos/`, tags principales en cada banda,
migas visibles y en JSON-LD en bandas, y bloque **More stories from {band}** en
la ficha. Toda historia queda alcanzable en ≤3 clics desde el home.

Pendiente: revisar en GSC que los índices no se lean como páginas delgadas y
medir si aportan impresiones propias.

### P3 — Expansión de contenido

Cada nueva historia debe nacer de una consulta con evidencia (GSC o keyword
research), no de una idea suelta. Formato mínimo:

- Título con canción + banda.
- Subtítulo que responda a la intención principal.
- 600–1.200 palabras de cuerpo con hechos atribuidos.
- Letra cuando sea legalmente posible; si no, enlace a fuente autorizada.
- FAQ de 4 preguntas.
- 3 tags como mínimo.
- Portada e imágenes propias o licenciadas.

### P4 — Internacionalización (decisión tomada: solo inglés)

La decisión está en [03-idioma-espanol.md](03-idioma-espanol.md): el sitio se
mantiene solo en inglés y `/es/` responde 301 a `/`. No se añade `hreflang` ni
se traduce la interfaz como sustituto de una versión indexable. La decisión se
revisa con una ventana de 90 días post-DNS y el umbral documentado; si se
supera, se abre una spec aparte con traducción completa y canónicas recíprocas.

## Medición del SEO

- **Search Console:** clics, impresiones, CTR y posición por página y consulta.
  Revisión semanal; las consultas con impresiones y CTR bajo son la cola de
  trabajo editorial.
- **GA4:** sesiones orgánicas, tasa de interacción y profundidad de lectura.
  Mientras el tráfico de centro de datos no esté excluido, los reportes de
  decisión usan **sesiones con interacción**, no sesiones totales.
- **Adquisición:** la conversión YouTube → sitio, la secuencia de fases y la
  revisión de idioma están en
  [07-adquisicion-youtube-y-search.md](07-adquisicion-youtube-y-search.md) y en
  [`specs/25-adquisicion-youtube-y-search.md`](../../specs/implementados/25-adquisicion-youtube-y-search.md).
- **Lighthouse / CrUX:** LCP, CLS e INP en móvil. Un anuncio nuevo no puede
  empeorar CLS por encima de 0,1.

## Reglas editoriales

- Una URL por canción y banda. No se duplica contenido para variantes de título.
- El `title` no promete algo que el cuerpo no responda en los primeros párrafos.
- Las fuentes de hechos se citan en el cuerpo; nada de «se dice que».
- Las imágenes de cuerpo llevan `alt` descriptivo, `width`, `height` y
  `loading` (367 de 368 auditadas el 2026-12-07).
- No se indexan páginas de búsqueda, filtros vacíos ni páginas de error.

## Backlog SEO (orden tentativo)

1. ~~Auditar `alt` y tamaños de imagen en las 75 historias.~~ Casi cerrado el
   2026-12-07: 367 de 368 imágenes con los cuatro atributos; falta la etiqueta
   vacía de `pearl-jam/daughter`, pendiente de corrección puntual porque no
   entra en la SPEC 18.
2. Releer la posición de las 5 fichas más impresionadas el 2027-01-04 y cerrar
   la medición del lote 1.
3. Aplicar los lotes 2–4 de la SPEC 18 sin solaparlos.
4. Evaluar páginas de lista por banda («Best songs», «Stories behind»).
5. Validar JSON-LD con el validador de schema.org.
6. Revisar la decisión de idioma con la ventana de 90 días post-DNS
   ([03-idioma-espanol.md](03-idioma-espanol.md)).
