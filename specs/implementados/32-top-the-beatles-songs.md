# SPEC 32 — TOP The Beatles Songs: playlist vertical, página propia y anuncios

> **Estado:** Implementada en código (2026-12-14, rama `spec-32-top-beatles-songs`); lectura a 14/28 días pendiente.
> **Depende de:** SPEC 24 (shorts y `short_to_story`), SPEC 22 (fachada de vídeo y `AdSlot` con carga diferida), SPEC 29 y SPEC 31 (política de anuncios: sin Auto Ads, anclas ni sticky; bloques manuales con altura reservada), SPEC 30 (patrón de página TOP y JSON-LD), SPEC 09 (medición).
> **Fecha:** 2026-12-14
> **Objetivo:** Crear un experimento alrededor de la playlist vertical `PLK3tj8T5ktko` de The Beatles: una sección compacta en `/bands/the-beatles/` sobre «Listen Full Album», una página nueva `/top-the-beatles-songs/` con todos los vídeos de la playlist, botón al artículo cuando exista ficha de la canción y anuncios manuales en la página nueva.

## Petición de origen

- En la página de The Beatles, arriba de la sección «Listen Full Song» (en el código actual el encabezado es **«Listen Full Album»**, `AlbumShelf`), añadir la sección **«TOP The Beatles Songs»** con las **5 primeras miniaturas verticales** de la playlist `https://studio.youtube.com/playlist/PLK3tj8T5ktko` y un enlace a la página nueva.
- Crear la página **`/top-the-beatles-songs/`** con **todos los vídeos** de la lista de reproducción.
- El **nombre de la canción viene en la descripción del vídeo**.
- Si la canción tiene un artículo en el sitio, añadir un **botón hacia el artículo**.
- Añadir **algunos anuncios** en la nueva sección/página.
- Registrado como **nuevo experimento** con hipótesis, línea base, ventana de 14/28 días y decisión.

## Cotejo del grilling (2026-12-14)

Consultas ejecutadas contra YouTube Data API v3 con OAuth del canal inglés, PostgreSQL del sitio, GA4 `443516093` (America/Mexico_City, MXN) y GSC `https://storiesbehindsongs.com/`.

| Afirmación del borrador | Dato real | Veredicto |
| --- | --- | --- |
| La playlist podía tener más de 30 entradas | `contentDetails.itemCount = 30`; los 30 son Shorts de `PT1M1S`; canal `UCn2pVT9umoWZ8pZxUcsbwXA` | **Cerrado: 30 vídeos** |
| El script necesitaba OAuth o `YOUTUBE_API_KEY` sin verificar | El token OAuth del canal inglés refresca correctamente con scope `youtube.readonly` y devuelve playlist, items y descripciones | **Verificado**; usar el OAuth existente |
| Miniatura `hqdefault` para los Shorts | `hqdefault.jpg` mide 480×360 (horizontal); `oar2.jpg` mide 720×1280 (vertical) y responde 200 en los 30 vídeos; `frame0.jpg` 268×480, también 30/30 | **Corregido**: usar `oar2.jpg` con fallback `hqdefault.jpg` |
| Guardar `description` completa en el JSON | La descripción repite la promo de `storiesbehindsongs.com`; no hace falta para renderizar | **Corregido**: guardar `songRaw` y no la descripción entera |
| `SLOT_IN_ARTICLE` entre tarjetas y multiplex de 280 px | El patrón probado en home es `SLOT_IN_FEED` con `layoutKey` dentro de la cuadrícula; el multiplex de `AdSlot` se monta con `minHeight="360px"` | **Corregido** |
| Clics al artículo medidos solo como navegación interna | Ya existe `short_to_story` y `TrackedLinkButton`; basta añadir un valor de `location` | **Corregido**: reutilizar `short_to_story` |
| Éxito = ≥ 25 sesiones y ≥ 10 clics a artículos en 28 días | `/bands/the-beatles/` tuvo **2 páginas vistas / 2 sesiones** en 28 días (GA4, 2026-11-16 → 2026-12-13), 0 impresiones AdSense y 0 MXN; GSC: 17 impresiones, 0 clics, CTR 0 %, posición 12,4 | **Corregido**: umbral desproporcionado y sin fuente de tráfico |
| «Idempotente salvo `updatedAt`» | Si cada ejecución cambia `updatedAt`, el archivo no es idempotente | **Corregido**: solo actualizar `updatedAt` cuando cambia contenido |
| Enlace a artículos con solo lectura en build | La página puede ser ISR como la de banda; una ficha nueva no debería requerir redeploy | **Corregido**: `revalidate = 60` |

