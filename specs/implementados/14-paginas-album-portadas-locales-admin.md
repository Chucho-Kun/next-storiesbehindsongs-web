# SPEC 14 — Páginas internas de álbum, portadas locales y formulario de administración

> **Estado:** Aprobado (grilling 2026-12-03)
> **Depende de:** SPEC 03, SPEC 09, SPEC 11, SPEC 13
> **Fecha:** 2026-12-03
> **Objetivo:** Que "Listen Full Album" deje de hotlinkear miniaturas de YouTube y enlace a páginas internas `/albums/[band]/[album]/` alimentadas por Postgres, con portadas almacenadas en la base de datos y un formulario administrativo `noindex, nofollow` protegido con Basic Auth para capturar banda, álbumes, año, portada, URL de YouTube y contexto.

## Por qué existe esta spec

Hoy `AlbumShelf` (`src/shared/sections/AlbumShelf.tsx`) muestra las portadas de "Listen Full Album" apuntando a `i.ytimg.com`: `scripts/fetch-band-data.ts` guarda en `albums.cover_path` la miniatura de YouTube del video del álbum y `AlbumCover` la pinta con `unoptimized`. La miniatura no vive en el sitio, cinco de los 32 álbumes ya tienen el video caído y el componente necesita un fallback de cliente que detecta el placeholder gris de 120×90 px.

Además, cada tarjeta abre YouTube en una pestaña nueva. No existe una página de álbum dentro del sitio, aunque `albums` ya guarda nombre, fecha, portada y URL. La tabla tampoco tiene `slug` ni `context`, `legacy_id` es `NOT NULL` y no hay forma de crear o editar álbumes desde el front.

Una consulta a la base confirma un problema adicional: **las 32 filas de `albums` tienen `url` con `https://youtubevideo.blog/read/.../{id}/`, no con `youtube.com/watch?v=...`**. Una de esas URLs responde `403`. Si se dejaran como están, `parseYouTubeId` rechazaría las 32, las páginas de álbum mostrarían “video not available” y el formulario no dejaría guardar cambios por exigir una URL válida. El path legacy contiene el ID de 11 caracteres y los IDs probados responden `200` en el oEmbed de YouTube, así que la migración los convierte a `watch?v={id}`.

La base actual tiene 32 álbumes, con Queen como banda con más (8). Trece álbumes mencionados en `stories.album` no tienen fila en `albums` (Abbey Road, Help!, Sticky Fingers, Tattoo You, Vitalogy, Please Please Me, singles, etc.); para esos casos “Listen Full Album” conserva el fallback a la búsqueda de YouTube.

El id legacy puede no coincidir con el video que el usuario tiene en mente: Bleach está guardado como `VdPdFNptSU0`, mientras que el ejemplo del usuario usa `unSuYSetUHY`. La migración conserva el id legacy y el formulario permite reemplazarlo por el video preferido; los dos ids son válidos en YouTube.

El usuario pide tres cosas:

1. Que las portadas de "Listen Full Album" sean del mismo sitio y no de YouTube.
2. Un formulario en una URL `no-follow` que guarde en la base de datos una banda y sus álbumes con la forma:

```json
{
  "band": "Nirvana",
  "albums": [
    {
      "name": "Bleach",
      "year": "1989",
      "cover": "/public/albums/nirvana/bleach.webp",
      "url": "https://www.youtube.com/watch?v=unSuYSetUHY",
      "context": "Bleach is the debut studio album…"
    }
  ]
}
```

3. Que al hacer clic en una portada el usuario vaya a `/albums/nirvana/nevermind/`, una página interna con la información del álbum y el video incrustado tomado de `url`.

Decisiones cerradas con el usuario el 2026-12-03:

- **Portadas:** el formulario sube el archivo y se guarda como `bytea` en Postgres; se sirve desde una ruta del mismo dominio. No se usa `public/albums` ni un volumen persistente.
- **Acceso:** Basic Auth con `ALBUM_ADMIN_USER` y `ALBUM_ADMIN_PASSWORD`; además, la ruta es `noindex, nofollow` y no aparece en el sitemap.
- **Datos existentes:** los 32 álbumes se migran a portadas locales; los que ya no tienen miniatura quedan con un placeholder local con el nombre del álbum, nunca con una URL remota.

La interpretación de "no-follow" es **el formulario administrativo**, no las páginas públicas de álbum: las páginas `/albums/...` sí deben indexarse y entrar al sitemap para que el contenido nuevo sea descubrible.

"Todo dentro del mismo sitio" aplica a las portadas: dejan de venir de `i.ytimg.com`. El único recurso externo que queda es el iframe de YouTube, que es precisamente el video que el usuario pide incrustar desde `albums.url`.

## Alcance

**Dentro:**

### 1. Esquema de `albums` y migración

- Añadir a `albums`:
  - `slug varchar(255) NOT NULL` — slug del álbum, único por banda.
  - `context text NOT NULL DEFAULT ''` — párrafos separados por una línea en blanco (`\n\n`).
  - `cover_data bytea` — bytes de la portada; `NULL` si no hay portada local.
  - `cover_mime varchar(64)` — `image/jpeg`, `image/png`, `image/webp` o `image/avif`; `NULL` si no hay portada.
  - `updated_at timestamptz NOT NULL DEFAULT now()` — versiona la URL de la portada y alimenta `lastModified` del sitemap.
- `legacy_id` pasa a ser nullable. Sigue siendo `UNIQUE`; Postgres permite varios `NULL`, y los álbumes creados desde el formulario no tienen id legacy.
- `cover_path` se conserva como fuente de la migración y auditoría, con `DEFAULT ''`. **Nunca se renderiza si no hay portada local (`cover_mime IS NULL`)**; la portada pública se deriva solo de `cover_mime`/`cover_data`.
- Índices/constraints:
  - `UNIQUE (band_id, slug)` → `albums_band_slug_unique`.
  - `INDEX (band_id, name)` → `albums_band_name_idx`, para resolver el enlace "Listen Full Album" de la ficha de canción por nombre de álbum.
  - Se conserva `albums_band_id_idx`.
- Migración `drizzle/0003_album_pages.sql`:
  - Añade las columnas, quita `NOT NULL` a `legacy_id`, rellena `slug` de las 32 filas existentes con una expresión SQL equivalente a `albumSlugify` y desempata duplicados por banda con `row_number()` (`nevermind`, `nevermind-2`, …).
  - Al final deja `slug NOT NULL` y crea los índices. Un álbum con nombre vacío o solo signos usa `album-{id}`.
  - No descarga portadas; eso lo hace el script de la sección 10.
- `src/db/schema.ts` refleja el esquema final. Para `bytea` se usa `customType<{ data: Buffer; driverData: Buffer }>` de Drizzle.
- **Ninguna consulta de listado selecciona `cover_data`.** Solo la ruta de portada lo lee. Para saber si hay portada se selecciona `cover_mime`/`updated_at` y se calcula `coverUrl`.

### 2. Portadas dentro del sitio

