# SPEC 24 — Página de short por canción para la señal de vídeo

> **Estado:** Borrador para aprobación; playlist y mapeo de 7 canciones
> confirmados el 2026-12-07. Falta decidir si `we-are-the-world` lleva short o
> se queda con 308.
> **Depende de:** SPEC 05 (página de video), SPEC 17 (plataforma SEO), SPEC 22
> (fachada de YouTube), SPEC 23 (sitemaps)
> **Fecha:** 2026-12-07
> **Objetivo:** Dar a las 8 canciones de Michael Jackson del sitio, cuando
> exista, un short del canal inglés con una *watch page* propia en
> `/videoclip/{banda}/{canción}/`, con `VideoObject` completo, enlaces internos
> y entrada en el sitemap. Es una primera entrega con la arquitectura lista
> para el resto de bandas. **No se crea una página por cada short ni se toca el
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
  shorts legacy son solo una parte del corpus y **ninguno es de Michael
  Jackson**.
- `/videoclip/{banda}/{canción}/` existe en Google como URL legacy con
  impresiones de Vídeo (7 en 28 días, SPEC 23), pero hoy es un **301** a
  `/videos/...`. Es la única URL del sitio que ya tiene señal de vídeo madura.

La primera entrega se limita a **Michael Jackson (8 canciones)** para validar el
flujo con una playlist curada antes de replicarlo en las otras siete bandas.
Los shorts de esta fase salen de esa playlist, no de un barrido del canal.

La página `/videos/{banda}/{canción}/` ya cubre el vídeo largo y su
`VideoObject`. Esta spec añade la pieza corta sin duplicar el artículo: la
página nueva es una *watch page* del short, con enlaces al artículo y al vídeo
largo.

## Decisiones cerradas en el grilling (2026-12-07)

1. **Alcance de la primera entrega:** las 8 canciones de Michael Jackson y solo
   el canal inglés (`Stories behind the Songs`). El resto de las 75 canciones
   queda para una fase posterior, sin cambiar la arquitectura.
2. **Enfoque A:** una página por canción en `/videoclip/{banda}/{canción}/` con
   un short principal curado. Los demás shorts de esa canción no tienen página
   propia en esta spec.
3. **Reaprovechar la URL legacy:** se retira el 301 de `/videoclip/...` para las
   canciones con short; las canciones sin short conservan un 308 a
   `/videos/...`.
4. **Un solo short por canción:** se reutiliza `stories.short_id` como short
   principal. No se crea `story_shorts`; si en el futuro hacen falta varios
   shorts por canción, se abre otra spec.
5. **Inventario desde playlist:** una playlist de YouTube **no listada**, curada
   por el usuario, es la fuente de selección. El mapeo a banda/canción se revisa
   con él antes de congelar `content/shorts/en.json`. No hay sync automática ni
   llamadas a YouTube en runtime.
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
11. **La playlist no se indexa:** es la bandeja de entrada editorial; la señal
    SEO vive en las páginas `/videoclip/` y en el sitemap.

## Alcance

**Dentro:**

- Migración de `stories` con `short_title`, `short_published_at` y
  `short_duration_seconds` (se reutiliza `short_id`).
- `scripts/seed.ts`: en la rama de update deja de sobrescribir `short_id`, para
  que un re-seed base no borre los shorts curados.
- Playlist de YouTube **no listada**, curada por el usuario, como fuente de
  selección; su ID vive en `content/shorts/source.json`.
- Inventario `content/shorts/en.json` para las 8 canciones de Michael Jackson,
  script one-off `scripts/inventory-shorts.ts` (YouTube Data API v3, solo
  lectura) y script `scripts/seed-shorts.ts` con `--dry-run` (por defecto),
  `--apply`, backup y manifiesto.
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
- Shorts de las otras siete bandas en esta primera entrega.
- Varias playlists por banda; esta entrega usa una sola.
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

### Inventario desde la playlist

`content/shorts/source.json` guarda la fuente:

```json
{
  "channel": "UCn2pVT9umoWZ8pZxUcsbwXA",
  "playlistId": "PLZhuyGr2t7T8",
  "scope": "michael-jackson"
}
```