### Hallazgos de la verificación previa (2026-12-14)

La URL de Studio no es accesible sin sesión, pero la playlist es pública en `https://www.youtube.com/playlist?list=PLK3tj8T5ktko` y accesible por API:

- Título de la playlist: **«TOP The Beatles Song»**; propietario: canal «Stories behind the Songs» (`UCn2pVT9umoWZ8pZxUcsbwXA`).
- **30 vídeos**, todos Shorts verticales de 1:01 (`PT1M1S`), en un orden estable.
- La descripción de cada vídeo tiene el formato `«<Canción> by #thebeatles»` en su primera línea, seguida de la promo de `storiesbehindsongs.com`.
- Hay **erratas y duplicados** en las descripciones reales:
  - `OLi8rPfLS-k` → `Black Birld by #thebeatles` (debe mostrarse «Blackbird»).
  - `mFkQcEMo6RU` → `I Want to Hold you Hand by #thebeatles` (la ficha es `i-want-to-hold-your-hand`).
  - `SZSy4GcjyEE` → `A Hard Day’s Nightn by #thebeatles` (sobra la `n` final; apóstrofe tipográfico).
  - `aY6YXDe6ROI` y `T8zxHe_gSak` → ambos con `Don’t Let Me Down by #thebeatles` (dos vídeos de la misma canción).
  - `B3TUhyXhgBQ` → `She loves you by #thebeatles` (minúsculas).
- Las 9 fichas de The Beatles existentes en la base son: *All You Need Is Love*, *Come Together*, *Help*, *Here Comes the Sun*, *Hey Jude*, *I Want to Hold Your Hand*, *Let It Be*, *Love Me Do* y *Yesterday*. Con normalización tolerante más los overrides de erratas, **las 9 canciones con artículo en las 30 entradas muestran botón**.
- `VideoFacade` ya admite `orientation="portrait"`; `AdSlot` ya reserva altura y carga diferida.
- Miniatura vertical: los 30 vídeos sirven `https://i.ytimg.com/vi/<id>/oar2.jpg` (720×1280) y `frame0.jpg` (268×480); `hqdefault.jpg` es 480×360 horizontal y al recortarlo a 9:16 pierde gran parte de la imagen.

Mapa de las 30 entradas (orden de la playlist → canción extraída → artículo):