- La portada se sube como archivo desde el formulario, se valida, se **procesa con `sharp`** y se guarda en `cover_data` + `cover_mime`.
  - `sharp` ya está instalado como dependencia de Next (`0.35.4`); se declara como dependencia directa en `package.json` para no depender de una dependencia transitiva.
  - Procesamiento: `rotate()` para respetar la orientación EXIF, `resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })`, `webp({ quality: 82, effort: 4 })` y eliminación de metadata. Se guarda el buffer resultante como `image/webp`; el tamaño típico queda en ~50–200 KB.
  - El archivo de entrada puede pesar hasta 2 MiB. Se rechazan SVG, GIF, archivos que `sharp` no pueda decodificar y salidas mayores a 1 MiB (se reintenta con calidad 75; si sigue excediendo, `400`).
  - Las 32 portadas migradas pasan por el mismo procesamiento, así que la base queda en ~3–5 MB, no en decenas de MB.
- Se sirve en `GET /media/albums/[id]/cover/` (`src/app/media/albums/[id]/cover/route.ts`):
  - Responde solo si `cover_data` no es `NULL`; si no, `404`.
  - `Content-Type` = `cover_mime`, `Content-Length` real, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'`, `Content-Disposition: inline`.
  - `Cache-Control: public, max-age=31536000, immutable` porque la URL incluye `?v={updatedAt}`. Cualquier guardado exitoso actualiza `updated_at`, así que la URL cambia aunque solo se edite el contexto; es un coste pequeño aceptado para que el sitemap refleje la edición.
  - No requiere auth: es una imagen pública. Vive fuera de `/api/` para que el `Disallow: /api/` de `robots.txt` no bloquee la portada a Google Imágenes.
- `coverUrl` se construye en las consultas como:
  ```ts
  `/media/albums/${album.id}/cover/?v=${Math.floor(album.updatedAt.getTime() / 1000)}`
  ```
  y es `null` si `cover_mime` es `null`.
- `AlbumCover` (`src/shared/ui/AlbumCover.tsx`):
  - Acepta `src: string | null` y `sizes?: string`.
  - Si `src` es `null` o falla la carga, muestra el recuadro neutro con el nombre (comportamiento actual).
  - Se elimina `PLACEHOLDER_MAX_WIDTH` y la comprobación `naturalWidth <= 120`: ya no hay placeholders de YouTube, y una portada local pequeña no debe tratarse como rota.
  - Sigue con `next/image` `unoptimized`: la imagen ya está convertida a WebP de ~1200 px y no necesita otra pasada del optimizador; así se evita depender de su caché efímero en Railway.
  - Pasa de `object-cover` a `object-contain` sobre el fondo neutro existente: las miniaturas 4:3 migradas y las portadas cuadradas subidas se ven completas, sin recortes.
- No se crea `public/albums/`. El `cover` del JSON de ejemplo se materializa como el archivo subido y su URL pública derivada, no como una ruta escrita a mano.

### 3. Formulario de administración `noindex, nofollow`

- Ruta de página: `/admin/albums/` (`src/app/admin/albums/page.tsx`), con `export const dynamic = "force-dynamic"`.
- Ruta de escritura: `POST /api/admin/albums/` (`src/app/api/admin/albums/route.ts`).
- **Basic Auth** en `src/proxy.ts` (Next 16; `middleware.ts` está deprecado):
  - Matcher: `["/admin/:path*", "/api/admin/:path*"]`.
  - Credenciales desde `ALBUM_ADMIN_USER` y `ALBUM_ADMIN_PASSWORD` (solo servidor).
  - Si falta cualquiera de las dos variables, responde `503` y no deja pasar (`fail closed`).
  - Sin credenciales o incorrectas: `401` con `WWW-Authenticate: Basic realm="Album admin", charset="UTF-8"`.
  - Comparación en tiempo constante (`crypto.timingSafeEqual` sobre digests SHA-256) para no filtrar longitud ni prefijos.
  - Solo se usa sobre HTTPS (Railway y el dominio lo proveen); en local, `localhost`. No hay formulario de login ni logout: el navegador conserva las credenciales hasta cerrarse.
- **CSRF** en la ruta de escritura, porque Basic Auth se envía automáticamente a peticiones cross-site:
  - Exige `X-Admin-Request: 1` (el formulario lo añade con `fetch`).
  - Exige `Origin` igual al origen de `NEXT_PUBLIC_SITE_URL` o al origen de la petición; ausente o distinto → `403`.
- **SEO de la ruta administrativa**:
  - `metadata.robots = { index: false, follow: false, noarchive: true }`.
  - Cabecera `X-Robots-Tag: noindex, nofollow, noarchive` para `/admin/:path*` y `/api/admin/:path*` en `next.config.ts`.
  - `Cache-Control: no-store` para `/admin/:path*`.
  - `robots.ts` añade `"/admin/"` a `disallow` (además de `/api/` y `/search/`).
  - No aparece en `Header`, `Footer`, búsqueda, sitemap ni ningún enlace público.
- La ruta no es "seguridad por oscuridad": la protección real es Basic Auth; `noindex`/`nofollow` es higiene SEO.

### 4. Interfaz del formulario

- `page.tsx` (servidor) carga:
  - `getBandOptions()`: todas las bandas (`id`, `slug`, `name`) ordenadas por nombre.
  - Si `searchParams.band` coincide con una banda, `getAlbumsForAdmin(bandId)`: álbumes de esa banda con `id`, `slug`, `name`, `releaseDate`, `context`, `url` y `coverUrl`.
- `src/shared/admin/AlbumForm.tsx` (`"use client"`):
  - Selector de banda en un `<form method="get" action="/admin/albums/">` con botón "Load"; al cargar, la URL queda `/admin/albums/?band={slug}`. Sin banda seleccionada solo se muestra el selector.
  - Un `fieldset` por álbum con:
    - `name` (texto, obligatorio).
    - `year` (número de 4 dígitos, obligatorio).
    - `cover` (file input, `accept="image/jpeg,image/png,image/webp,image/avif"`; obligatorio al crear, opcional al editar; muestra la portada actual o una vista previa local con `URL.createObjectURL`).
    - `url` (texto). Obligatoria y válida al crear; en una fila existente se puede conservar sin cambios aunque sea inválida (la página usará el fallback).
    - `context` (textarea, opcional, máximo 20 000 caracteres).
  - Cada fila existente lleva un `input hidden` con su `id`. Las filas nuevas no lo llevan.
  - Botón "Add album" para añadir filas nuevas; botón "Remove" solo en filas nuevas (borrar un álbum existente queda fuera de alcance).
  - Botón "Save albums" con estado "Saving…" mientras se envía.
  - Validación de cliente para tamaño/tipo de archivo y campos obligatorios; **el servidor vuelve a validar todo**.
  - Envía `FormData` a `/api/admin/albums/` con `headers: { "X-Admin-Request": "1" }`.
  - Error: `role="alert"` con el mensaje del servidor y conserva los valores introducidos.
  - Éxito: recarga con `window.location.assign` a `/admin/albums/?band={bandSlug}&saved={count}` para mostrar los datos ya persistidos; la página muestra `role="status"` "Saved {n} albums."
  - Límites por envío: máximo 10 filas (existentes + nuevas), máximo 8 portadas nuevas o reemplazadas y 2 MiB por archivo de entrada. Queen tiene 8 álbumes, así que todas sus portadas caben en un envío.