El usuario crea en YouTube Studio una **Nueva playlist** (no un podcast), la
pone **no listada** y agrega solo shorts de las 8 canciones de Michael Jackson.
No hace falta una playlist por banda ni que la lista sea pública.

`scripts/inventory-shorts.ts`, one-off, no se ejecuta en build ni en runtime:

- Lee `content/shorts/source.json` y `YOUTUBE_API_KEY`.
- Pagina `playlistItems.list` de esa playlist y pide
  `videos.list(part=snippet,contentDetails)` en lotes de 50 para obtener
  título, `publishedAt`, canal y duración ISO 8601.
- Filtra duración > 180 s o vídeos de otro canal y los marca como `SKIP`; no
  los mete en el inventario.
- Escribe `scripts/.backups/shorts-inventory-{timestamp}.json` (ignorado por
  git) y una tabla de revisión `videoId | título | fecha | duración`.
- El mapeo a `band`/`song` es manual: se propone, se revisan las dudas con el
  usuario y se congela en `content/shorts/en.json`.
- `package.json`: `"shorts:inventory": "tsx scripts/inventory-shorts.ts"`.
- `YOUTUBE_API_KEY` se documenta en `.env.example` como variable one-off; no se
  sube a Railway ni se usa en producción.
- Si no hay key, la playlist se puede exportar a mano; el script es una ayuda,
  no un requisito de runtime.

`content/shorts/en.json`:

```json
{
  "version": 1,
  "channel": "UCn2pVT9umoWZ8pZxUcsbwXA",
  "shorts": [
    {
      "band": "michael-jackson",
      "song": "billie-jean",
      "youtubeId": "cXX6VJj07SQ",
      "title": "Critics claim that this song can affect you physically, emotionally, and even spiritually",
      "publishedAt": "2025-09-05T01:06:23Z",
      "durationSeconds": 59
    }
  ]
}
```

La duración del ejemplo es ilustrativa; la real sale del inventario.

Reglas del inventario:

- Una fila por canción de Michael Jackson como máximo; `band` y `song` son los
  slugs de la base.
- `youtubeId` de 11 caracteres; `publishedAt` ISO 8601 con zona; `durationSeconds`
  entre 1 y 180 (Shorts admite hasta 3 minutos).
- `title` único y no vacío; se usa como `VideoObject.name`.
- Solo shorts de Michael Jackson. Si la playlist trae otro artista o un vídeo
  de otro canal, se marca `SKIP` y se avisa. Si hay varios de la misma canción,
  se elige uno como principal y se pregunta al usuario.
- En esta fase no hay shorts legacy de Michael Jackson: las 8 filas salen de la
  playlist. Las 15 legacy de otras bandas se retomarán en la fase general.
- El inventario se construye una vez con el script de inventario o a mano desde
  YouTube Studio, y se congela. No se consulta YouTube en build ni en runtime.

### Inventario recibido (2026-12-07)

Playlist `PLZhuyGr2t7T8` — «WebSite Shorts», **10 elementos** tras añadir
Man in the Mirror e I Just Can't Stop Loving You. Todos del canal inglés
(`UCn2pVT9umoWZ8pZxUcsbwXA`), duraciones entre 51 y 87 s. Mapeo confirmado:

