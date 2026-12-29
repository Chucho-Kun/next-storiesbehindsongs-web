# SPEC 37 — Tracklist de la playlist en la página de álbum

> **Estado:** Implementado (2026-12-24), mergeado a `main`, pusheado y desplegado en Railway (commit `b9ba03c`; deploy actual `d55189b` del 2026-12-28 23:53 UTC, `SUCCESS`; verificado en producción el 2026-12-29). Pendiente de medición a 14/28 días.
> **Depende de:** SPEC 14 (páginas de álbum), SPEC 22 (fachada de vídeo y `AdSlot`), SPEC 29/31/33/35 (inventario y política de anuncios), SPEC 36 (soporte de playlists oficiales en `albums.url` y `youtube_thumbnail_id`).
> **Fecha:** 2026-12-24
> **Objetivo:** En `/albums/{banda}/{álbum}/`, cuando `albums.url` sea una playlist de YouTube, mostrar debajo del anuncio de «About the album» una sección **Tracklist** con todas las canciones de la playlist, permitir que el usuario elija qué canción reproducir, reservar un anuncio nuevo al final de la lista y añadir las pistas al JSON-LD `MusicAlbum`. Las páginas con video individual no se modifican.

## Petición de origen

- Actualmente algunas páginas de álbum usan una lista de reproducción de YouTube y tenemos acceso a sus canciones.
- El usuario solo puede entrar y ver forzosamente la primera canción; al terminar se carga la segunda sin que pueda saltarse canciones.
- Después de la sección «About the album» hay que enlistar todas las canciones que vienen dentro de la lista de reproducción, si aplica, y dejar un espacio al final para agregar un anuncio de AdSense.
- Si la URL del álbum no contiene una lista de reproducción, la página no se modifica.

## Contexto actual (verificado el 2026-12-24)

- `src/app/albums/[band]/[album]/page.tsx` carga `getAlbumBySlugs` y renderiza `AlbumDetail`, con `revalidate = 60` (ISR).
- `src/shared/sections/AlbumDetail.tsx` resuelve `parseYouTubeSource(album.url)`:
  - `playlist`: renderiza `<VideoFacade playlistId=... thumbnailVideoId=... />`.
  - `video`: renderiza `<VideoFacade youtubeId=... />`.
- `VideoFacade` construye el iframe con `youtubePlaylistEmbedUrl(playlistId)` → `https://www.youtube-nocookie.com/embed/videoseries?list={playlistId}&autoplay=1`. Sin `index` ni `videoId`, YouTube arranca siempre por la primera entrada y autoavanza a la siguiente; de ahí la queja.
- Orden actual de secciones en `AlbumDetail`: cabecera → «Full Album» (fachada) → `YoutubeBanner` → «About the album» → `AdSlot` de cierre (`NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `minHeight="250px"`, `className="my-8"`) → «Stories from this album» → «Sources».
- No existe ninguna fuente de datos con las canciones de una playlist: solo se guarda `albums.url` y `youtube_thumbnail_id`. El único antecedente es `content/top-beatles-songs.json` + `scripts/sync-beatles-playlist.ts` (SPEC 32), que usa el OAuth del canal inglés contra YouTube Data API v3.
- Consulta real a la base y a YouTube Data API v3 (2026-12-24):
  - **32 álbumes**, **31 con playlist** oficial de YouTube Music (`OLAK5uy_…`) y 1 con video individual (`nirvana/bleach`).
  - Las 31 playlists suman **349 canciones**: 30 playlists de 8–16 pistas y 1 playlist de 1 pista (*We Are the World*, `OLAK5uy_k5vlPXVL5q1Hecoga1_JJVZ41W3BzNDY4`).
  - Los 31 álbumes con playlist tienen `context` no vacío (todos renderizan «About the album»).
  - Los títulos de los videos vienen limpios en su mayoría; casos visibles: `Guns N' Roses - Since I Don't Have You`, sufijos `(2012 Remaster)`, `(Live)`, `(BBC … Session)`.
  - `videos.list` con el OAuth existente devuelve duraciones ISO 8601 (p. ej. `We Are The World` → `PT7M8S`), por lo que la duración se puede incluir en el snapshot.
- `docs/operacion/12-auditoria-videos-albumes.md` registra las 16 playlists aprobadas y verificadas como reproducibles/embebibles.

## Decisiones cerradas en el grilling (2026-12-24)

1. **Reproducción:** al pulsar una canción de la lista, el reproductor embebido carga esa canción dentro de la misma playlist. Sin cargar el script de la IFrame API; el iframe usa `enablejsapi=1` y el contenedor escucha sus mensajes `infoDelivery`/`onStateChange` para resaltar la pista que está sonando, incluido el avance automático o los controles nativos de YouTube.
2. **Anuncios:** el `AdSlot` actual después de «About the album» **se queda donde está**. Después va la sección Tracklist y, al final de la lista, se añade un **anuncio nuevo** con la misma configuración display (`NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `minHeight="250px"`). Las páginas con playlist pasan a tener **2 `<ins>`**; las páginas con video individual conservan 1.
3. **Fuente de datos:** snapshot JSON versionado `content/album-playlists.json`, generado por script manual con YouTube Data API v3. Sin fetch en runtime ni migración de BD.
4. **Playlist de 1 pista:** se muestra la lista con su única fila, igual que las demás.
5. **Títulos:** se muestra el título crudo de YouTube tal como lo entrega la API; sin limpieza ni overrides.
6. **Duración:** sí, cada fila muestra la duración formateada (`m:ss`), obtenida por `videos.list` en el sync.
7. **Medición:** se reutiliza `video_play` con `location: "album_video"`; al pulsar una canción se envían `youtube_id` del video elegido y `youtube_playlist_id` de la playlist. Se actualiza la taxonomía.
8. **JSON-LD:** se añaden `numTracks` y `track[]` (`MusicRecording`) al `MusicAlbum` de las páginas con playlist.
9. **Sincronización:** script manual documentado; si falta el snapshot del `playlistId` actual, la sección (y su anuncio nuevo y sus tracks en JSON-LD) no se renderiza.
10. **Título de la sección:** `Tracklist`.

