# SPEC 24 — Página de short por canción para la señal de vídeo

> **Estado:** Borrador para aprobación (2026-12-07)
> **Depende de:** SPEC 05 (página de video), SPEC 17 (plataforma SEO), SPEC 22
> (fachada de YouTube), SPEC 23 (sitemaps)
> **Fecha:** 2026-12-07
> **Objetivo:** Dar a cada una de las 75 canciones del sitio, cuando exista, un
> short del canal inglés con una *watch page* propia en
> `/videoclip/{banda}/{canción}/`, con `VideoObject` completo, enlaces internos
> y entrada en el sitemap. **No se crea una página por cada short ni se toca el
> canal español.**

## Por qué existe esta spec

Google Search no ofrece un alta ni un markup específico para la sección
**Videos cortos**: sus guías de vídeo piden una *watch page* dedicada por vídeo,
indexada, con título y descripción únicos, miniatura estable y `VideoObject`
(`name`, `thumbnailUrl`, `uploadDate`; recomendados `duration` y `embedUrl`). La
sección es algorítmica y suele mostrar el vídeo en la plataforma que lo aloja.
La palanca que sí controlamos es la página del sitio.

El material ya existe, pero está disperso:

- El dump legacy trae `short_id` en **15 de 75** historias y `short_range` con
  la duración del short (`00:49-605`). La consulta de ficha ni siquiera expone
  esos campos.
- Los canales publican shorts casi a diario. En la ventana 2026-11-09 →
  2026-12-06, el canal inglés tuvo **al menos 50** vídeos con vistas; los 15
  shorts legacy son solo una parte del corpus.
- `/videoclip/{banda}/{canción}/` existe en Google como URL legacy con
  impresiones de Vídeo (7 en 28 días, SPEC 23), pero hoy es un **301** a
  `/videos/...`. Es la única URL del sitio que ya tiene señal de vídeo madura.

La página `/videos/{banda}/{canción}/` ya cubre el vídeo largo y su
`VideoObject`. Esta spec añade la pieza corta sin duplicar el artículo: la
página nueva es una *watch page* del short, con enlaces al artículo y al vídeo
largo.

## Decisiones cerradas en el grilling (2026-12-07)

1. **Alcance:** solo shorts que corresponden a las 75 canciones del sitio y solo
   del canal inglés (`Stories behind the Songs`).
2. **Enfoque A:** una página por canción en `/videoclip/{banda}/{canción}/` con
   un short principal curado. Los demás shorts de esa canción no tienen página
   propia en esta spec.
3. **Reaprovechar la URL legacy:** se retira el 301 de `/videoclip/...` para las
   canciones con short; las canciones sin short conservan un 308 a
   `/videos/...`.
4. **Un solo short por canción:** se reutiliza `stories.short_id` como short
   principal. No se crea `story_shorts`; si en el futuro hacen falta varios
   shorts por canción, se abre otra spec.
5. **Inventario curado, no sync automática:** el short principal se elige a
   mano y se congela en `content/shorts/en.json`. No hay llamadas a YouTube en
   runtime ni cron.
6. **Miniatura `hqdefault.jpg` siempre:** evita los 404 de `maxresdefault`
   (decisión de la SPEC 23).
7. **Sin `contentUrl`:** el archivo vive en YouTube; `embedUrl` es la fuente
   válida. No se repite el `contentUrl` con la URL de watch que usa hoy
   `/videos/`.
8. **Sin anuncios** en la página del short, igual que `/videos/`.
9. **Sin sitemap de vídeo ni de imágenes:** las URLs entran en `/sitemap.xml`
   (SPEC 23).
10. **El short se incrusta desde YouTube:** no se aloja el archivo MP4 en el
    sitio ni se añade almacenamiento o CDN.

## Alcance

**Dentro:**

- Migración de `stories` con `short_title`, `short_published_at` y
  `short_duration_seconds` (se reutiliza `short_id`).
- `scripts/seed.ts`: en la rama de update deja de sobrescribir `short_id`, para
  que un re-seed base no borre los shorts curados.
- Inventario curado `content/shorts/en.json`, script one-off
  `scripts/inventory-shorts.ts` (YouTube Data API v3, solo lectura) y script
  `scripts/seed-shorts.ts` con `--dry-run` (por defecto), `--apply`, backup y
  manifiesto.