| # | Video ID | Canción (descripción) | Artículo |
| ---: | --- | --- | --- |
| 1 | `xFRQiPkt0hg` | Here Comes The Sun | `/read/the-beatles/here-comes-the-sun/` |
| 2 | `PCL3_y2rEfk` | Come Together | `/read/the-beatles/come-together/` |
| 3 | `8fPv6gHiDmE` | Let it be | `/read/the-beatles/let-it-be/` |
| 4 | `qd3urung8gM` | Yesterday | `/read/the-beatles/yesterday/` |
| 5 | `KHQ__uYgbXU` | Hey Jude | `/read/the-beatles/hey-jude/` |
| 6 | `OLi8rPfLS-k` | Black Birld → override «Blackbird» | — |
| 7 | `O941GbqUAZU` | Twist And Shout | — |
| 8 | `O6YJI7i2mNo` | In My Life | — |
| 9 | `mFkQcEMo6RU` | I Want to Hold you Hand → override | `/read/the-beatles/i-want-to-hold-your-hand/` |
| 10 | `sXoetUD2U7k` | Something | — |
| 11 | `xgYRhX2TS48` | Help! | `/read/the-beatles/help/` |
| 12 | `-xn5CyZV24s` | Eleanor Rigby | — |
| 13 | `izNV9enbecg` | While My Guitar Gently Weeps | — |
| 14 | `A00A8aFFATo` | Ob-La-Di, Ob-La-Da | — |
| 15 | `RVZ58lrndkc` | And I Love Her | — |
| 16 | `culEtmOqOm8` | Love Me Do | `/read/the-beatles/love-me-do/` |
| 17 | `JHUwffumRpk` | Norwegian Wood | — |
| 18 | `SZSy4GcjyEE` | A Hard Day’s Nightn → override | — |
| 19 | `aY6YXDe6ROI` | Don’t Let Me Down | — |
| 20 | `T8zxHe_gSak` | Don’t Let Me Down (duplicado) | — |
| 21 | `XA53PAgyDd8` | All You Need Is Love | `/read/the-beatles/all-you-need-is-love/` |
| 22 | `1j5sHfBAE84` | Lucy In The Sky With Diamonds | — |
| 23 | `M4DOFXJhbsc` | Get Back | — |
| 24 | `wcol42RsVvk` | All My Loving | — |
| 25 | `NEc74nk4b70` | I Saw Her Standing There | — |
| 26 | `_7xFOsifW6U` | Day Tripper | — |
| 27 | `MKDfuir-RKY` | Can’t Buy Me Love | — |
| 28 | `9QpGL4-8IjU` | Ticket To Ride | — |
| 29 | `Gu5VL4PLC5k` | Oh! Darling | — |
| 30 | `B3TUhyXhgBQ` | She loves you | — |

### Línea base medida (2026-11-16 → 2026-12-13)

| Fuente | Métrica de `/bands/the-beatles/` | Valor |
| --- | --- | ---: |
| GA4 | Páginas vistas / sesiones | 2 / 2 |
| GA4 | Impresiones AdSense / ingreso | 0 / MXN 0 |
| GSC | Impresiones / clics / CTR / posición | 17 / 0 / 0 % / 12,4 |
| GA4 | Páginas vistas en `/read/the-beatles/*` | 16 (más 1 legacy `/leer/the-beatles/...` y 1 `/bandas/the-beatles/`) |
| — | `/top-the-beatles-songs/` | 0 (no existe) |

Lectura del grilling: la página de banda recibe **2 sesiones en 28 días**. La página nueva no tendrá tráfico propio salvo el enlace desde la banda y el que llegue de YouTube/directo; cualquier umbral de decenas de sesiones sería inventado. La lectura será de mecanismo (¿se reproduce? ¿se pulsa al artículo?) y el resultado de tráfico se reporta como observación.

## Decisiones cerradas en el grilling (2026-12-14)