## Alcance

**Dentro:**

- Renderizar la sección `Tracklist` solo cuando `albums.url` sea una playlist con snapshot disponible.
- Listar todas las entradas en su orden, con número de pista, título crudo de YouTube y duración.
- Permitir elegir una canción y que el reproductor embebido empiece por ella, manteniéndose dentro de la playlist.
- Añadir un segundo `AdSlot` display al final de la lista; conservar el actual donde está.
- Añadir `numTracks` y `track[]` al JSON-LD `MusicAlbum` de páginas con playlist.
- Script de sincronización + snapshot versionado + tests puros + documentación operativa y de medición.

**Fuera de alcance:**

- Convertir a playlist los álbumes con video individual que no tengan una playlist oficial de la edición estándar (hoy solo `nirvana/bleach`).
- Limpiar títulos, quitar remasters/live o corregir erratas mediante overrides.
- Sincronizar automáticamente desde `/admin/albums/` o durante el build.
- Reproducir audio fuera de YouTube, mostrar letras o enlazar canciones a fichas `/read/…`, `/videos/…` o shorts.
- Añadir más bloques de anuncio que los definidos aquí o cambiar los slots existentes (más allá de montar el segundo `SLOT_HOME` en la lista).
- Traducir el listado o introducir un segundo idioma.
- Crear un evento GA4 nuevo o dimensiones nuevas.

## Comportamiento aprobado

### 1. Condición y degradación

| Caso | Sección Tracklist | Anuncio nuevo al final | JSON-LD `track` |
| --- | --- | --- | --- |
| `album.url` es playlist y su `playlistId` está en el snapshot con ≥ 1 item | Se renderiza | Se renderiza | Se añade |
| `album.url` es playlist pero falta el snapshot o está vacío | **No se renderiza** | **No se renderiza** | No se añade |
| `album.url` es video individual | No se renderiza | No se renderiza | No se añade |
| `album.url` inválida (`parseYouTubeSource` → `null`) | No se renderiza | No se renderiza | No se añade |

La página con playlist y sin snapshot sigue mostrando su contenido actual y su `AdSlot` de «About the album»; no hay error visible ni hueco reservado.

### 2. Posición en la página

Orden para álbumes con playlist y snapshot:

1. Cabecera del álbum.
2. «Full Album» (fachada de `VideoFacade`).
3. `YoutubeBanner`.
4. «About the album» (si hay `context`).
5. **`AdSlot` actual** (`NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `minHeight="250px"`, `className="my-8"`).
6. **Sección `Tracklist`** (tarjeta blanca como «About the album»): `<h2>Tracklist</h2>` + `<ol>`.
7. **`AdSlot` nuevo** al final de la lista, misma configuración que el actual (`NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `minHeight="250px"`, `className="my-8"`).
8. «Stories from this album».
9. «Sources».