- Ruta `src/app/videoclip/[band]/[song]/page.tsx` con ISR de 60 s.
- `src/lib/short-seo.ts`: `shortPath`, metadata, breadcrumb y `VideoObject`.
- Fachada vertical en `VideoFacade` (`orientation="portrait"`) y nueva
  ubicación `short_page` para `video_play`.
- Enlaces internos desde `/videos/{banda}/{canción}/` y desde
  `/read/{banda}/{canción}/` cuando exista short.
- `/sitemap.xml` con las URLs de short.
- Documentación: runbook nuevo
  `docs/operacion/08-shorts-por-cancion.md`, `docs/estrategia/01-seo.md`,
  `docs/README.md` y `CLAUDE.md`.
- Pruebas de validación del JSON, de `short-seo` y del cambio de redirects.

**Fuera de alcance:**

- Una página por cada short o por cada subida nueva.
- Canal español, `/es/`, `hreflang` o traducción.
- Sincronización automática con YouTube, admin de shorts o cron.
- Cambiar `/videos/...`, su `VideoObject` o su `contentUrl` actual.
- Alojar los MP4 en el sitio, un CDN o un servicio de transcodificación.
- Llamar a YouTube en build o en runtime; el inventario es one-off.
- Tocar el artículo `/read/...` más allá de añadir el botón al short.
- Sitemap de vídeo, `<video:video>` o Publisher Center.
- Editar títulos/descripciones de YouTube o añadir UTM.
- Shorts de artistas sin ficha en el sitio.

## Diseño

### URL y comportamiento

| Caso | Respuesta |
| --- | --- |
| Canción con short curado | `200` en `/videoclip/{banda}/{canción}/` |
| Canción sin short | `308` a `/videos/{banda}/{canción}/` |
| Banda o canción inexistente | `404` |
| `/videoclip/{banda}/{canción}` sin barra | `308` a la versión con barra; después, `200` (con short) o `308` a `/videos/...` (sin short) |

Se elimina la regla `/videoclip/:band/:song/` de
`src/lib/legacy-redirects.ts` y su aserción en
`src/lib/legacy-redirects.test.ts`. Si la regla sigue en `next.config.ts`,
tapa la ruta nueva: el redirect corre antes que el App Router.

La canónica de la página es ella misma. `/videos/...` conserva la suya: son dos
vídeos distintos, no dos versiones del mismo.

### Modelo de datos

En `src/db/schema.ts`, tabla `stories`:

```ts
shortId: varchar("short_id", { length: 32 }),
shortTitle: varchar("short_title", { length: 255 }),
shortPublishedAt: timestamp("short_published_at", { withTimezone: true }),
shortDurationSeconds: integer("short_duration_seconds"),
```

- `shortId` ya existe y se conserva. `shortRange` se deja intacto y no se usa:
  su formato no está documentado.
- `shortPublishedAt` es obligatorio para `VideoObject.uploadDate`; no vale
  `stories.publishedAt`, que es la fecha del artículo.
- `shortDurationSeconds` permite emitir `duration` en ISO 8601. Sin él, el
  short no se publica: evita páginas con markup incompleto.
- Una historia es elegible si los cuatro campos están completos. Un `short_id`
  legacy sin metadata no abre página; sigue redirigiendo a `/videos/`.

`scripts/seed.ts` escribe hoy `shortId` en el insert y en el update. Se cambia
para que el update **no toque** `short_id`: un re-seed base sigue poblando los
15 shorts legacy al insertar una historia nueva, pero no borra los shorts
curados. A partir de esta spec, el short es propiedad de
`scripts/seed-shorts.ts`.

Migración generada con `npx drizzle-kit generate` y aplicada con
`npx drizzle-kit migrate`.

### Inventario curado

El inventario se genera con `scripts/inventory-shorts.ts`, un script **one-off**
que no se ejecuta en build ni en runtime:

- Lee `YOUTUBE_API_KEY` (YouTube Data API v3, solo lectura) y el canal inglés.
- Lista la playlist de subidas paginando `playlistItems.list` y pide
  `videos.list(part=snippet,contentDetails)` en lotes de 50 para obtener
  título, `publishedAt` y duración ISO 8601.
- Escribe `scripts/.backups/shorts-inventory-{timestamp}.json` (ignorado por
  git). Ese archivo es la materia prima, no el inventario final.
- La selección de un short por canción y el mapeo a los slugs es manual; se
  congela en `content/shorts/en.json`.