1. **Snapshot versionado, no petición en vivo.** El build no llama a YouTube. `scripts/sync-beatles-playlist.ts` lee la playlist con el OAuth del canal inglés y escribe `content/top-beatles-songs.json`; el JSON se commitea.
2. **30 vídeos, todos listados y sin deduplicar.** La página nueva muestra las 30 entradas en orden de playlist. Los dos vídeos de *Don’t Let Me Down* son dos tarjetas.
3. **Nombre de la canción desde la descripción** con overrides por `youtubeId` para las 3 erratas conocidas. El JSON guarda `song` (visible) y `songRaw` (extraído), no la descripción completa.
4. **Miniatura vertical real.** `VideoFacade` en orientación `portrait` pasa a intentar `oar2.jpg` (720×1280) y cae a `hqdefault.jpg` si falla. Se añade `youtubeVerticalThumbnails(id)` en `src/lib/video-facade.ts` con test; `youtubeShortThumbnail()` y `short-seo.ts` no cambian.
5. **Sección compacta en `/bands/the-beatles/` encima de `AlbumShelf`** («Listen Full Album»): título `TOP The Beatles Songs`, las 5 primeras miniaturas verticales, cada una enlaza a `/top-the-beatles-songs/#video-<id>`, y un botón visible `See all 30 songs →`. No reproduce dentro de la sección. Solo The Beatles.
6. **Página `/top-the-beatles-songs/` con ISR (`revalidate = 60`)** y cuadrícula responsive (2 columnas móvil, 3 tableta, 6 a 1440 px; 6 es divisor de 6, 18 y 30 para que los anuncios caigan en un límite de fila). Cada tarjeta: `VideoFacade` vertical, canción y, solo si hay ficha, los botones `Read the story` (sin flecha, hacia `/read/the-beatles/<slug>/`) y `Full Song` (hacia `/videos/the-beatles/<slug>/`). Las historias de The Beatles se consultan en cada regeneración, de modo que una ficha nueva aparece sin redeploy.
7. **Enlace a artículo por coincidencia normalizada** título↔canción; override `story` manda. Un `story` de override inexistente rompe el build.
8. **Tres anuncios manuales solo en la página nueva**, con patrones ya probados y slots existentes:
   - Después del vídeo **6**: `SLOT_HOME` display `auto`, `minHeight="250px"`, fuera de la cuadrícula.
   - Después del vídeo **18**: `SLOT_IN_FEED` dentro de la cuadrícula con `format="fluid"`, `layoutKey={NEXT_PUBLIC_ADSENSE_IN_FEED_LAYOUT_KEY}`, `minHeight="320px"` y `col-span-2 sm:col-span-1`, igual que el home.
   - Al cierre, después del vídeo **30**: `SLOT_MULTIPLEX` `format="autorelaxed"`, `minHeight="360px"`.
   - Ningún bloque antes del primer vídeo; sin Auto Ads, anclas, sticky ni slots nuevos. `/bands/the-beatles/` conserva exactamente 1 bloque (el display de cierre actual).
9. **Sin eventos nuevos.** Se reutilizan `video_play` con `location: "top_beatles_songs"` y `short_to_story` con `location: "top_beatles_songs"` (botón del artículo vía `TrackedLinkButton`). Ambos valores se documentan en `docs/medicion/01-taxonomia-eventos.md` antes de implementar.
10. **Éxito realista y observacional.** A 14 días se lee mecanismo: al menos 1 `video_play` o 1 `short_to_story` con `location=top_beatles_songs`, CWV verdes y sin regresión en `/bands/the-beatles/`. A 28 días: mantener si hubo ≥ 1 clic a artículo y guardarraíles verdes; expandir a otras bandas solo si además la página acumula ≥ 10 sesiones y ≥ 3 clics a artículos. Con 0 sesiones, la página se queda como contenido y la palanca siguiente es distribuir su enlace desde YouTube (fuera de esta spec).

## Decisiones de diseño

1. **Fuente de la verdad: snapshot versionado.** `content/top-beatles-songs.json` con `version`, `playlistId`, `band`, `updatedAt` y `videos[]` (`youtubeId`, `song`, `songRaw`, `title`, `publishedAt?`). El script manual usa el OAuth del canal inglés (`~/.config/gcloud/youtube/channels.json`, entrada `stories`), verifica que el `channelId` de la playlist sea `UCn2pVT9umoWZ8pZxUcsbwXA` y no guarda credenciales en el repo.
2. **Extracción del nombre.** `parseSongFromDescription(description)` toma la primera línea, exige el sufijo ` by #thebeatles` (insensible a mayúsculas) y devuelve el texto previo recortado. Si no cumple el formato, el script avisa y usa el título del vídeo como respaldo, sin abortar.
3. **Overrides.** `content/top-beatles-songs.overrides.json`: `{ [videoId]: { song?: string; story?: string } }`. Arranca con:
   - `OLi8rPfLS-k`: `{ "song": "Blackbird" }`
   - `mFkQcEMo6RU`: `{ "song": "I Want to Hold Your Hand" }`
   - `SZSy4GcjyEE`: `{ "song": "A Hard Day's Night" }`