- Etiquetas del formulario en inglés, como el resto del producto. El formulario no se traduce ni se indexa.

### 5. Contrato de `POST /api/admin/albums/`

Cuerpo `multipart/form-data`:

| Campo | Tipo | Regla |
| --- | --- | --- |
| `bandId` | entero | Debe existir en `bands`. |
| `albumCount` | entero | 1–10 filas en total. |
| `album_{i}_id` | entero opcional | Si existe, el álbum debe pertenecer a `bandId`. |
| `album_{i}_name` | texto | 1–255 caracteres después de `trim`. |
| `album_{i}_year` | entero | 1900–(año actual + 1). |
| `album_{i}_url` | texto | URL de YouTube con id de 11 caracteres al crear o al cambiar la URL. En una fila existente, si el valor es idéntico al guardado y es inválido, se conserva sin error. |
| `album_{i}_context` | texto | 0–20 000 caracteres; se conservan los saltos de línea. |
| `album_{i}_cover` | archivo opcional | Obligatorio si la fila no tiene `id`; JPEG/PNG/WebP/AVIF; ≤ 2 MiB de entrada; firma de bytes válida. Máximo 8 archivos por envío (nuevos o reemplazos). |

- La ruta comprueba `Content-Length` antes de parsear: > 20 MB → `413`. Después valida que haya ≤ 8 archivos y que ninguno supere 2 MiB; el proxy queda como backstop.
- El servidor normaliza `\r\n` a `\n` y recorta los extremos de `context` antes de guardarlo.
- `parseYouTubeId(url)` acepta `youtube.com/watch?v=`, `m.youtube.com`, `music.youtube.com`, `youtu.be/{id}`, `youtube.com/shorts/{id}`, `youtube.com/embed/{id}` y `youtube.com/live/{id}`; rechaza playlists sin `v`, hosts ajenos e ids que no sean 11 caracteres `[A-Za-z0-9_-]`.
- La URL se normaliza a `https://www.youtube.com/watch?v={id}` antes de guardar.
- Regla de URL existente: si `album_{i}_id` existe, la URL coincide exactamente con la guardada y no es válida, se acepta sin cambios; si el usuario la modifica, se exige una URL válida. Las filas nuevas siempre exigen URL válida.
- `slug`:
  - Al crear: `albumSlugify(name)`; si ya existe en la banda, `-2`, `-3`, … hasta 5 intentos. Ante violación de unicidad, reintenta; si se agota, `409`.
  - Al editar: **el slug no cambia**, aunque cambie el nombre. La URL pública es estable.
- `year` → `release_date`:
  - Alta: `${year}-01-01`.
  - Edición: si el año no cambia, se conserva el `release_date` existente (puede tener día/mes legacy); si cambia, `${year}-01-01`.
- Portada:
  - Alta sin archivo → `400` con `field: "album_{i}_cover"`.
  - Edición sin archivo → conserva `cover_data`/`cover_mime`.
  - Con archivo → `sharp` lo decodifica, lo redimensiona a máximo 1200×1200, lo convierte a WebP calidad 82 y guarda el resultado en `cover_data` con `cover_mime = "image/webp"`.
  - Si `sharp` no puede decodificar el archivo o el MIME no está permitido, `400`. Si el WebP resultante supera 1 MiB, se reintenta con calidad 75; si sigue excediendo, `400`. El archivo original no se guarda.
- `updated_at` se actualiza en **cada guardado exitoso** (alta, cambio de nombre, año, URL, contexto o portada). Así el sitemap refleja la edición y la URL de la portada cambia; el coste es una nueva descarga de una imagen ya optimizada.
- Todas las filas se validan antes de escribir. La escritura va en una transacción: si una fila falla, no se guarda ninguna.
- Respuesta con `Cache-Control: no-store`:
  - `200 { saved: [{ id, slug, created: boolean }] }`.
  - `400 { error: string, field?: string }`.
  - `403` por CSRF.
  - `409` por colisión de slug no resuelta.
  - `413` por cuerpo o archivo demasiado grande.
  - `500 { error: "Internal error" }` sin detalles de Postgres.
- Tras guardar, `revalidatePath` de:
  - `/bands/{bandSlug}/`
  - `/albums/{bandSlug}/{albumSlug}/` de cada fila guardada
  - `/sitemap.xml`

### 6. Página interna de álbum

- Ruta: `/albums/[band]/[album]/` (`src/app/albums/[band]/[album]/page.tsx`), con `trailingSlash: true` existente.
- `generateStaticParams()` usa `getAllAlbumSlugs()` y genera las 32 páginas actuales en el build.
- `export const revalidate = 60;` y `dynamicParams` por defecto (`true`): un álbum creado desde el formulario se renderiza on-demand sin redeploy.
- `generateMetadata` y la página comparten `getAlbumBySlugs` con `cache` de React, como las demás fichas.
- Si la banda o el álbum no existen, `notFound()`.
- Composición (`src/shared/sections/AlbumDetail.tsx`, componente servidor):
  - Fondo `#efefef`, texto `neutral-900`, contenedor `mx-auto max-w-5xl px-4 py-6 sm:px-8`.
  - `Breadcrumb`: Home › Banda › Álbum.
  - Tarjeta blanca con portada cuadrada (`aspect-square`, `AlbumCover`) y, al lado:
    - Enlace a `/bands/{bandSlug}/` con el nombre de la banda.
    - `h1` con el nombre del álbum (`translate="no"`).
    - Año (`releaseDate.slice(0, 4)`).
    - Enlace externo discreto "Watch on YouTube" solo si la URL es válida; `target="_blank"` y `rel="noopener noreferrer"`.
  - Bloque de video: barra negra "Full Album" y `VideoEmbed` con el id extraído de `url` (`youtube-nocookie.com/embed/{id}`), `loading="eager"`.
    - Si `parseYouTubeId(url)` devuelve `null`, no se renderiza iframe ni enlace externo: se muestra un recuadro "This album video is not available yet." Los álbumes legacy con enlaces caídos no rompen la página.
  - Sección "About the album" solo si `context` no está vacío:
    - Se divide por `\n{2,}`, se recorta cada párrafo y se renderizan `<p>` con React (sin `dangerouslySetInnerHTML`).