- `package.json`: `"shorts:inventory": "tsx scripts/inventory-shorts.ts"`.
- `YOUTUBE_API_KEY` se documenta en `.env.example` como variable one-off; no se
  sube a Railway ni se usa en producción.
- Si no hay key, el mismo JSON se puede llenar a mano desde YouTube Studio; el
  script es una ayuda, no un requisito de runtime.

`content/shorts/en.json`:

```json
{
  "version": 1,
  "channel": "UCn2pVT9umoWZ8pZxUcsbwXA",
  "shorts": [
    {
      "band": "guns-n-roses",
      "song": "patience",
      "youtubeId": "PynHCsv4APo",
      "title": "\"Patience\" by #gunsnroses is based on Axl Rose's toxic relationship with his girlfriend",
      "publishedAt": "2024-03-23T00:25:57Z",
      "durationSeconds": 49
    }
  ]
}
```

Reglas del inventario:

- Una fila por canción como máximo; `band` y `song` son los slugs de la base.
- `youtubeId` de 11 caracteres; `publishedAt` ISO 8601 con zona; `durationSeconds`
  entre 1 y 180 (Shorts admite hasta 3 minutos).
- `title` único y no vacío; se usa como `VideoObject.name`.
- Solo shorts del canal inglés y de la canción correspondiente. Si hay varios,
  se elige el de mejor encaje editorial (más vistas o más reciente), no el
  primero que aparezca.
- Las 15 filas legacy con `short_id` son el mínimo de partida; su duración
  puede tomarse de la parte izquierda de `short_range` (`00:49` → 49 s) y
  confirmarse en YouTube.
- El inventario se construye una vez con el script de inventario o a mano desde
  YouTube Studio, y se congela. No se consulta YouTube en build ni en runtime.

`scripts/seed-shorts.ts`:

- Valida el JSON completo antes de tocar la base; falla con la fila y el campo.
- Resuelve `(band, song)` contra `bands`/`stories`; si no existe, error.
- `--dry-run` por defecto: imprime `SET`/`SKIP` y no escribe.
- `--apply`: actualiza solo las filas que cambian y escribe un manifiesto con
  los valores anteriores en `scripts/.backups/shorts-{timestamp}/`.
- No borra shorts que no estén en el JSON; solo añade o actualiza.
- `package.json`: `"shorts:seed": "tsx scripts/seed-shorts.ts"`.

### SEO y datos estructurados

`src/lib/short-seo.ts`:

- `shortPath(story)` → `/videoclip/{banda}/{canción}/`.
- `buildShortMetadata(story)`:
  - `title`: `{Song} by {Band} (Short)`.
  - `description`: única, con el título del short + contexto del artículo,
    truncada a 160.
  - `alternates.canonical`: `shortPath`.
  - Open Graph `video.other`, `og:video` al embed y `og:image` a la portada.
- `buildShortBreadcrumbJsonLd(story)`: Home › Banda › Canción (Short), con la
  última miga apuntando a `/videoclip/...`.
- `buildShortVideoObjectJsonLd(story)`:

```json
{
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "Título del short",
  "description": "Descripción única",
  "thumbnailUrl": "https://i.ytimg.com/vi/{shortId}/hqdefault.jpg",
  "uploadDate": "2024-03-23T00:25:57.000Z",
  "duration": "PT49S",
  "embedUrl": "https://www.youtube.com/embed/{shortId}"
}
```

`duration` se genera con una función pura `isoDuration(seconds)` (`PT49S`,
`PT1M5S`). Sin `contentUrl`, sin `publication_date`, sin `family_friendly` ni
`live`.

### Página

`src/app/videoclip/[band]/[song]/page.tsx`:

- `generateStaticParams` con una consulta nueva `getAllShortSlugs()` que filtra
  los cuatro campos completos.
- `generateMetadata` con `buildShortMetadata`.
- Si la historia no existe: `notFound()`.
- Si existe pero no es elegible: `permanentRedirect(videoPath(story))` (308).
- Orden: fachada vertical → breadcrumb → `h1` canción → `h2` banda → título del
  short y fecha → botones **Read the full story** (`/read/...`) y **Watch the
  full video** (`/videos/...`).
- Sin `views` del artículo (no son las del short) y sin anuncios.

`VideoFacade` añade `orientation?: "landscape" | "portrait"` (por defecto
`landscape`). En `portrait`, el contenedor es `aspect-[9/16]`, ancho máximo
420 px, centrado y con la miniatura en `object-cover`. La miniatura sigue siendo
`hqdefault`; se acepta el recorte vertical.