Para álbumes sin playlist, el orden y el DOM quedan exactamente como hoy.

Si un álbum con playlist no tuviera `context`, la sección Tracklist va después del `AdSlot` actual (que sigue ocupando su lugar tras `YoutubeBanner`) o, si no hay `slot` configurado, directamente tras `YoutubeBanner`. No se mueve el anuncio actual.

### 3. Contenido de la lista

- Encabezado `Tracklist` (`<h2 class="text-xl font-bold text-neutral-900">`).
- Lista ordenada semánticamente (`<ol>`) con una fila por entrada de la playlist en el mismo orden de YouTube.
- Cada fila muestra: número de pista, título crudo (`snippet.title`), duración formateada (`m:ss`, p. ej. `4:32`; si supera 60 min, `h:mm:ss`). Sin miniaturas por canción.
- Las filas son interactivas (botón) para reproducir esa canción; ver punto 4.
- En una playlist de 1 pista se renderiza igualmente la única fila y su anuncio nuevo.
- Sin scroll interno: la lista fluye con la página.

### 4. Reproductor y selección de canción

> **Ajuste posterior (2026-12-24):** la fila de la canción que está sonando se resalta con fondo `bg-red-50` y texto `text-title`. El resaltado sigue el `video_id` que emite el iframe de YouTube (`enablejsapi=1`, mensajes `infoDelivery`/`onStateChange`), por lo que también se mueve al avanzar automáticamente o usar los controles nativos. Al iniciar desde la fachada se resalta la primera pista del snapshot mientras llega el primer mensaje.

Arquitectura:

- Componente cliente contenedor `AlbumPlayerProvider` (estado compartido: `playing`, `selectedVideoId`) que envuelve la fachada y la lista; los hijos de servidor siguen renderizándose en servidor pasándolos como `children`.
- `VideoFacade` admite un modo controlado (o props equivalentes: `selectedVideoId`, `onPlay`) para que el contenedor pueda:
  - Iniciar la reproducción con `https://www.youtube-nocookie.com/embed/{videoId}?list={playlistId}&autoplay=1` cuando el usuario elige una canción.
  - Mantener el comportamiento actual cuando no hay selección: fachada con miniatura y, al pulsar, `videoseries?list={playlistId}&autoplay=1`.
- Nueva función pura en `src/lib/video-facade.ts`:
  - `youtubePlaylistEmbedUrl(playlistId, videoId?)`: sin `videoId` devuelve la URL actual; con `videoId` devuelve `https://www.youtube-nocookie.com/embed/{videoId}?list={playlistId}&autoplay=1`.
- Si el iframe ya estaba montado, cambia su `src` (o se remonta con `key={selectedVideoId}`) para cargar la canción elegida conservando `allow`, `allowFullScreen`, `title` y el foco.
- `Tracklist` (cliente) consume el contexto:
  - Cada fila es un `<button type="button">` con foco visible, activable con Enter/Espacio, `aria-current="true"` en la fila activa y nombre accesible tipo `Play track 3: {título}`.
  - Al pulsar: setea `selectedVideoId`, pone `playing = true` y emite el evento de medición (punto 6).
  - Volver a pulsar la fila activa no reinicia ni hace scroll.
- Degradación sin JavaScript / antes de hidratar: las filas son enlaces reales a `https://www.youtube.com/watch?v={videoId}&list={playlistId}` (mismo patrón que `VideoFacade`); al hidratar, el clic se intercepta para reproducir en la página.
- El reproductor resultante mantiene la playlist de YouTube, de modo que sus controles nativos permiten avanzar/retroceder entre canciones.

### 5. Anuncios

- **Actual:** se conserva tras «About the album» sin cambios de slot, formato, altura ni margen.
- **Nuevo:** al final de la sección Tracklist, fuera de la tarjeta blanca, solo si hay scroll y snapshot:
  - `slot={NEXT_PUBLIC_ADSENSE_SLOT_HOME}`
  - `format="auto"` (por defecto)
  - `minHeight="250px"`
  - `className="my-8"`
- Ambos usan el mismo componente `AdSlot` (carga diferida al viewport, altura reservada, `ad_slot_view` por visibilidad). Si faltan `NEXT_PUBLIC_ADSENSE_CLIENT` o el slot, ninguno de los dos renderiza nada.
- Páginas con playlist: 2 `<ins>` como máximo. Páginas con video individual: 1 `<ins>`, sin cambios.
- **Excepción aprobada a la política de 1 `<ins>` por página de álbum (SPEC 33/34):** aplica solo a páginas de álbum con playlist y snapshot; debe quedar registrada en `docs/estrategia/02-monetizacion-adsense.md` y medirse el efecto (impresiones/pv, fill, CLS) a 14/28 días.