4. **Coincidencia con fichas.** Normalizar: minúsculas, sin diacríticos, apóstrofes tipográficos → rectos, signos de puntuación fuera (`Help!` → `help`) y espacios colapsados. Coincidencia exacta con el título de la historia de The Beatles; si hay `story` en overrides, manda y se valida contra la base. Sin coincidencia no hay botón.
5. **Render de la sección compacta.** `TopBeatlesSongsTeaser` recibe las 5 primeras entradas ya resueltas. Miniaturas `aspect-[9/16]` con `oar2.jpg` y `onError` a `hqdefault.jpg`, `loading="lazy"`, `width`/`height` explícitos. Enlace visible a `/top-the-beatles-songs/` y cada miniatura a su ancla.
6. **Render de la página nueva.** `src/app/top-the-beatles-songs/page.tsx` con `export const revalidate = 60`. Carga el JSON con un loader validado (`loadBeatlesPlaylist`), consulta las historias de The Beatles y resuelve slugs. Breadcrumb `Home › Bands › The Beatles › TOP The Beatles Songs`, enlace de vuelta a `/bands/the-beatles/` e intro breve en inglés. Cada tarjeta con `id={`video-${youtubeId}`}`.
7. **Anuncios.** Solo en la página nueva, con `AdSlot` y las posiciones cerradas en el grilling. Si la playlist tuviera menos entradas que un umbral, el bloque correspondiente se omite; si faltan variables de entorno, `AdSlot` no renderiza.
8. **SEO.** `generateMetadata`: title `Top The Beatles Songs: Videos & Stories`, description ≤ 160 con `top Beatles songs` e historias, canonical `/top-the-beatles-songs/`, Open Graph `website` con logo de The Beatles. JSON-LD `BreadcrumbList` e `ItemList` de 30 elementos (posición, nombre, URL de la ficha si existe o URL del Short en YouTube si no). Sin `VideoObject` masivos. Alta en `src/app/sitemap.ts` con `priority: 0.7` y `lastModified` de `updatedAt`.
9. **Medición y registro.** Fila nueva en la tabla de experimentos de `docs/estrategia/02-monetizacion-adsense.md` y ficha del experimento en `docs/estrategia/04-experimentos-contenido.md` con la línea base de arriba. `VideoLocation` gana `"top_beatles_songs"`; `short_to_story` documenta el nuevo `location`.

## Datos y validación

`src/lib/top-beatles-songs.ts` (puro, tests en `src/lib/top-beatles-songs.test.ts`):

```ts
export type BeatlesPlaylistVideo = {
  youtubeId: string; // 11 caracteres [A-Za-z0-9_-]
  song: string; // nombre visible, con override aplicado
  songRaw: string; // extraído de la descripción antes del override
  title: string; // título del vídeo en YouTube
  publishedAt?: string; // ISO 8601
};

export type BeatlesPlaylist = {
  version: 1;
  playlistId: "PLK3tj8T5ktko";
  band: "the-beatles";
  updatedAt: string; // ISO date YYYY-MM-DD
  videos: BeatlesPlaylistVideo[];
};

export function parseSongFromDescription(description: string): string | null;
export function normalizeSongTitle(title: string): string;
export function matchStorySlug(
  song: string,
  stories: { slug: string; title: string }[],
  overrideStory?: string,
): string | null;
export function parseBeatlesPlaylist(value: unknown): ParseResult<BeatlesPlaylist>;
```

Reglas de validación:

- `version === 1`, `playlistId` exacto, `band === "the-beatles"`, `updatedAt` ISO válido y `videos.length >= 1`.
- `youtubeId` único y de 11 caracteres; `song` y `songRaw` de 1–120 caracteres.
- `parseSongFromDescription`: acepta `Here Comes The Sun by #thebeatles ` con espacios sobrantes; rechaza cadenas sin ` by ` o sin `#thebeatles`.
- `normalizeSongTitle`: mayúsculas/minúsculas, `Don’t`/`Don't` y `Help!`/`Help` normalizan igual.
- `matchStorySlug`: coincidencia exacta normalizada; `overrideStory` manda y se valida contra las historias proporcionadas.
- Tests de integración del archivo: 30 vídeos; los 5 primeros son los de la tabla; las 9 canciones con ficha resuelven su slug y las canciones sin ficha devuelven `null`; los 3 overrides se aplican.