`VideoLocation` añade `"short_page"`; el clic emite `video_play` con
`location: "short_page"` y el `youtube_id` del short.

### Enlaces internos

- `/videos/[band]/[song]/`: si hay short, un enlace secundario **Watch the
  short** hacia `shortPath`.
- `StoryHero` (`/read/...`): segundo `LinkButton` **View Short** cuando exista.
- El sitemap y estos dos enlaces bastan para el descubrimiento; no se añade
  badge al índice `/videos/`.

### Sitemap

`getAllStoriesForSitemap` devuelve también `shortId` y `shortPublishedAt`.
`sitemap.ts` añade a `storyPages` una URL `/videoclip/...` por historia
elegible, con `lastModified` = fecha del short, `changeFrequency: "monthly"` y
`priority: 0.6`. El número de URLs crece solo con los shorts curados.

### Medición

- GA4: `video_play` con `location: "short_page"`; actualizar la taxonomía.
- GSC: impresiones y clics de Vídeo por página, filtro `page contains
  /videoclip/`, a 28 días del despliegue.
- Rich Results Test manual en una URL de short y en una redirección.

## Plan de implementación

1. **Inventario:** generar la lista de vídeos del canal inglés con
   `shorts:inventory` (o transcribirla de YouTube Studio), listar las 75
   canciones y elegir un short por canción. Congelar
   `content/shorts/en.json`; anotar cuántas tienen short.
2. **Esquema:** añadir las tres columnas, generar y aplicar la migración;
   ampliar `StoryDetail`, `getStoryBySlugs`, `getAllStoriesForSitemap` y
   `getAllShortSlugs`; ajustar `scripts/seed.ts` para no sobrescribir
   `short_id` en update.
3. **Datos:** implementar `scripts/seed-shorts.ts` con validación, `--dry-run`,
   `--apply`, backup y manifiesto; ejecutarlo en local y revisar el reporte.
4. **SEO:** `src/lib/short-seo.ts` + pruebas de `isoDuration` y del JSON-LD.
5. **Ruta:** retirar el redirect legacy, crear
   `src/app/videoclip/[band]/[song]/page.tsx` y el estado 404/308.
6. **UI:** `orientation` en `VideoFacade`, `short_page` en `VideoLocation`,
   botones en `/videos/...` y `StoryHero`.
7. **Sitemap y enlaces:** añadir las URLs y comprobar que no se duplican.
8. **Pruebas y build:** `npm test`, `npx tsc --noEmit`, `npm run lint` y
   `npm run build`; actualizar la lista de tests.
9. **Documentación:** runbook de shorts, estrategia SEO, README, CLAUDE,
   `.env.example` (`YOUTUBE_API_KEY`) y credenciales de medición.
10. **Despliegue y medición:** aplicar la migración y el seed en producción,
    inspeccionar dos URLs, pedir indexación y leer GSC el día 28.

## Criterios de aceptación

- [ ] `content/shorts/en.json` valida: una fila por canción, IDs de 11
      caracteres, fechas ISO y duración 1–180 s.
- [ ] Todas las filas resuelven a una banda y canción existentes; se conservan
      al menos las 15 canciones con `short_id` legacy.
- [ ] Cada fila de `en.json` tiene `durationSeconds` verificado (script de
      inventario o YouTube Studio) y una fecha ISO con zona.
- [ ] Re-ejecutar `scripts/seed.ts` no borra `short_id` ni deja inactivos los
      shorts curados.
- [ ] `/videoclip/{banda}/{canción}/` responde 200 para una canción con short,
      308 a `/videos/...` para una sin short y 404 para una inexistente.
- [ ] No hay bucles. Con barra, una canción con short responde 200 y una sin
      short un solo 308 a `/videos/...`. Sin barra, se admite el 308 de
      normalización de `trailingSlash` antes del salto final.
- [ ] La página declara canónica propia, título y descripción únicos, y
      `VideoObject` con `name`, `thumbnailUrl` (`hqdefault`), `uploadDate`,
      `duration` y `embedUrl`; sin `contentUrl`.
- [ ] `BreadcrumbList` apunta a `/videoclip/...` en la última miga.
- [ ] `/sitemap.xml` incluye una URL por short y no incluye canciones sin short.
- [ ] `/videos/...` y `/read/...` enlazan al short solo cuando existe.
- [ ] `video_play` llega a GA4 con `location: "short_page"`.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan.
- [ ] Rich Results Test valida `VideoObject` sin errores críticos en al menos
      una URL.