- SEO (`src/lib/album-seo.ts`, nuevo):
  - `albumPath(album)` → `/albums/{band.slug}/{album.slug}/`.
  - `buildAlbumMetadata`:
    - `title`: `{name} by {band.name} ({year}) — Full Album`.
    - `description`: primer párrafo de `context` truncado a 160; si no hay, `{name} by {band.name}, released in {year}. Listen to the full album.`.
    - `alternates.canonical`, Open Graph `music.album`, imagen de portada si existe.
  - JSON-LD `MusicAlbum`:
    - `name`, `datePublished` (`release_date`), `url`, `description`, `image` absoluta si hay portada, `byArtist` como `MusicGroup` con nombre y URL de la banda.
  - JSON-LD `BreadcrumbList` de tres niveles.
  - `jsonLdString` existente para escapar el HTML.
- `AlbumDetail` no muestra el `context` en la tarjeta superior ni en el listado; solo en la página.

### 7. "Listen Full Album" y enlaces entrantes

- `BandAlbum` (`src/db/queries.ts`) pasa a:
  ```ts
  type BandAlbum = {
    id: number;
    slug: string;
    name: string;
    releaseDate: string;
    coverUrl: string | null;
  };
  ```
- `getAlbumsByBand(bandId)` selecciona `slug` y `cover_mime`/`updated_at` (nunca `cover_data`) y calcula `coverUrl`. No selecciona `url` ni `context`: el shelf no los muestra.
- `AlbumShelf` recibe `{ bandSlug, albums }`:
  - Enlace interno con `next/link` a `/albums/{bandSlug}/{album.slug}/`.
  - Se elimina `target="_blank"` y `rel`.
  - `aria-label`: `View {name} ({year}) album page`.
  - Sigue mostrando **solo** portada, nombre y año; no muestra `context` ni la URL de YouTube.
  - La portada pasa de `aspect-[4/3]` a `aspect-square` con `object-contain`: las portadas de álbum subidas son cuadradas y las miniaturas 4:3 migradas no se recortan. El ancho de 224 px (`w-56`) y el resto del layout no cambian.
- `src/app/bands/[band]/page.tsx` pasa `bandSlug={band.slug}` a `AlbumShelf`.
- `StoryHero` ("Listen Full Album" de la ficha de canción):
  - Nueva prop `albumHref?: string | null`.
  - Si existe, renderiza un `<Link>` interno a la página del álbum; si no, conserva el enlace externo a la búsqueda de YouTube como fallback.
  - `src/app/read/[band]/[song]/page.tsx` resuelve el álbum con `getAlbumByBandSlugAndName(story.band.slug, albumTitle(story.album))` y pasa el href. `albumTitle` se exporta desde `StoryHero` para no duplicar la regla que quita `(YYYY)`.
- Los enlaces de `AlbumShelf` y `StoryHero` llevan al usuario a la página interna; la página interna sí puede ofrecer "Watch on YouTube" como acción secundaria.

### 8. Consultas nuevas

En `src/db/queries.ts`:

- `getAlbumBySlugs(bandSlug, albumSlug): Promise<AlbumDetail | null>` — join `albums` + `bands`, incluye `context` y `coverUrl`.
- `getAlbumByBandSlugAndName(bandSlug, name): Promise<{ slug: string } | null>` — igualdad exacta `albums.name = name` (el título de la historia ya viene sin `(YYYY)`), primer resultado por `release_date`; usa `albums_band_name_idx`. Si no hay coincidencia exacta, el hero cae al fallback de YouTube.
- `getAllAlbumSlugs(): Promise<{ band: string; album: string }[]>` — para `generateStaticParams`.
- `getAllAlbumsForSitemap(): Promise<{ band: string; album: string; updatedAt: Date }[]>`.
- `getBandOptions(): Promise<{ id: number; slug: string; name: string }[]>`.
- `getAlbumsForAdmin(bandId): Promise<AdminAlbum[]>` — incluye `context`, `url`, `coverUrl`.

Tipos nuevos:

```ts
export type AlbumDetail = {
  id: number;
  slug: string;
  name: string;
  releaseDate: string;
  context: string;
  coverUrl: string | null;
  url: string;
  band: { id: number; slug: string; name: string; logoPath: string };
};
```

`AdminAlbum` repite los campos de edición (`id`, `slug`, `name`, `releaseDate`, `context`, `url`, `coverUrl`).

### 9. Sitemap y robots

- `src/app/sitemap.ts`:
  - Añade `getAllAlbumsForSitemap()` al `Promise.all`.
  - Añade las URLs `${base}/albums/{band}/{album}/` con `lastModified: updatedAt`, `changeFrequency: "monthly"` y `priority: 0.7`.
  - `export const revalidate = 60;` para que un álbum nuevo entre sin redeploy.
- `src/app/robots.ts` mantiene `/api/` y `/search/` y añade `/admin/`.
- Las páginas de álbum son indexables y followables. Solo el formulario y su API son `noindex, nofollow`.

### 10. Migración de los 32 álbumes existentes

- `scripts/migrate-albums.ts` (nuevo, `npx tsx scripts/migrate-albums.ts`), en dos pasadas idempotentes:
  1. **URLs legacy → YouTube.**
     - Si `parseYouTubeId(url)` ya devuelve un id, se normaliza y no se toca más.
     - Si la URL es de `youtubevideo.blog` (o cualquier host) y contiene un segmento de path de 11 caracteres `[A-Za-z0-9_-]`, se extrae **el último segmento que cumpla el patrón** (no el primero: `gal-godonut` también mide 11 y precede al id real `VdPdFNptSU0`) y se guarda `https://www.youtube.com/watch?v={id}`.
     - Si la URL no tiene id, se intenta extraerlo de `cover_path` (`i.ytimg.com/vi/{id}/...`).
     - Si se obtiene un id, se actualiza `url` y `updated_at`. Si no, se deja la URL y se lista al final para corrección manual.
     - Se reporta cuántas URLs se convirtieron desde el path, desde la portada o quedaron pendientes. Los 32 álbumes actuales deben quedar con URL válida: la del path o la de la portada.
  2. **Portadas locales.**
     - Selecciona álbumes con `cover_data IS NULL AND cover_path <> ''`.
     - Descarga `cover_path` con timeout de 10 s y `User-Agent` propio.
     - Valida con `sharp.metadata()`: MIME de imagen permitida, ≤ 2 MiB de entrada y dimensiones mayores a 160×120 (una miniatura válida es 480×360; el placeholder de YouTube es 120×90).
     - Procesa con el mismo pipeline del formulario (máx. 1200 px, WebP calidad 82) y guarda `cover_data` + `cover_mime = "image/webp"`; deja `cover_path = ''` y actualiza `updated_at`.
     - Fallo permanente (404/410, MIME inválido, dimensiones de placeholder o > 2 MiB): deja `cover_path = ''` y registra el álbum; la UI mostrará el placeholder local con el nombre.
     - Fallo transitorio (red, timeout, 5xx): conserva `cover_path` para reintentar en la siguiente ejecución.
     - Es idempotente: las filas con `cover_data` no se vuelven a tocar.