### 6. Medición

- Se reutiliza `video_play` con `location: "album_video"`:
  - Al pulsar la fachada de playlist (sin canción elegida): sigue enviando `youtube_playlist_id` como hoy.
  - Al pulsar una canción de la lista o iniciar con ella: enviar `youtube_id` (video elegido) y `youtube_playlist_id` (playlist).
  - En `video-facade.ts` añadir helper puro (p. ej. `playlistTrackPlayParams(playlistId, videoId, location)`) con test.
- Actualizar `docs/medicion/01-taxonomia-eventos.md` en la fila de `video_play`: en `album_video` pueden venir ambos ids cuando la reproducción empieza por una pista de la lista.
- No se crea evento ni dimensión nuevos.

### 7. Snapshot y sincronización

Archivo `content/album-playlists.json`, versionado y commiteado:

```json
{
  "version": 1,
  "generatedAt": "2026-12-24T00:00:00.000Z",
  "playlists": {
    "OLAK5uy_...": {
      "playlistId": "OLAK5uy_...",
      "title": "Album title on YouTube",
      "items": [
        {
          "videoId": "IYOYlqOitDA",
          "position": 0,
          "title": "Guns N' Roses - Since I Don't Have You",
          "durationSeconds": 263
        }
      ]
    }
  }
}
```

- Script `scripts/sync-album-playlists.ts` + comando npm (p. ej. `npm run albums:sync-playlists`).
- Fuente de playlists: consulta a la BD de `albums.url` (los `playlistId` cuyo `parseYouTubeSource` sea `playlist`), orden determinista por `band.slug`/`album.slug`.
- Credenciales: mismo patrón que `scripts/sync-beatles-playlist.ts` (OAuth `~/.config/gcloud/youtube/channels.json`, entrada `stories`); no guarda credenciales en el repo.
- Pasos: `playlistItems.list` paginado (`part=contentDetails,snippet`, `maxResults=50`) para título/orden/`videoId`; `videos.list` en lotes de hasta 50 ids (`part=contentDetails`) para duración ISO 8601 → parseo puro a `durationSeconds`.
- Validaciones: ID de video de 11 caracteres, `playlistId` coincide, al menos 1 item por playlist, orden preservado por `position`/orden de API; escritura atómica; no sobrescribe con datos vacíos o incompletos (falla y conserva el archivo anterior).
- Loader puro `src/lib/album-playlists.ts` (tipos, validación del JSON, búsqueda por `playlistId`, formateo de duración) con tests en `src/lib/album-playlists.test.ts`.
- Procedimiento documentado en `docs/operacion/` (doc nuevo o sección en `12-auditoria-videos-albumes.md`): cuándo re-ejecutar (cambio de URL en admin, playlist modificada), comando, verificación y qué pasa si falta el snapshot.
- Si el admin cambia una URL de playlist, la sección se oculta hasta re-ejecutar el script (no hay sincronización automática). Documentarlo en `docs/operacion/02-formulario-albumes.md`.

### 8. SEO / JSON-LD

- `buildAlbumJsonLd(album, tracks?)` en `src/lib/album-seo.ts`:
  - Sin tracks (video individual o sin snapshot): salida actual sin cambios.
  - Con tracks: añade
    - `numTracks: tracks.length`
    - `track`: array de `{ "@type": "MusicRecording", position: item.position + 1, name: item.title, duration: "PT…" }` (duración ISO 8601 cuando exista).
- `src/app/albums/[band]/[album]/page.tsx` resuelve el snapshot por `playlistId` y lo pasa a `AlbumDetail` y a `buildAlbumJsonLd`.
- Tests en `src/lib/album-seo.test.ts` (o el archivo existente de SEO de álbum) para con/sin tracks.

## Archivos previstos