| videoId | Título | Publicado | Dur. | Canción | Principal |
| --- | --- | --- | --- | --- | --- |
| `-4K4l6vauiU` | Accidente de Pepsi (Billie Jean) | 2025-11-05 | 87 s | `billie-jean` | no |
| `RMSiPKUOzMc` | «Annie, are you OK?» | 2025-09-03 | 59 s | `smooth-criminal` | **sí** |
| `VNEtELE2mGk` | Golpes de madera en Beat It | 2025-08-29 | 61 s | `beat-it` | **sí** |
| `Z66ERflv8R4` | Moonwalker | 2025-10-07 | 58 s | `smooth-criminal` | no |
| `_x3Wm1byNNY` | Breakdown de Black or White | 2025-09-20 | 60 s | `black-or-white` | **sí** |
| `cXX6VJj07SQ` | La letra de Billie Jean | 2025-09-05 | 59 s | `billie-jean` | **sí** |
| `jhjjuoS5kMQ` | Error de 20.000 $ en Thriller | 2025-10-02 | 60 s | `thriller` | **sí** |
| `kv5KTtoUEsQ` | Bailes icónicos (Billie Jean) | 2025-10-23 | 51 s | `billie-jean` | no |
| `xJCmh3uPMzQ` | Man in the Mirror | 2024-08-28 | 59 s | `man-in-the-mirror` | **sí** |
| `lXnXT9Zq0xg` | I Just Can't Stop Loving You | 2024-08-31 | 57 s | `i-just-cant-stop-loving-you` | **sí** |

Resultado: **7 canciones con página** (Billie Jean, Smooth Criminal, Beat It,
Black or White, Thriller, Man in the Mirror e I Just Can't Stop Loving You).
Billie Jean tiene 3 candidatos y Smooth Criminal 2; se publica solo el marcado
como principal. `we-are-the-world` no tiene short en la playlist: o se añade un
ID, o su URL sigue con 308 a `/videos/...`.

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

1. **Playlist e inventario:** crear la playlist **no listada** de Michael
   Jackson, guardar su ID en `content/shorts/source.json`, ejecutar
   `shorts:inventory` (o exportar a mano), mapear las 8 canciones con el
   usuario y congelar `content/shorts/en.json`. Anotar qué canciones no tienen
   short.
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

- [ ] `content/shorts/en.json` valida: una fila por canción de Michael
      Jackson, IDs de 11 caracteres, fechas ISO y duración 1–180 s.
- [ ] `content/shorts/source.json` apunta a una playlist no listada y ninguna
      fila proviene de otro artista ni de otro canal.
- [ ] Las 8 canciones de Michael Jackson se revisaron con el usuario: las que
      tienen short se publican y las que no siguen con 308 a `/videos/...`.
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
      `/read/...` (solo se añaden enlaces y el botón del short), no se publican
      shorts de otras bandas, no se crean sitemaps de medios y no se toca el
      canal español.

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
| La playlist se crea privada y la API key no la lee | Debe ser **no listada** (o pública), no privada; se comprueba con una llamada de prueba. |
| La playlist mezcla otros artistas o vídeos largos | El script marca `SKIP` por canal/duración y la revisión manual no congela esas filas. |
| Dos shorts de la misma canción en la playlist | Se elige uno como principal con el usuario; el otro queda fuera de esta entrega (A = una página por canción). |
| GSC mantiene asociado el vídeo largo a la URL legacy | El `VideoObject` nuevo es explícito y la canónica es propia; se reinspecciona al re-rastrear y se anota si el cambio tarda. |
| GSC tarda en indexar o en asociar el vídeo | Sitemap, enlaces internos, inspección y lectura a 28 días; no se promete resultado inmediato. |
| El inventario se queda viejo | Es deliberado: una nueva subida no crea página hasta actualizar el JSON y ejecutar el seed; se documenta el procedimiento. |

## Reapertura futura

Si los datos del piloto de Michael Jackson justifican ampliar, se abre otra
spec para:

- Replicar esta entrega en las otras siete bandas (67 canciones).
- `story_shorts` con `is_primary` y una página por short en
  `/videoclip/{banda}/{canción}/{videoId}/`.
- Sync automática con YouTube o admin de shorts.
- `Clip`/`SeekToAction` para los cortes del vídeo largo.
- Medición por short y por canción, no solo por tipo de búsqueda.

## Verificación

```text
HTTP:
  /videoclip/michael-jackson/we-are-the-world/  → 200
  /videoclip/michael-jackson/we-are-the-world   → 308 → .../we-are-the-world/
  /videoclip/{banda}/{canción-sin-short}/       → 308 → /videos/...
  /videoclip/no-existe/no-existe/               → 404

SEO:
  curl -s .../videoclip/michael-jackson/we-are-the-world/ | grep 'rel="canonical"'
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