- `scripts/fetch-band-data.ts`:
  - Al insertar un álbum legacy, calcula `slug` con `albumSlugify` y, si ya existe en la banda, añade `-2`, `-3`, … igual que la API; lo incluye en el `insert`.
  - Convierte `url` con el mismo helper de URLs legacy antes de insertar, para que un álbum legacy nuevo no nazca con un enlace `youtubevideo.blog`.
  - En el `onConflictDoUpdate` sigue actualizando solo `name` y `releaseDate`; **no pisa** `slug`, `url`, `cover_data`, `cover_mime`, `context` ni `legacy_id`. Esto protege las ediciones del formulario.
  - Los álbumes legacy nuevos entran con `cover_path` remoto y sin portada local; hay que ejecutar `migrate-albums` después de `fetch-band-data`. Se documenta en el runbook.
- Tras la migración, ninguna página pública debe solicitar imágenes a `i.ytimg.com` ni a `youtubevideo.blog`, y las 32 páginas de álbum deben tener un iframe de YouTube o un fallback explícito si el video fue eliminado.

### 11. Documentación y entorno

- `.env.example`: añadir
  ```bash
  # Basic Auth del formulario /admin/albums/. Sin ambas, la ruta responde 503.
  ALBUM_ADMIN_USER=
  ALBUM_ADMIN_PASSWORD=
  ```
- `docs/operacion/02-formulario-albumes.md` (nuevo): cómo entrar, subir portadas, límites, qué hacer si un álbum queda con placeholder, cómo ejecutar la migración de URLs y portadas, cómo revisar los IDs convertidos desde `youtubevideo.blog`, cómo rotar credenciales y cómo verificar que no se hotlinkea YouTube.
- `docs/README.md`: añadir el enlace a `operacion/02-formulario-albumes.md` y registrar las páginas de álbum en el estado del proyecto.
- `docs/estrategia/01-seo.md`: añadir `/albums/{band}/{album}/` como tipo de página indexable, con `MusicAlbum`, `BreadcrumbList`, canonical y entrada en el sitemap. Anotar que los 32 álbumes se indexan desde el primer deploy aunque el `context` se complete después.
- `CLAUDE.md`: bloque de estado de SPEC 14 al terminar, con la conversión de URLs legacy, la migración de las 32 portadas y las variables de entorno como pasos de despliegue.
- `package.json`: añadir `sharp` a `dependencies` (ya está instalado como dependencia de Next, pero se declara directo) y el script `"test": "node --import tsx --test src/lib/album-slug.test.ts src/lib/youtube.test.ts"` para las pruebas unitarias de helpers.

**Fuera de alcance:**

- Crear o editar bandas desde el formulario. El selector solo lista bandas existentes; una banda nueva requiere su logo, descripción y género por el flujo actual.
- Borrar álbumes, cambiarles el slug después de crearlos o fusionar duplicados.
- Editar el HTML del contexto: `context` es texto plano, sin Markdown ni HTML.
- Subir varias imágenes por álbum, galerías, tracklists, duración, sello discográfico, productores o fechas completas distintas del año.
- Procesar variantes múltiples de la misma portada (thumb, full, retina); se guarda un único WebP de hasta 1200 px.
- Servir las portadas desde un CDN externo, S3, Cloudinary o un volumen de Railway.
- Autenticación multiusuario, roles, auditoría de cambios, historial de versiones o "soft delete".
- Mostrar en la página del álbum las canciones/historias del sitio que pertenecen a ese álbum. El cruce con `stories.album` queda para otra spec.
- Reproducir el audio del álbum fuera del iframe de YouTube.
- Traducir el contenido del formulario o el `context`.
- Cambiar el diseño del home, `PopularBands`, `StoryGrid` o `BandInfo`.
- Reparar URLs de YouTube que hayan sido eliminadas o que no contengan un id reconocible; se listan y la página degrada hasta que el usuario las corrija en el formulario.
- Crear filas para los 13 álbumes que aparecen en `stories.album` pero no en `albums` (Abbey Road, Help!, Sticky Fingers, Tattoo You, Vitalogy, Please Please Me, singles, etc.). Esas historias conservan el fallback a la búsqueda de YouTube; se podrán crear después desde el mismo formulario.

## Modelo de datos

### Tabla `albums` después de la migración

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `serial` | PK. |
| `legacy_id` | `integer` | Ahora nullable; `UNIQUE`, varios `NULL` permitidos. |
| `band_id` | `integer NOT NULL` | FK a `bands.id`. |
| `slug` | `varchar(255) NOT NULL` | Único por banda. Inmutable tras crear. |
| `name` | `varchar(255) NOT NULL` | Nombre visible. |
| `release_date` | `date NOT NULL` | Legacy conserva día/mes; las altas nuevas usan `YYYY-01-01`. |
| `context` | `text NOT NULL DEFAULT ''` | Párrafos separados por `\n\n`; texto plano. |
| `cover_path` | `text NOT NULL DEFAULT ''` | Fuente legacy/auditoría; no se renderiza. |
| `cover_data` | `bytea` | WebP procesado con `sharp` (máx. 1200 px, calidad 82). |
| `cover_mime` | `varchar(64)` | `image/webp` para las portadas procesadas. |
| `url` | `text NOT NULL` | URL de YouTube normalizada (`watch?v=…`); las legacy se convierten en la migración. |
| `updated_at` | `timestamptz NOT NULL DEFAULT now()` | Se actualiza en cada guardado; versiona la portada y alimenta `lastModified`. |

Con `sharp`, 32 portadas de ~50–200 KB ocupan ~3–5 MB, y el tile de 224 px descarga una imagen ya optimizada, no el original de 2 MB. Las consultas de listado nunca leen `cover_data`.

### Migración de slugs

La migración rellena los slugs existentes con una regla equivalente a `albumSlugify`:

1. minúsculas;
2. quitar apóstrofes;
3. reemplazar cualquier secuencia que no sea `[a-z0-9]` por `-`;
4. colapsar `-` repetidos y recortar los extremos;
5. si queda vacío, `album-{id}`;
6. desempatar por `(band_id, slug)` con `row_number()`: `nevermind`, `nevermind-2`, etc.

`albumSlugify` en TypeScript usa la misma regla (normaliza acentos a ASCII, corta a 80 caracteres y usa `"album"` como fallback). La migración SQL no necesita normalizar acentos porque los nombres actuales son ASCII; las altas nuevas usan el helper.

### Mapeo del JSON del usuario a la base de datos

| JSON | Destino |
| --- | --- |
| `band` | `band_id`: el selector resuelve la banda existente por nombre/slug. |
| `albums[].name` | `albums.name` + `albums.slug` generado. |
| `albums[].year` | `albums.release_date` (`{year}-01-01` en altas). |
| `albums[].cover` | Archivo subido → `sharp` → WebP en `cover_data` + `cover_mime`; URL pública derivada `/media/albums/{id}/cover/?v=…`. |
| `albums[].url` | `albums.url` normalizada a `https://www.youtube.com/watch?v={id}`. |
| `albums[].context` | `albums.context`. |

### URL de portada

```ts
function coverUrl(album: { id: number; coverMime: string | null; updatedAt: Date }): string | null {
  if (!album.coverMime) return null;
  return `/media/albums/${album.id}/cover/?v=${Math.floor(album.updatedAt.getTime() / 1000)}`;
}
```