`scripts/sync-beatles-playlist.ts`:

- Por defecto `--dry-run`; con `--apply` escribe `content/top-beatles-songs.json` y nunca toca `content/top-beatles-songs.overrides.json`.
- `playlistItems.list` paginado (`maxResults=50`, `pageToken`) + `videos.list` por lotes de 50 (`snippet`, `contentDetails`); conserva el orden de la playlist.
- Refresca el token OAuth del canal inglés con el client/token de `~/.config/gcloud/youtube/`; si no hay credenciales o el refresh falla, sale con error claro y no sobrescribe el JSON. Comprueba `playlist.snippet.channelId`.
- Excluye entradas privadas/eliminadas que la API no devuelva; si el resultado queda vacío, aborta sin sobrescribir.
- **Idempotente de verdad:** compara el contenido (sin `updatedAt`) con el JSON actual; si no cambia, `--apply` no escribe ni modifica `updatedAt`. `--dry-run` informa altas, bajas, cambios de orden o de `songRaw`.

## Medición y experimento

- **Hipótesis:** llevar la playlist vertical de The Beatles a una página propia con enlaces a las fichas y anuncios manuales aumenta las reproducciones y las visitas a fichas de The Beatles desde la página de banda sin empeorar Core Web Vitals ni la experiencia móvil.
- **Línea base (congelada arriba, 2026-11-16 → 2026-12-13):** `/bands/the-beatles/` 2 pv / 2 sesiones, 0 impresiones, 0 MXN; GSC 17 impresiones, 0 clics, CTR 0 %, posición 12,4; `/read/the-beatles/*` 16 pv; página nueva 0.
- **Ventana:** 14 días para mecanismo y 28 días para decisión. Regla del proyecto: con < 1.000 impresiones/mes la lectura es observación, sin significancia.
- **KPIs:** sesiones y páginas vistas de `/top-the-beatles-songs/`; `video_play` y `short_to_story` con `location=top_beatles_songs`; `ad_slot_view` y `ad_impression` de la página; páginas/sesión y engagement.
- **Guardarraíles:** CLS ≤ 0,05 y LCP ≤ 2,5 s en `/top-the-beatles-songs/` (mediana de 3 con `npm run perf:audit`); `/bands/the-beatles/` no pierde sesiones ni clics a fichas de forma sostenida; sin scroll horizontal a 390 px.
- **Decisión a 28 días:**
  - **Mantener** si hubo ≥ 1 `short_to_story` y guardarraíles en verde; los anuncios se conservan si `ad_slot_view > 0` y CLS/LCP no empeoran.
  - **Expandir a otras bandas** solo si además hay ≥ 10 sesiones en la página y ≥ 3 clics a artículos con guardarraíles verdes.
  - **Ajustar CTA** si hay `video_play` pero 0 `short_to_story`; **retirar bloques intermedios** si empeoran CWV o engagement.
  - **Si 0 sesiones:** la página se mantiene como contenido y se registra que falta distribución; la siguiente palanca (enlace desde la playlist/canal de YouTube) queda fuera de esta spec.

## Criterios de aceptación