- `src/shared/sections/AlbumDetail.tsx` — orden de secciones, `Tracklist`, segundo `AdSlot`.
- `src/shared/ui/VideoFacade.tsx` — modo controlado / inicio por `videoId`.
- `src/shared/album/AlbumPlayerProvider.tsx` (o similar) — contexto cliente compartido.
- `src/shared/album/AlbumTracklist.tsx` — lista cliente accesible.
- `src/lib/video-facade.ts` — URL de embed con `videoId`, params de `video_play` para pista.
- `src/lib/album-playlists.ts` + `src/lib/album-playlists.test.ts` — loader/validación/formatos.
- `src/lib/album-seo.ts` + tests — `track[]` y `numTracks`.
- `scripts/sync-album-playlists.ts`, `content/album-playlists.json`, `package.json` (comando npm).
- `src/app/albums/[band]/[album]/page.tsx` — cargar snapshot y pasarlo.
- Docs: `docs/medicion/01-taxonomia-eventos.md`, `docs/estrategia/02-monetizacion-adsense.md`, `docs/operacion/12-auditoria-videos-albumes.md` (o doc de sync), `docs/operacion/02-formulario-albumes.md`.

## Criterios de aceptación

- [ ] Un álbum con playlist y snapshot muestra `Tracklist` debajo del `AdSlot` de «About the album», con todas las canciones en orden, título crudo y duración `m:ss`.
- [ ] Al pulsar una canción, el reproductor embebido carga `embed/{videoId}?list={playlistId}` y se puede cambiar a cualquier otra canción de la lista.
- [ ] Sin selección, la fachada y el embed inicial de la playlist funcionan igual que hoy.
- [ ] La playlist de 1 pista muestra su fila y su anuncio nuevo.
- [ ] La página de álbum con playlist tiene 2 `AdSlot` (el actual tras «About the album» y uno nuevo tras la lista); sin variables de AdSense, ninguno renderiza `<ins>` ni hueco.
- [ ] Un álbum con video individual no muestra `Tracklist`, no añade el segundo anuncio y su HTML/JSON-LD no cambian.
- [ ] Si falta el snapshot de una playlist, la página no muestra `Tracklist` ni segundo anuncio ni `track` en JSON-LD.
- [ ] El JSON-LD de páginas con playlist incluye `numTracks` y `track[]`; el de páginas con video individual no cambia.
- [ ] `video_play` en clic de pista envía `youtube_id`, `youtube_playlist_id` y `location=album_video`.
- [ ] La lista es accesible por teclado/lector (lista ordenada, botones con nombre accesible, `aria-current`, foco visible) y degrada a enlaces de YouTube sin JS.
- [ ] El script de sync valida y regenera `content/album-playlists.json` de forma determinista; tests puros pasan.
- [ ] `npm test`, `tsc --noEmit`, `lint` y `npm run build` pasan.
- [ ] Documentación actualizada: taxonomía de eventos, tabla de bloques AdSense (excepción de 2 bloques en álbum con playlist), procedimiento de sync y formulario de álbumes.

## Riesgos y mitigaciones

- **Snapshot obsoleto:** si cambia una URL o una playlist, hay que re-ejecutar el script. Mitigación: script validado, sección oculta si falta el id y procedimiento documentado.
- **Doble anuncio en la misma página:** decisión explícita del usuario; puede afectar fill/impresiones por sesión y CLS. Mitigación: `AdSlot` con altura reservada y lectura a 14/28 días según el protocolo de SPEC 34/35.
- **Títulos crudos:** pueden incluir remasters, sesiones o prefijo de artista; es comportamiento aceptado.
- **Embed por `videoId` + `list`:** verificar en dispositivo real que arranca por ese video y conserva la cola de la playlist; si YouTube no lo respeta, fallback a `videoseries?list=…&index=N` (investigar en implementación sin cambiar el contrato de UI).
- **CLS/LCP:** la lista no carga imágenes ni iframes adicionales; el segundo anuncio reserva 250 px igual que el actual.

## Referencias

- `src/shared/sections/AlbumDetail.tsx`
- `src/shared/ui/VideoFacade.tsx`, `src/lib/video-facade.ts`, `src/lib/youtube.ts`
- `src/shared/analytics/AdSlot.tsx`, `src/lib/ad-slot.ts`
- `src/lib/album-seo.ts`
- `src/app/albums/[band]/[album]/page.tsx`
- `docs/operacion/12-auditoria-videos-albumes.md`
- `docs/medicion/01-taxonomia-eventos.md`
- `docs/estrategia/02-monetizacion-adsense.md`
- SPEC 32 (`specs/implementados/32-top-beatles-songs.md`) — patrón de snapshot de playlist.
- SPEC 36 (`specs/36-contador-albumes-mas-populares-youtube.md`) — soporte de playlists en `albums.url`.