- [ ] A 28 días: al menos 1 impresión de Vídeo en una URL `/videoclip/` y sin
      caída de las impresiones totales de Vídeo frente a la línea base de la
      SPEC 23 (7 en 28 días). El resultado se anota aunque no se cumpla.
- [ ] No se cambia el `VideoObject` de `/videos/...` ni el contenido de
      `/read/...` (solo se añaden enlaces y el botón del short), y no se crean
      sitemaps de medios ni se toca el canal español.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Google muestra el short de YouTube y no nuestra página | La página sigue siendo una *watch page* válida; el éxito se mide en indexación e impresiones, no en una garantía de carrusel. |
| La página compite con `/videos/...` por la misma consulta | Intención distinta (short vs vídeo completo), títulos y descripciones únicos, canónica propia y enlaces cruzados. |
| Páginas finas o percibidas como duplicadas | Solo se publica una por canción con short real; contenido mínimo con el short como pieza principal y CTAs al artículo. |
| `maxresdefault` devuelve 404 | `hqdefault.jpg` siempre, como fija la SPEC 23. |
| El short vertical se recorta mal en 16:9 | Contenedor 9:16 y `object-cover`; no se reutiliza el marco horizontal. |
| Un short mal mapeado a la canción | JSON curado, validación de slugs, revisión manual de una muestra y manifiesto del seed. |
| El retiro del 301 pierde señal legacy | Solo se retira para canciones con short; el resto conserva 308 a `/videos/...`. |
| Un re-seed base borra `short_id` | `scripts/seed.ts` deja de escribir `short_id` en update; el short pasa a ser propiedad de `seed-shorts`. |
| La API key del inventario no está disponible | Se transcribe a mano desde YouTube Studio; el script es una ayuda one-off, no un requisito de runtime. |
| GSC mantiene asociado el vídeo largo a la URL legacy | El `VideoObject` nuevo es explícito y la canónica es propia; se reinspecciona al re-rastrear y se anota si el cambio tarda. |
| GSC tarda en indexar o en asociar el vídeo | Sitemap, enlaces internos, inspección y lectura a 28 días; no se promete resultado inmediato. |
| El inventario se queda viejo | Es deliberado: una nueva subida no crea página hasta actualizar el JSON y ejecutar el seed; se documenta el procedimiento. |

## Reapertura futura

Si los datos muestran que una canción tiene varios shorts con demanda (o que
las páginas de short reciben impresiones y clics), se abre otra spec para:

- `story_shorts` con `is_primary` y una página por short en
  `/videoclip/{banda}/{canción}/{videoId}/`.
- Sync automática con YouTube o admin de shorts.
- `Clip`/`SeekToAction` para los cortes del vídeo largo.
- Medición por short y por canción, no solo por tipo de búsqueda.

## Verificación

```text
HTTP:
  /videoclip/guns-n-roses/patience/            → 200
  /videoclip/guns-n-roses/patience              → 308 → .../patience/
  /videoclip/{banda}/{canción-sin-short}/      → 308 → /videos/...
  /videoclip/no-existe/no-existe/              → 404

SEO:
  curl -s .../videoclip/guns-n-roses/patience/ | grep 'rel="canonical"'
  Rich Results Test: VideoObject válido, sin contentUrl
  /sitemap.xml: una URL /videoclip/... por short

Datos:
  npm run shorts:inventory       # one-off; requiere YOUTUBE_API_KEY
  npm run shorts:seed            # dry-run
  npm run shorts:seed -- --apply

Calidad:
  npm test && npx tsc --noEmit && npm run lint && npm run build
```

## Referencias

- Vídeo SEO y criterios de indexación:
  <https://developers.google.com/search/docs/appearance/video>
- `VideoObject` y propiedades:
  <https://developers.google.com/search/docs/appearance/structured-data/video>
- Rich Results Test: <https://search.google.com/test/rich-results>
- Informe de indexación de vídeo:
  <https://support.google.com/webmasters/answer/9495631>
- SPEC 05: `specs/implementados/05-pagina-video.md`
- SPEC 22: `specs/implementados/22-rendimiento-seo-next-y-medicion-por-proyecto.md`
- SPEC 23: `specs/implementados/23-retiro-sitemaps-legacy.md`