Las consultas de listado seleccionan `cover_mime` y `updated_at`, nunca `cover_data`. La ruta `GET /media/albums/[id]/cover/` es la única que lee los bytes.

## Plan de implementación

1. **Esquema y migración.** Modificar `src/db/schema.ts`; generar `drizzle/0003_album_pages.sql` con `drizzle-kit` y editar el SQL para añadir el backfill de slugs entre la creación de la columna nullable y el `SET NOT NULL`, además de `legacy_id` nullable y los dos índices. Verificación: `npx drizzle-kit generate` no produce diferencias pendientes; `npx drizzle-kit migrate` aplica; las 32 filas tienen `slug` no vacío y `legacy_id` acepta `NULL`; insertar un álbum de prueba sin `legacy_id` funciona.
2. **Helpers y tests.** Crear `src/lib/album-slug.ts` y `src/lib/youtube.ts` (`parseYouTubeId`, `normalizeYouTubeUrl`, `normalizeLegacyYouTubeUrl`), sus tests en `src/lib/album-slug.test.ts` y `src/lib/youtube.test.ts`, y el script `npm test`. Verificación: `npm test` pasa los casos de `watch`, `youtu.be`, `shorts`, `embed`, `live`, `music.youtube`, playlist sin `v`, host ajeno, id corto, URL `youtubevideo.blog` con id en el path (incluidos `gal-godonut/VdPdFNptSU0` y `@thebeatles/Xw8XzYYBp1Y`), apóstrofes, acentos y nombre vacío.
3. **Auth, proxy y cabeceras.** Crear `src/lib/admin-auth.ts` y `src/proxy.ts`; añadir `X-Robots-Tag`, `Cache-Control: no-store` y `experimental.proxyClientMaxBodySize: "20mb"` en `next.config.ts`; añadir `/admin/` a `robots.ts`. Verificación: sin credenciales `/admin/albums/` responde 401 con `WWW-Authenticate`; con credenciales responde 200 y trae `X-Robots-Tag`; sin variables responde 503.
4. **Consultas.** Añadir tipos y funciones de la sección 8, incluido `coverUrl`, sin seleccionar `cover_data`. Verificación: `npx tsc --noEmit`; `getAlbumsByBand` devuelve `slug` y `coverUrl` para los 32 álbumes; `getAlbumBySlugs("nirvana","nevermind")` devuelve la banda y `context` (cadena vacía en los legacy hasta que se editen).
5. **Ruta de portada.** Crear `src/app/media/albums/[id]/cover/route.ts`. Verificación: subir/insertar una portada de prueba y comprobar `200`, `Content-Type`, `Content-Length`, `nosniff` y `Cache-Control`; un id sin portada da 404; reemplazar la portada cambia `?v=` y el navegador pide la nueva URL.
6. **Formulario y API.** Crear `src/app/admin/albums/page.tsx`, `src/shared/admin/AlbumForm.tsx` y `src/app/api/admin/albums/route.ts` con validación, procesamiento `sharp`, transacción, CSRF, `revalidatePath` y manejo de errores. Verificación: guardar una banda con dos álbumes nuevos; repetir el envío y comprobar que actualiza, no duplica; editar un álbum existente con URL legacy sin tocarla y comprobar que guarda; probar año inválido, URL de playlist en una fila nueva, archivo > 2 MiB, MIME no permitido, más de 8 archivos, falta de `X-Admin-Request` y `Origin` ajeno; en todos los casos no se escribe ninguna fila. Comprobar que la portada guardada es WebP y ≤ 1 MiB.
7. **Página de álbum.** Crear `src/lib/album-seo.ts`, `src/shared/sections/AlbumDetail.tsx` y `src/app/albums/[band]/[album]/page.tsx`. Verificación: `/albums/nirvana/nevermind/` muestra portada, banda, nombre, año, contexto y iframe de YouTube; un slug inexistente da 404; el HTML tiene canonical, `MusicAlbum` y `BreadcrumbList`; un álbum con URL inválida no renderiza iframe y no rompe.
8. **Enlaces y sitemap.** Cambiar `AlbumShelf`, la página de banda, `StoryHero` y la página de lectura; añadir álbumes a `sitemap.ts`. Verificación: en `/bands/nirvana/` las tarjetas enlazan a `/albums/nirvana/{album}/` sin pestaña nueva y sin mostrar contexto; en una ficha de canción "Listen Full Album" abre el álbum interno cuando existe y mantiene la búsqueda de YouTube cuando no; el sitemap incluye los álbumes y no incluye `/admin/`.
9. **Backfill.** Crear `scripts/migrate-albums.ts`, declarar `sharp` como dependencia directa y actualizar `scripts/fetch-band-data.ts` para escribir `slug` y convertir URLs legacy sin pisar ediciones. Verificación: ejecutar el script; las 32 URLs quedan convertidas desde el path o desde `cover_path` (o listadas si no tienen id); los 32 álbumes quedan con `cover_data` WebP o con `cover_path = ''` y placeholder; una segunda ejecución no cambia filas ya migradas; el listado final muestra las URLs pendientes; en `/bands/nirvana/` la pestaña Network no solicita `i.ytimg.com` ni `youtubevideo.blog`.
10. **Cierre.** Actualizar `.env.example`, `docs/operacion/02-formulario-albumes.md` y `CLAUDE.md`. Verificación: `npm run build`, `npx tsc --noEmit`, `npm run lint`, `npm test`; revisión visual a 390, 768, 1024 y 1440 px; Lighthouse de escritorio en `/albums/nirvana/nevermind/` y `/bands/nirvana/` sin regresión de Accessibility/SEO; consola sin errores de hidratación.

## Criterios de aceptación