1. `/bands/the-beatles/` muestra la sección `TOP The Beatles Songs` inmediatamente encima de `Listen Full Album`, con exactamente **5 miniaturas verticales** (`aspect-[9/16]`, `oar2.jpg` con fallback `hqdefault.jpg`) correspondientes a las 5 primeras entradas de la playlist en su orden, y un enlace visible a `/top-the-beatles-songs/`.
2. Cada miniatura de la sección enlaza a `/top-the-beatles-songs/#video-<id>`; ninguna otra página de banda muestra la sección; `/bands/the-beatles/` conserva exactamente 1 bloque `data-ad-slot`.
3. `/top-the-beatles-songs/` responde 200 y lista los **30 vídeos** de `content/top-beatles-songs.json` en orden de playlist, incluidas las dos tarjetas de *Don’t Let Me Down*; cada tarjeta tiene ancla `#video-<id>`, miniatura vertical y `VideoFacade` en orientación `portrait` (con `oar2.jpg` y fallback `hqdefault.jpg`) que inserta el iframe solo al hacer clic y emite `video_play` con `location=top_beatles_songs`.
4. El nombre visible sale de la descripción (`parseSongFromDescription`) con los overrides aplicados; se ven `Blackbird`, `I Want to Hold Your Hand` y `A Hard Day's Night` corregidos y se conserva `songRaw`.
5. Las canciones con ficha muestran el botón `Read the story` (sin flecha) hacia `/read/the-beatles/<slug>/` (las 9: Here Comes the Sun, Come Together, Let It Be, Yesterday, Hey Jude, I Want to Hold Your Hand, Help, Love Me Do y All You Need Is Love), que emite `short_to_story` con `location=top_beatles_songs`, y el botón `Full Song` hacia `/videos/the-beatles/<slug>/`. Las canciones sin ficha (p. ej. Blackbird, In My Life, Something, Eleanor Rigby) no muestran botón.
6. Un `story` de override inexistente rompe el build; el script en `--dry-run` no escribe y en `--apply` es idempotente sin cambios (no toca `updatedAt`) y preserva overrides.
7. `/top-the-beatles-songs/` sirve exactamente 3 bloques `data-ad-slot` distintos: display `SLOT_HOME` tras el vídeo 6, `SLOT_IN_FEED` con `layoutKey` tras el vídeo 18 y `SLOT_MULTIPLEX` (`autorelaxed`, 360 px) al cierre; ninguno antes del primer vídeo y sin `data-ad-slot` duplicado.
8. La página nueva tiene title/description propios, canonical `/top-the-beatles-songs/`, Open Graph, `BreadcrumbList` + `ItemList` JSON-LD válido con 30 posiciones, enlaces de vuelta a la banda y a las 9 fichas, y figura en `/sitemap.xml` con `lastModified` de `updatedAt`; revalida cada 60 s.
9. `npm run lint`, `npx tsc --noEmit`, `npm test` (incluidos parsing, normalización, coincidencia, `youtubeVerticalThumbnails`) y `npm run build` pasan sin errores.
10. `docs/estrategia/02-monetizacion-adsense.md`, `docs/estrategia/04-experimentos-contenido.md`, `docs/medicion/01-taxonomia-eventos.md` (`location=top_beatles_songs` en `video_play` y `short_to_story`), `CLAUDE.md` y `specs/TODO.md` registran el experimento, la línea base y el estado.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| La playlist cambia (vídeos nuevos, privados o reordenados) | Snapshot en `content/top-beatles-songs.json` + script manual; el build no depende de YouTube; `--dry-run` muestra el diff. |
| Erratas o formatos distintos en las descripciones | Overrides versionados por `youtubeId`; fallback al título del vídeo con aviso en el script. |
| Duplicados o canciones sin ficha | Se listan los 30 vídeos sin deduplicar; sin coincidencia no se muestra botón. |
| `oar2.jpg` no existe en algún Short futuro | `VideoFacade` cae a `hqdefault.jpg` en `onError`; los 30 actuales responden 200. |
| Anuncios empujan el contenido o provocan CLS | Tres bloques con altura reservada y carga diferida, ninguno antes del primer vídeo; guardarraíles CLS/LCP y retirada si fallan. |
| La página nueva recibe casi 0 tráfico (banda con 2 sesiones/28 días) | Se declara lectura observacional; no se inventan umbrales; la distribución desde YouTube se trata como acción aparte. |
| Canibalización de `/bands/the-beatles/` | La sección compacta enlaza a la página nueva y a fichas; se mide sesiones y clics a `/read/the-beatles/*` antes/después. |
| Token OAuth caducado o sin permisos | El refresh se probó el 2026-12-14 con scope `youtube.readonly`; si falla, el script sale sin sobrescribir el JSON. |
| La página nueva es fina para SEO | Contenido original mínimo (intro), `ItemList`, enlaces a las 9 fichas y utilidad real de vídeo; si a 28 días no hay clics ni sesiones, no se replica. |