- [ ] `npm run build`, `npx tsc --noEmit`, `npm run lint` y `npm test` terminan sin errores.
- [ ] `albums` tiene `slug`, `context`, `cover_data`, `cover_mime` y `updated_at`; `legacy_id` es nullable; existe `UNIQUE (band_id, slug)` y `albums_band_name_idx`.
- [ ] Las 32 filas existentes tienen `slug` único por banda y una portada local WebP (`cover_data`) o un placeholder local (`cover_path = ''` y sin `cover_data`), nunca una URL remota renderizada.
- [ ] Las 32 URLs legacy se convierten a `https://www.youtube.com/watch?v={id}` desde el path o desde `cover_path`; las que no tengan id se listan para corrección manual.
- [ ] Las 32 páginas de álbum se indexan y entran al sitemap desde el primer deploy, aunque su `context` esté vacío; el contenido se completará después desde el formulario.
- [ ] `/admin/albums/` sin credenciales responde 401 con `WWW-Authenticate: Basic`; con credenciales correctas responde 200; si faltan `ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD`, responde 503.
- [ ] `/admin/albums/` responde con `X-Robots-Tag: noindex, nofollow, noarchive`, `Cache-Control: no-store` y `meta robots` de noindex/nofollow; `robots.txt` incluye `Disallow: /admin/`; el sitemap no contiene `/admin/`.
- [ ] El formulario permite seleccionar una banda, cargar sus álbumes, editar nombre/año/URL/contexto, reemplazar la portada y añadir hasta 8 álbumes nuevos en un envío (Queen tiene 8).
- [ ] Guardar dos álbumes nuevos inserta dos filas con slugs únicos, `release_date = {year}-01-01`, URL normalizada y portada en `bytea`; un segundo envío con los mismos `id` actualiza sin duplicar.
- [ ] Un envío con año inválido, URL de YouTube sin id en una fila nueva, archivo mayor a 2 MiB, MIME no permitido, más de 8 archivos, `Content-Length` > 20 MB, falta de `X-Admin-Request` u `Origin` ajeno responde 4xx y no escribe ninguna fila.
- [ ] Un álbum existente con URL legacy inválida se puede guardar sin tocar la URL; si el usuario cambia la URL, se exige que sea válida.
- [ ] La portada se guarda como WebP de hasta 1200 px y ≤ 1 MiB, y se sirve desde `/media/albums/{id}/cover/?v=…` en el mismo dominio, con `Content-Type: image/webp`, `nosniff` y caché inmutable; al reemplazarla cambia la URL versionada.
- [ ] La base con las 32 portadas procesadas ocupa aproximadamente 3–5 MB, no decenas de MB.
- [ ] `/bands/nirvana/` muestra "Listen Full Album" con portada local, nombre y año, sin contexto, y cada tarjeta enlaza a `/albums/nirvana/{album}/` en la misma pestaña.
- [ ] La pestaña Network de `/bands/nirvana/` no solicita imágenes a `i.ytimg.com` ni a `youtubevideo.blog`.
- [ ] `/albums/nirvana/nevermind/` muestra portada, banda enlazada, nombre, año, párrafos de `context` y el iframe `youtube-nocookie.com/embed/7NXz2sy6h40`; la página tiene canonical y JSON-LD `MusicAlbum` + `BreadcrumbList`.
- [ ] Un álbum inexistente da 404; un álbum con URL inválida muestra el mensaje de video no disponible y no rompe la página.
- [ ] "Listen Full Album" de `/read/...` enlaza a la página interna cuando el álbum existe (por ejemplo, `/albums/nirvana/nevermind/`) y conserva la búsqueda de YouTube para los 13 álbumes que solo aparecen en `stories.album`.
- [ ] El sitemap incluye `/albums/{band}/{album}/` para los 32 álbumes migrados y se refresca como máximo cada 60 s.
- [ ] Un álbum creado desde el formulario es accesible en `/albums/{band}/{slug}/` sin redeploy y aparece en `/bands/{band}/` tras la revalidación.
- [ ] Guardar solo el nombre, el contexto o la URL actualiza `updated_at`; la URL versionada de la portada cambia y el sitemap refleja el nuevo `lastModified`.
- [ ] La página del álbum y el formulario no tienen scroll horizontal a 390, 768, 1024 ni 1440 px.
- [ ] Lighthouse de escritorio en `/albums/nirvana/nevermind/` no tiene regresión respecto al baseline (Accessibility/SEO 100) y no hay errores de hidratación en consola.

## Decisiones