## Plan de implementación

1. **Fase 0 — línea base y aprobación.** Ya congelada en esta spec (2026-11-16 → 2026-12-13); confirmar overrides iniciales y texto introductorio en inglés antes de codificar.
2. **Fase 1 — datos.** Crear `src/lib/top-beatles-songs.ts` y sus tests (TDD); crear `content/top-beatles-songs.overrides.json` y `scripts/sync-beatles-playlist.ts`; ejecutar dry-run/apply para generar `content/top-beatles-songs.json` con los 30 vídeos.
3. **Fase 2 — UI y video.** Añadir `youtubeVerticalThumbnails` a `src/lib/video-facade.ts` y usarlo en `VideoFacade` portrait; crear `TopBeatlesSongsTeaser` y montarlo en `/bands/the-beatles/` encima de `AlbumShelf`; crear `src/app/top-the-beatles-songs/page.tsx` y su componente con cuadrícula, botones de artículo y los 3 `AdSlot`.
4. **Fase 3 — SEO, medición y sitemap.** Metadatos, Open Graph, JSON-LD, enlaces internos, `src/app/sitemap.ts`, `VideoLocation` y taxonomía de eventos.
5. **Fase 4 — verificación.** `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`; revisión responsive a 390/768/1024/1440 px; conteo de bloques de anuncio; Lighthouse de escritorio y móvil en la página nueva.
6. **Fase 5 — despliegue y lectura.** Documentar línea base y estado, publicar y leer a 14 y 28 días; registrar la decisión.

## Estado de la implementación (2026-12-14)

Implementada en la rama `spec-32-top-beatles-songs`:

- **Datos:** `content/top-beatles-songs.json` con 30 vídeos y 3 overrides;
  `npm run beatles:sync -- --apply` escribió el archivo y la segunda ejecución
  reportó `noop`. Parser, normalización, coincidencias y validación con 10
  pruebas en `src/lib/top-beatles-songs.test.ts`; `VideoFacade` vertical con
  `oar2.jpg` + fallback `hqdefault.jpg` y `location=top_beatles_songs`.
- **UI:** `/bands/the-beatles/` muestra `TOP The Beatles Songs` antes de
  `Listen Full Album` con 5 miniaturas y `See all 30 songs →`; `/top-the-beatles-songs/`
  renderiza 30 tarjetas, 9 botones `Read the story` y 9 `Full Song` (hacia `/videos/the-beatles/<slug>/`), 3 bloques `data-ad-slot`
  distintos tras los vídeos 6, 18 y 30 (sin duplicados), `ItemList` +
  `BreadcrumbList`, canonical y `<title>Top The Beatles Songs: Videos &amp; Stories</title>`.
  La cuadrícula usa 6 columnas a 1440 px para alinear los bloques en los límites
  de fila; en móvil 2 y en tableta 3.
- **Sitemap:** `/top-the-beatles-songs/` presente en `/sitemap.xml`.
- **Verificación:** `npx tsc --noEmit`, `npm test` (218/218) y `npm run build`
  (276 páginas, incluida `/top-the-beatles-songs` con ISR de 1m) en verde.
  `/bands/nirvana/` no muestra la sección.

## Lo que **no** entra en esta spec

- Reproducir la playlist completa dentro de la página de banda (solo 5 miniaturas y enlace).
- Renombrar «Listen Full Album» a «Listen Full Song» ni tocar `AlbumShelf`.
- Sincronización automática en build, cron o webhook con YouTube.
- Fichas nuevas para canciones sin artículo, cambio de slugs o contenido editorial de The Beatles.
- Auto Ads, anclas, sticky, slots nuevos de AdSense o anuncios dentro de la sección compacta de la banda.
- Páginas equivalentes para otras bandas (se evalúan a 28 días).
- Campaña de distribución en YouTube (enlaces en descripciones, comentarios fijados o comunidad).
- Cambios en el reproductor global, favoritos, push o traducción.