- **Sí:** guardar las portadas como `bytea` en Postgres. El usuario lo eligió; así la imagen persiste entre despliegues de Railway sin volumen, sin escribir en `public/` y sin depender de git. Coste aceptado: ~3–5 MB para 32 portadas WebP, backups de base más grandes y una ruta de aplicación en vez de un CDN.
- **Sí:** Basic Auth en `proxy.ts` con variables de entorno y `fail closed`. Es la opción elegida; no hay formulario de login ni sesiones. Si faltan las variables, la ruta queda inaccesible antes que abierta.
- **Sí:** migrar los 32 álbumes existentes: convertir la URL legacy a YouTube y procesar la portada a WebP local. La sección queda 100% local desde el primer deploy; los videos eliminados y las portadas que no se puedan recuperar muestran un fallback explícito y se pueden corregir desde el formulario.
- **Sí:** mantener `release_date` en vez de añadir `year`. Evita una migración destructiva, conserva las fechas legacy y las altas nuevas usan `YYYY-01-01`; la UI sigue mostrando solo el año.
- **Sí:** `legacy_id` nullable. Es la única forma de insertar álbumes manuales sin inventar ids legacy; el `UNIQUE` se conserva y Postgres admite múltiples `NULL`.
- **Sí:** slug inmutable tras crear el álbum. Cambiar el nombre visible no rompe la URL pública. Cambiar un slug queda como edición manual de base de datos, fuera de alcance.
- **Sí:** un formulario por banda con varias filas de álbum. Refleja la estructura `band + albums[]` que pidió el usuario y permite cargar un disco completo en un envío.
- **Sí:** selector de bandas existentes, sin crear bandas desde el formulario. Una banda necesita logo, descripción, género y ubicación; ese flujo no forma parte de esta spec.
- **Sí:** archivo obligatorio al crear un álbum y opcional al editar. Garantiza que todo álbum nuevo tenga portada local; los existentes pueden quedar con placeholder hasta que se editen.
- **Sí:** `context` como texto plano con párrafos separados por `\n\n`. Evita sanitizar HTML y mantiene el formulario simple; el render usa React, no `dangerouslySetInnerHTML`.
- **Sí:** las páginas de álbum son indexables y entran al sitemap. "No-follow" aplica al formulario administrativo; esconder las páginas públicas iría contra el objetivo de contenido.
- **Sí:** portada cuadrada (`aspect-square`) con `object-contain` en el shelf. Las portadas de álbum subidas son cuadradas y las miniaturas 4:3 migradas se ven completas; el `object-cover` actual recortaría una de las dos formas.
- **Sí:** ruta de escritura con `fetch` + `multipart/form-data` en vez de Server Action. Permite errores por campo sin perder el formulario, controla el límite de archivos y evita la limitación de 1 MB de las Server Actions. El proxy sube el buffer a 20 MB.
- **Sí:** protección CSRF con cabecera `X-Admin-Request` y validación de `Origin`. Basic Auth se envía automáticamente en peticiones cross-site; sin esto, un formulario externo podría escribir en la base.
- **Sí:** procesar las portadas con `sharp` (ya instalado) a WebP de máximo 1200 px y calidad 82. Evita descargar 2 MB en un tile de 224 px y reduce la base a ~3–5 MB. Se declara `sharp` como dependencia directa.
- **Sí:** convertir las URLs legacy `youtubevideo.blog` a `https://www.youtube.com/watch?v={id}` durante la migración, usando el id del path y, como fallback, el id de `cover_path`. Las 32 páginas quedan con video desde el primer deploy; el usuario revisa los IDs convertidos.
- **Sí:** permitir conservar una URL inválida existente si el usuario no la toca. Evita bloquear la edición de portada/contexto por un enlace legacy que aún no se ha corregido.
- **Sí:** máximo 8 portadas nuevas o reemplazadas por envío, porque Queen tiene 8 álbumes; el proxy se configura en 20 MB (8 × 2 MB + overhead).
- **Sí:** un solo `updated_at` que se actualiza en cada guardado. El sitemap refleja cualquier edición; la portada se vuelve a descargar solo cuando cambia su URL versionada.
- **Sí:** `getAlbumByBandSlugAndName` usa igualdad exacta sobre `albums.name`; `albumTitle` ya quita `(YYYY)`, el índice `(band_id, name)` sirve y los títulos actuales coinciden. Si no hay coincidencia, el hero cae al fallback de YouTube.
- **No:** guardar archivos en `public/albums`, S3 o un volumen de Railway. El usuario eligió Postgres y evita depender de un volumen persistente o de un paso manual de git.
- **No:** crear variantes thumb/full/retina de la misma portada. Un único WebP de hasta 1200 px cubre el tile y la ficha.
- **No:** borrar, fusionar o cambiar slugs desde el formulario. Mantiene la primera versión pequeña y evita romper URLs.
- **No:** mostrar tracklists, duración o sellos. El modelo actual no los tiene y no se pidieron.
- **No:** crear filas para los 13 álbumes que solo aparecen en `stories.album`; esas historias conservan el fallback a YouTube. Se podrán crear después con el mismo formulario.
- **No:** reparar videos de YouTube eliminados o URLs sin id reconocible. Se listan durante la migración y la página muestra el fallback hasta que el usuario las corrija.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El formulario administrativo queda abierto por olvidar las variables de entorno | `proxy.ts` responde 503 si falta `ALBUM_ADMIN_USER` o `ALBUM_ADMIN_PASSWORD`; nunca cae a "sin auth". |
| Basic Auth se reenvía en un POST cross-site y permite CSRF | Cabecera obligatoria `X-Admin-Request: 1` y `Origin` same-origin; ambos se validan antes de leer el cuerpo. |
| Subir archivos maliciosos (HTML/SVG disfrazado) y servirlos desde el dominio | Allowlist de MIME, firma de bytes, `nosniff`, `Content-Security-Policy: default-src 'none'` y `Content-Disposition: inline`; SVG no está permitido. |
| El proxy bufferiza el cuerpo multipart y corta una carga de varios álbumes | `experimental.proxyClientMaxBodySize: "20mb"`, máximo 10 filas y 8 portadas nuevas o reemplazadas de 2 MiB por envío; la ruta comprueba `Content-Length` y el número/tamaño de archivos antes de parsear. |
| Las portadas en `bytea` hacen lenta la página o disparan la memoria | Las consultas de listado nunca seleccionan `cover_data`; solo la ruta de portada lo lee. `sharp` reduce a WebP ~1200 px y la URL versionada permite caché inmutable. |
| Un archivo de entrada de 2 MiB sigue siendo un PNG/JPEG de alta resolución y `sharp` consume CPU/memoria | El límite de 2 MiB acota la entrada, el procesamiento es secuencial por archivo y el output se limita a 1 MiB; si `sharp` falla, se rechaza sin escribir. |
| Un reemplazo de portada sigue mostrando la imagen vieja por caché | La URL incluye `?v={updated_at}` y la respuesta es `immutable`; al cambiar la portada cambia la URL. |
| Editar solo el contexto cambia `updated_at` y fuerza una nueva descarga de la portada | La imagen ya está optimizada (~50–200 KB) y el coste es una sola petición; se acepta a cambio de que `lastModified` refleje la edición. |
| La migración de portadas falla a medias y deja filas sin portada | El script es idempotente, distingue fallo permanente de transitorio y nunca renderiza `cover_path`; las filas fallidas muestran placeholder y se pueden reemplazar desde el formulario. |
| Los slugs generados por SQL y por TypeScript difieren en acentos o puntuación | Los nombres actuales son ASCII; las altas nuevas usan el helper TypeScript. La unicidad la garantiza el índice, no el cálculo. |
| Un álbum nuevo no aparece hasta el siguiente build | `dynamicParams` permite renderizarlo on-demand, `revalidatePath` refresca banda y sitemap, y las rutas tienen ISR de 60 s. |
| El sitemap crece con álbumes borrados o sin slug | La consulta filtra `slug` no vacío; borrar queda fuera de alcance y no hay slugs nulos tras la migración. |
| Cambiar el nombre de un álbum no cambia su URL y confunde al usuario | Decisión explícita: el slug es estable. El nombre visible se actualiza en la página y en el shelf. |
| El enlace "Listen Full Album" de una ficha de canción no encuentra el álbum por diferencias de título (`Nevermind (1991)`, ediciones deluxe) | Se compara el título sin `(YYYY)` y de forma exacta; si no hay coincidencia, se conserva el fallback a la búsqueda de YouTube. |
| Los álbumes legacy con URL caída o eliminada muestran un iframe roto | La migración convierte el id legacy a `watch?v=`; `parseYouTubeId` devuelve `null` para lo que no se pueda convertir, no se renderiza iframe ni enlace externo y se muestra un mensaje de video no disponible. |
| La conversión legacy elige un segmento de 11 caracteres que no es el id (`gal-godonut` en `read/gal-godonut/VdPdFNptSU0/`) | El parser recorre el path desde el final y toma el último segmento de 11 caracteres; `index.php` no cumple el patrón. Hay tests para `gal-godonut` y `@thebeatles`. |
| La conversión legacy elige un id de YouTube que no es el video que el usuario quiere | El script reporta cada conversión (desde path o desde portada); el usuario revisa y corrige desde el formulario. |
| Los 32 álbumes se indexan con `context` vacío y generan contenido delgado | Decisión explícita del usuario: se indexan desde el inicio porque tienen portada, año, banda y video; el runbook deja pendiente completar los contextos y se puede cambiar a noindex más adelante. |
| El formulario conserva una URL inválida existente y el álbum queda sin video | La página muestra el fallback y un enlace externo; el formulario marca la URL como inválida y el usuario puede corregirla cuando quiera. |
| Los 13 álbumes de `stories.album` que no están en `albums` no tienen página interna | Se acepta el fallback a la búsqueda de YouTube; se podrán crear desde el formulario en otra iteración. |
| Basic Auth no tiene rate limit y puede sufrir fuerza bruta | Contraseña larga y única en variables de entorno; la ruta no está indexada ni enlazada. Si el riesgo crece, se añade rate limit en una spec posterior. |
| La sección "Listen Full Album" cambia de alto al pasar a portadas cuadradas | Es un cambio visual intencional; se revisa a 390, 768, 1024 y 1440 px y se mantiene el ancho de 224 px. |
| El formulario se vuelve inmanejable con muchas bandas o álbumes | Se carga una banda a la vez (`?band=slug`) y se limitan 10 filas por envío; editar un álbum existente no requiere añadir filas. |
| El `context` largo (varios miles de caracteres) afecta el render o el SEO | Límite de 20 000 caracteres, párrafos de texto plano y descripción SEO truncada a 160; el contenido completo se conserva en la página. |
