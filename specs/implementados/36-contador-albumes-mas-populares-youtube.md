# SPEC 36 — Contador de visitas en álbumes, «Albums More Popular» y revisión de videos de YouTube

> **Estado:** Implementado tras grilling (2026-12-24), mergeado a `main`, pusheado y desplegado en Railway (commits `7ccfc49`, `f2d9fe4`, `9e23ab6`; deploy actual `d55189b` del 2026-12-28 23:53 UTC, `SUCCESS`; verificado en producción el 2026-12-29). Medición a 14/28 días pendiente.
> **Depende de:** SPEC 12, SPEC 14, SPEC 19, SPEC 22, SPEC 33
> **Fecha:** 2026-12-24
> **Objetivo:** Añadir un contador de visitas en vivo a las páginas de álbum, publicar «Albums More Popular» en la portada y corregir los videos de YouTube caídos de las 32 páginas `/albums/`.

## Por qué existe esta spec

La portada concentra buena parte de las visitas, pero no ofrece suficientes caminos directos hacia las páginas de álbum. La observación del usuario es que muchas visitas se quedan en `/` y se pierden. Esta spec crea una nueva salida natural: una sección de álbumes ordenada por visitas reales, con portadas clicables debajo de «Bands More Popular».

La observación tiene respaldo parcial en la medición existente. En GA4 del 7 al 17 de diciembre de 2026 la home suma **197 páginas vistas brutas (36 % del total)** y **43 impresiones** (`docs/medicion/04-adsense-ga4-y-trafico-interno.md`); en 28 días hasta el 10 de diciembre suma 297 PV (34 %). En el corte limpio del 12 al 17 de diciembre, `/albums/*` suma 19 PV en 12 páginas, una muestra mínima (`docs/medicion/06-auditoria-fill-unidad-2026-12-18.md`). Son ventanas distintas y de muestra pequeña: la medición de esta spec será observacional, sin umbral inventado.

Las historias tienen un contador público de visitas en vivo desde la SPEC 12. Las páginas `/albums/{banda}/{álbum}/` no lo tienen, así que hoy no existe señal para ordenar álbumes por popularidad. La solución reutiliza la misma configuración del contador de historias: cada carga cuenta, sin deduplicación, anónimo y sin cookies, con el número corregido en la misma carga y el resto del sitio refrescado por ISR de 60 s.

La auditoría de YouTube del 2026-12-24 encontró **16 de 32** páginas de álbum con un video caído, privado o bloqueado por derechos. El problema creció desde la SPEC 14 (entonces eran 5). Esta spec incluye la actualización de esos links, previa propuesta y aprobación del usuario.

## Alcance

**Dentro:**

- **Contador de visitas en páginas de álbum.**
  - Columna `albums.views` (`integer NOT NULL DEFAULT 0`) con índice para el orden por popularidad.
  - Incremento atómico en una sola sentencia `UPDATE ... RETURNING`.
  - Endpoint `POST /api/album-views/` con la misma configuración que `/api/views/`.
  - Componente cliente que muestra el valor inicial en SSR, incrementa al montar y actualiza el número con el total devuelto por el servidor.
  - Número público junto al año del álbum, con el icono de ojo de las fichas de canción.
  - Documentación del contador en `docs/`.
- **Sección «Albums More Popular» en la portada.**
  - Consulta de hasta 10 álbumes con `views > 0`, ordenados por visitas y con desempate determinista. Si ningún álbum tiene visitas, la sección no se renderiza.
  - Componente servidor colocado justo debajo de «Bands More Popular» y antes del bloque de anuncio del home.
  - Solo portadas cuadradas clicables, sin publicar el total de visitas, enlazadas a `/albums/{banda}/{álbum}/`.
- **Auditoría y actualización de videos de YouTube de `/albums/`.**
  - Snapshot de los 32 videos actuales y lista de los 16 no reproducibles.
  - Re-auditoría en el momento de implementar, propuesta de reemplazo por álbum y aprobación explícita del usuario antes de escribir en la base.
  - Actualización desde `/admin/albums/` sin tocar nombre, año, contexto, fuentes ni bytes de portada. Se acepta que el admin actualice `updated_at` (y la URL versionada de la portada) de todos los álbumes de la banda.
  - Registro de la auditoría y de los reemplazos aplicados en `docs/operacion/12-auditoria-videos-albumes.md`.

**Fuera de alcance (para specs futuras):**

- Deduplicación por sesión, cookie, IP o día; filtro de bots o rastreadores; rate limit o protección antiabuso; autenticación, CORS o validación de `Content-Type` en los contadores.
- Incrementar `albums.views` desde la portada, `/bands/[band]/`, el carrusel `AlbumShelf`, la búsqueda o cualquier página distinta de `/albums/[band]/[album]/`.
- Contadores en vivo por tarjeta en la portada, bandas o estanterías de álbumes. La portada solo ordena y muestra portadas.
- Sembrar `albums.views` con la suma de vistas de las historias del álbum. El ranking arranca en 0 y solo muestra álbumes con visitas reales.
- Rellenar la sección con álbumes de 0 visitas cuando todavía no hay suficientes álbumes visitados.
- Mostrar o editar `albums.views` en el formulario de administración.
- Crear una página índice `/albums/` o un enlace «See all albums»; hoy no existe y no se añade en esta spec.
- Soportar playlists de YouTube, cambiar `parseYouTubeId` o modificar el esquema de `albums.url`.
- Un cron o monitor automático de caída de videos de YouTube; la auditoría es manual y queda documentada.
- Un script de mantenimiento o un cambio en `/admin/albums/` para actualización parcial de filas; se usa el formulario existente y se acepta su efecto sobre la banda completa.
- Cambiar el contrato o el comportamiento de `/api/views/`, `StoryViews` o de las visitas de historias.
- Nuevos eventos de GA4 para clics en la sección de álbumes. La evaluación se hace con las páginas vistas actuales.
- Cambiar `revalidate`, `experimental.staleTimes` o la densidad de anuncios del home.

## Auditoría de YouTube (snapshot 2026-12-24)

Se revisaron las 32 URLs de `albums.url` que alimentan las 32 páginas `/albums/{banda}/{álbum}/`.

**Método:** se solicitó cada `https://www.youtube.com/watch?v={id}` con user-agent de navegador y se leyeron `playabilityStatus.status` y `playableInEmbed`; se contrastaron casos con `yt-dlp`. **No basta con oEmbed**: devuelve 200 para varios full albums que la página de reproducción marca como no disponibles. La disponibilidad de YouTube cambia con el tiempo, la región y los reclamos de derechos; hay que repetir la auditoría antes de editar y probar también el embed.

**Resultado:** 16 reproducibles (con `playableInEmbed: true`) y **16 no reproducibles**. La causa se leyó en el `errorScreen` de YouTube cuando estaba presente.

| Banda | Álbum | Ruta | Video actual | Estado / causa |
| --- | --- | --- | --- | --- |
| guns-n-roses | The Spaghetti Incident | `/albums/guns-n-roses/the-spaghetti-incident/` | `h-_YOUJZ6DY` | UNPLAYABLE · «This video is not available» |
| michael-jackson | Off The Wall | `/albums/michael-jackson/off-the-wall/` | `kG3GUiPFQts` | UNPLAYABLE · «This video is not available» |
| michael-jackson | We Are the World: U.S.A. for Africa | `/albums/michael-jackson/we-are-the-world-u-s-a-for-africa/` | `Hq3j9MtZFbc` | UNPLAYABLE · bloqueado por reclamo de Paramount Pictures (V) |
| michael-jackson | Bad | `/albums/michael-jackson/bad/` | `ncvBut6QMPo` | UNPLAYABLE · «This video is not available» |
| michael-jackson | Dangerous | `/albums/michael-jackson/dangerous/` | `uqC2QiOL098` | LOGIN_REQUIRED · video privado |
| nirvana | Incesticide | `/albums/nirvana/incesticide/` | `rj8rO5WLCFA` | UNPLAYABLE · «This video is not available» |
| nirvana | In Utero | `/albums/nirvana/in-utero/` | `nkp_MwSSp3k` | ERROR · «This video is unavailable» |
| nirvana | MTV Unplugged in New York | `/albums/nirvana/mtv-unplugged-in-new-york/` | `IAp6bQfTQ20` | UNPLAYABLE · bloqueado por reclamo de Paramount Global (PMN) |
| queen | Sheer Heart Attack | `/albums/queen/sheer-heart-attack/` | `ZJP5pT7b3n0` | UNPLAYABLE · «This video is not available» |
| queen | A Night At The Opera | `/albums/queen/a-night-at-the-opera/` | `N_lb1NmHIls` | UNPLAYABLE · bloqueado por reclamo de SME |
| queen | A Day At The Races | `/albums/queen/a-day-at-the-races/` | `w8yirhcWMU4` | UNPLAYABLE · bloqueado por reclamo de SME |
| queen | News of the World | `/albums/queen/news-of-the-world/` | `iRpRNW44k88` | ERROR · eliminado por el uploader |
| queen | Jazz | `/albums/queen/jazz/` | `Nx5REcVgmpI` | UNPLAYABLE · «This video is not available» |
| queen | The Game | `/albums/queen/the-game/` | `8Z9eHciHgDE` | UNPLAYABLE · bloqueado por reclamo de SME |
| queen | The Works | `/albums/queen/the-works/` | `97qmR8KYpKc` | UNPLAYABLE · bloqueado por reclamo de SME |
| the-rolling-stones | Beggars Banquet | `/albums/the-rolling-stones/beggars-banquet/` | `U4lZaJ3RJsM` | ERROR · retirado por solicitud de copyright de Universal Music Group |

Notas del snapshot:

- *Hot Space* (`aZi2t2W-cug`), que estaba entre los 5 caídos de la SPEC 14, hoy responde reproducible y embebible; su título en YouTube es genérico («qw»), así que conviene confirmar que sigue siendo el álbum correcto durante la re-auditoría.
- Los otros 16 álbumes responden `OK` y tienen `playableInEmbed: true`; no se tocan salvo que la re-auditoría detecte un cambio.
- Los mensajes de reclamo, eliminado y privado son del propio video; «This video is not available» puede variar por región. La prueba se hizo desde la red local y debe repetirse en la implementación.
- El listado es una foto del 2026-12-24 y no sustituye la re-auditoría previa a la edición.

## Modelo de datos

Cambio de esquema en `src/db/schema.ts` y migración nueva generada con Drizzle:

```bash
npx drizzle-kit generate --name=album_views
```

Debe commitear el SQL `drizzle/0007_album_views.sql`, `drizzle/meta/0007_snapshot.json` y la entrada correspondiente en `drizzle/meta/_journal.json`. No basta con crear el `.sql` a mano: `drizzle-kit migrate` lee el journal y el snapshot. Contenido esperado:

```sql
ALTER TABLE albums
  ADD COLUMN views integer NOT NULL DEFAULT 0;

CREATE INDEX albums_views_idx ON albums (views DESC, id DESC);
```

Convenciones y tipos:

- `albums.views` sigue la misma semántica que `stories.views` en la SPEC 12: entero acumulado, incremento atómico por carga de la página pública, sin deduplicación.
- `AlbumDetail` en `src/db/queries.ts` añade `views: number` y `getAlbumBySlugs` lo selecciona. Hay que actualizar el fixture `album()` de `src/lib/seo-metadata.test.ts` con `views: 0`.
- Nuevo tipo `PopularAlbum`: `{ id: number; slug: string; name: string; band: { slug: string; name: string }; coverUrl: string | null }`. No incluye `views`: la sección de portada no debe poder renderizar el total por accidente.
- `incrementAlbumViews(albumId: number): Promise<number | null>` hace un único `UPDATE albums SET views = views + 1 WHERE id = $1 RETURNING views`. Devuelve `null` si el id no existe.
- El incremento **no toca `albums.updated_at`**. `coverUrl()` versiona `/media/albums/{id}/cover/?v={updatedAt}`; si el contador cambiara `updatedAt`, cada visita cambiaría la URL de la portada y rompería su caché inmutable.
- `getPopularAlbums(limit: number, offset = 0)` filtra `views > 0` y ordena por `views DESC, id DESC`, con `limit` 10 en la sección. Si no hay álbumes con `views > 0`, devuelve `[]`. El desempate por `id` es obligatorio para que el orden sea determinista con empates de visitas.
- No se modifica `stories` ni ninguna otra tabla.
- Cada incremento es un update no-HOT porque `views` está indexado. A 32 filas y el volumen actual el coste es despreciable; se acepta igual que en la SPEC 12 y no se añade `fillfactor`.
- La migración se aplica a la base de Railway antes de desplegar el código que selecciona `albums.views`; si el código llega a `main` antes de la migración, todas las consultas de álbum fallan. Railway autodespliega `main`: aplicar la migración antes del push a `main`.

## Plan de implementación

1. **Migración y esquema.** Añadir `views` y el índice a `albums` en `src/db/schema.ts`; generar la migración con `npx drizzle-kit generate --name=album_views` y revisar que queden el SQL, el snapshot y el journal. Aplicarla en la base local/Railway con `npx drizzle-kit migrate` antes de desplegar el código. Verificación: `\d albums` muestra la columna con default 0 y el índice; los 32 álbumes existentes quedan en 0; `npm run build` sigue sin errores.
2. **Consultas.** Añadir `views` a `getAlbumBySlugs` y al tipo `AlbumDetail`; actualizar `album()` en `src/lib/seo-metadata.test.ts`; crear `incrementAlbumViews` y `getPopularAlbums` en `src/db/queries.ts`. Verificación: dos llamadas consecutivas a `incrementAlbumViews` con un id real devuelven totales consecutivos y con un id inexistente devuelven `null`; `getPopularAlbums(10)` devuelve como máximo 10 filas con `views > 0`, `band.slug`, `slug`, `name` y `coverUrl`, nunca `views`, y respeta `views DESC, id DESC`; con todos los `views` en 0 devuelve `[]`; `npm test` y `npx tsc --noEmit` pasan con el fixture actualizado.
3. **Endpoint `POST /api/album-views/`.** Crear `src/app/api/album-views/route.ts` con el mismo patrón y validación que `src/app/api/views/route.ts`, cambiando `storyId` por `albumId` y el mensaje a `Invalid albumId` / `Album not found`. Solo `POST`; cuerpo JSON no nulo con `albumId` entero > 0; 400 en cuerpo vacío, malformado, `null`, `{}`, tipo incorrecto, 0 o negativo; 404 si no existe; 500 JSON si falla la base; éxito `200 { views }` con `Cache-Control: no-store`; sin auth, rate limit, filtro de bots, validación de `Content-Type` ni CORS. Verificación: probar todos los códigos con `curl` y confirmar que `POST /api/album-views/` con barra responde 200 sin 308 y que `GET` responde 405.
4. **Componente `AlbumViews` e integración en la página de álbum.** Crear `src/shared/ui/AlbumViews.tsx` (`"use client"`, props `{ albumId: number; initialViews: number }`) replicando el comportamiento de `StoryViews`: estado inicial con `initialViews`, `useRef` con el último `albumId` incrementado asignado de forma síncrona antes del `fetch`, `POST /api/album-views/` con `{ albumId }`, `cache: "no-store"`, `keepalive: true`, actualización solo si `response.ok` y `typeof data.views === "number" && Number.isFinite(...)`, fallo silencioso y entero crudo sin `toLocaleString`. Integrarlo en `src/shared/sections/AlbumDetail.tsx` junto al año del álbum, con `public/brand/eye.svg` (`h-3.5 w-3.5`, `alt="views"`), conservando el estilo visual de la ficha. `src/app/albums/[band]/[album]/page.tsx` ya tiene `revalidate = 60`; no se cambia. Verificación: una carga en `/albums/nirvana/bleach/` suma exactamente 1, el número cambia en la misma carga, no hay errores de hidratación, el `?v=` de la portada no cambia y `/bands/nirvana/` y `/` no incrementan el álbum.
5. **Documentación del contador.** Actualizar `docs/medicion/00-inventario-de-datos.md` (la fila `albums` pasa a tener 32 filas y `views` en vivo; describir el nuevo contador, sus límites y el coste no-HOT), `docs/estrategia/01-seo.md` (añadir `/albums/[band]/[album]/` a las rutas con ISR de 60 s que muestran vistas) y `docs/medicion/01-taxonomia-eventos.md` (anotar que `/api/album-views/` solo incrementa y no emite evento de GA4). Verificación: los tres documentos describen el comportamiento real y no queda la afirmación de que `albums` «no se mide».
6. **Sección `Albums More Popular`.** Crear `src/shared/sections/PopularAlbums.tsx` como componente servidor que llama a `getPopularAlbums(10)`; si devuelve `[]`, el componente devuelve `null`. Renderizar el mismo encabezado que `PopularBands` (icono `public/brand/section-mark.svg` de 30 px y `h2` «Albums More Popular») y una tira de hasta 10 portadas cuadradas; usar `AlbumCover` con `fit="cover"` y `sizes="120px"` dentro de un contenedor `relative aspect-square`, sin nombre visible ni total de visitas. Cada ítem es un `<Link>` a `/albums/{band.slug}/{album.slug}/` con `aria-label` que incluya álbum y banda, `hover:opacity-80` y foco visible. Layout responsive: por debajo de `xl` (1280 px) tira horizontal con ítems `shrink-0 w-[120px]` y scroll interno; desde `xl` los 10 ítems se adaptan con `flex-1 max-w-[120px]` y `justify-center`, de modo que caben sin scroll interno a 1280 y 1440 px. No hay scroll horizontal de página en ningún ancho. Insertar `<PopularAlbums />` en `src/app/page.tsx` justo después de `<PopularBands />` y antes del `AdSlot` del home. Verificación: el orden coincide con `views DESC, id DESC` filtrando `views > 0`, los 10 enlaces llevan a las páginas correctas, no aparece ningún número de visitas, las imágenes no descargan el WebP original de 1000 px y no hay scroll horizontal de página a 390, 768, 1024, 1280 ni 1440 px.
7. **Auditoría y actualización de YouTube.** Repetir la auditoría de las 32 URLs con el método del snapshot, verificando `playabilityStatus.status === "OK"` y `playableInEmbed === true`, y probar la fachada/embed. Para cada caído, buscar un reemplazo que cumpla los criterios de la sección siguiente y preparar una tabla con álbum, ID actual, causa, ID propuesto, canal, título y duración. Presentarla al usuario y **no escribir en la base hasta recibir aprobación explícita**. Aplicar los aprobados desde `/admin/albums/` por banda, cargando datos frescos y cambiando solo el campo URL; el endpoint normaliza a `https://www.youtube.com/watch?v={id}`, actualiza `updated_at` de **todas las filas de la banda** (efecto aceptado: cambia también el `?v=` de sus portadas y el `lastModified` del sitemap; los bytes de portada, nombre, año, contexto y fuentes quedan intactos) y revalida banda, álbum y sitemap. Las bandas afectadas son 5 (Guns N' Roses, Michael Jackson, Nirvana, Queen y The Rolling Stones): 25 álbumes actualizan `updated_at`, de los cuales 16 cambian de URL. Verificación: cada URL guardada pasa `parseYouTubeId`, la página muestra el nuevo video, los bytes de la portada/contexto/fuentes/nombre/año siguen intactos, y la fachada del video abre el embed sin «Video unavailable».
8. **Documentación de la auditoría de videos.** Crear `docs/operacion/12-auditoria-videos-albumes.md` con fecha, método, resultado 32/32, tabla de los 16 reemplazos aprobados (ID anterior, ID nuevo, canal, motivo) y el procedimiento para futuras revisiones; enlazarlo en `docs/README.md` y añadir una sección a `docs/operacion/02-formulario-albumes.md` que explique cómo revisar y sustituir URLs caídas desde el formulario y remita al documento 12. Verificación: ambos documentos existen, están enlazados y coinciden con la base.
9. **Cierre documental.** Añadir el bloque de estado de la SPEC 36 a `CLAUDE.md` al terminar y actualizar `specs/TODO.md` con el estado y la rama. Trabajar en una rama nueva desde `main`; no hacer merge ni push sin autorización explícita (Railway autodespliega `main`).

### Criterios para elegir reemplazos de YouTube

- Un solo video, no una playlist; la URL debe ser compatible con `parseYouTubeId` y guardarse normalizada como `https://www.youtube.com/watch?v={id}`.
- Preferir canal oficial del artista, sello discográfico o canal Topic con el full album; que el título, la descripción y la duración correspondan al álbum completo y no a un sencillo, cover, reacción o video ajeno.
- La página de reproducción debe devolver `playabilityStatus.status === "OK"` y `playableInEmbed === true` (sin login, video privado, eliminado, bloqueo por reclamo ni embed deshabilitado), y la fachada `youtube-nocookie.com/embed/{id}` debe reproducir.
- Verificar la miniatura y que el título coincida con el álbum; si hay varias opciones válidas, proponer la del canal más oficial o estable y dejar la alternativa anotada en la tabla de aprobación.
- Si un reemplazo no existe con calidad oficial, proponer el mejor video disponible que cumpla los puntos anteriores y explicar la elección; la aprobación del usuario decide.

## Criterios de aceptación

- [ ] La migración se generó con Drizzle (`drizzle/0007_album_views.sql`, snapshot y journal) y se aplica sin errores antes de desplegar el código; `albums.views` existe con `NOT NULL DEFAULT 0` y el índice `albums_views_idx`; los 32 álbumes existentes parten de 0.
- [ ] `getAlbumBySlugs` devuelve `views` y `/albums/nirvana/bleach/` muestra el número junto al icono de ojo, con el mismo lenguaje visual que la ficha de canción.
- [ ] Cargar `/albums/nirvana/bleach/` incrementa `albums.views` en 1; tres recargas espaciadas lo incrementan en 3 (en ráfaga se acepta `>= 3`); el número mostrado incluye la visita actual y se actualiza sin un segundo F5.
- [ ] En desarrollo, un solo montaje suma exactamente 1 (sin doble efecto de React; el `useRef` se asigna antes del `fetch`).
- [ ] Navegar en cliente de un álbum a otro incrementa cada uno una vez; volver al primero (A→B→A) lo incrementa de nuevo; back/forward cuenta; el prefetch de `<Link>` no incrementa; bfcache no incrementa.
- [ ] Cargar `/`, `/bands/[band]/`, el `AlbumShelf` o la sección de portada **no** incrementa `albums.views`; las tarjetas de historias de la página de álbum no incrementan `stories.views`.
- [ ] `POST /api/album-views/` con `{"albumId": <id real>}` responde `200 {"views": <total>}` con `Cache-Control: no-store`, sin 308; `{}`, `null`, cuerpo vacío, JSON malformado, `{"albumId":"abc"}`, `{"albumId":0}` y negativo responden 400; un id inexistente responde 404; `GET` responde 405.
- [ ] Tras las visitas, `albums.updated_at` no cambia y la URL versionada `/media/albums/{id}/cover/?v=...` del álbum sigue siendo la misma.
- [ ] La consola no muestra errores ni avisos de hidratación en `/albums/.../`; no hay salto de layout al corregirse el número; se usa entero crudo sin `toLocaleString`.
- [ ] La portada `/` muestra «Albums More Popular» inmediatamente debajo de «Bands More Popular» y antes del bloque de anuncio del home.
- [ ] Con todos los `views` en 0, la sección no se renderiza; cuando al menos un álbum tiene `views > 0`, muestra hasta 10 álbumes **solo con `views > 0`**, ordenados por `views DESC, id DESC`; nunca rellena con álbumes de 0 visitas.
- [ ] Las tarjetas de la sección son solo portadas clicables, sin totales de visitas ni nombres visibles; cada enlace navega a `/albums/{banda}/{álbum}/` en la misma pestaña y tiene `aria-label` con álbum y banda; el foco de teclado es visible.
- [ ] Las portadas usan `AlbumCover`/`next/image` con `sizes="120px"` (no descargan el WebP de 1000 px en el home), no son LCP ni provocan CLS; las 10 portadas caben sin scroll interno a 1280 y 1440 px, la tira hace scroll interno por debajo de `xl` y no hay scroll horizontal de página a 390, 768, 1024, 1280 ni 1440 px.
- [ ] Al aumentar las visitas de un álbum, su posición en la portada refleja el nuevo orden tras el ISR de 60 s (recarga dura pasados los 60 s).
- [ ] La re-auditoría de las 32 URLs se hizo con el método documentado (watch + `playableInEmbed` + embed); la tabla de reemplazos propuestos fue aprobada explícitamente por el usuario antes de editar la base.
- [ ] Los 16 álbumes caídos (o los que la re-auditoría confirme) quedan con URL normalizada `https://www.youtube.com/watch?v={id}`; la re-auditoría final da **32/32 reproducibles y embebibles**.
- [ ] Las actualizaciones de video se hicieron desde `/admin/albums/` sin alterar nombre, año, contexto, fuentes ni bytes de portada; se acepta que `updated_at` y la URL `?v=` de las portadas cambien en los 25 álbumes de las 5 bandas afectadas; las páginas de álbum y banda se revalidan.
- [ ] `docs/medicion/00-inventario-de-datos.md`, `docs/estrategia/01-seo.md` y `docs/medicion/01-taxonomia-eventos.md` reflejan el contador de álbumes y sus límites.
- [ ] `docs/operacion/12-auditoria-videos-albumes.md` existe, está enlazado desde `docs/README.md` y `docs/operacion/02-formulario-albumes.md` remite a él; registra fecha, método, reemplazos y verificación.
- [ ] `npm run build`, `npx tsc --noEmit`, `npm run lint` (0 errores; warnings preexistentes) y `npm test` terminan sin errores.
- [ ] El trabajo queda en rama nueva y sin merge ni push a `main` sin autorización explícita.

## Medición del resultado

El objetivo de producto es reducir que las visitas se queden en la portada. No se añade un evento nuevo y la lectura será observacional, sin umbral ni test estadístico (la muestra es pequeña). Línea base disponible:

- **GA4 7–17 dic 2026** (`docs/medicion/04`): home 197 PV brutos (36 % de las PV), 43 impresiones; 28 días hasta el 10 dic: home 297 PV (34 %) y MXN 0,4219 (43 % del ingreso).
- **GA4 12–17 dic 2026, corte limpio** (`docs/medicion/06`): `/albums/*` 19 PV en 12 páginas; muestra mínima, no comparable con la ventana anterior.

A 14 y 28 días tras el despliegue se reportará, con fecha y corte:

- Sesiones que aterrizan en `/` y sesiones que, desde `/`, navegan a `/albums/...`.
- Sesiones y páginas vistas de `/albums/...`, de `/read/...` y de `/`.
- Impresiones de AdSense del home y de `/albums/*`: el nuevo bloque empuja el display del home hacia abajo y puede cambiar la exposición; no se toca ningún anuncio en esta spec.
- Para no confundir el contador con tráfico, `albums.views` se documenta como señal de popularidad, nunca como métrica comparable con GA4.

## Cotejo del grilling (2026-12-24)

| Afirmación / hueco del borrador | Dato real / verificación | Veredicto |
| --- | --- | --- |
| «La portada concentra visitas» sin cifra | GA4 7–17 dic: home 197 PV brutos (36 %), 43 impresiones; 28 días hasta 10 dic: 297 PV (34 %). `/albums/*`: 19 PV limpios del 12–17 dic (6 días, muestra mínima). | **Corregido:** línea base añadida con fuente y fecha; sigue siendo observación, no umbral. |
| Los 16 álbumes «OK» solo se verificaron en watch | Los 16 tienen `playableInEmbed: true`; los 16 caídos no. | **Corregido:** el método y los criterios exigen watch + `playableInEmbed` + prueba de embed. |
| Top 10 inicial con `views = 0` y desempate `id DESC` | Los ids 23–32 son 8 álbumes de Queen + Dangerous y Bad de Michael Jackson. Relleno arbitrario y con videos caídos entre los enlaces. | **Corregido:** `getPopularAlbums` filtra `views > 0` y la sección no se renderiza si no hay ninguno; sin seed. |
| «Actualizar solo la URL del álbum afectado» desde `/admin/albums/` | `POST /api/admin/albums/` recorre todas las filas de la banda y escribe `updatedAt: new Date()` en cada una; revalida banda, todas las fichas de álbum y sitemap. | **Corregido:** efecto aceptado y documentado; 25 álbumes de 5 bandas cambian `updated_at` y `?v=`; bytes de portada y contenido intactos. |
| Añadir `views` a `AlbumDetail` sin tocar tests | El fixture `album()` de `src/lib/seo-metadata.test.ts` construye un `AlbumDetail` completo y fallará con TypeScript. | **Corregido:** actualizar el fixture con `views: 0` en el plan y verificar `npm test` + `tsc`. |
| «Crear `drizzle/0007_album_views.sql`» | `drizzle-kit migrate` usa `drizzle/meta/_journal.json` y el snapshot; un SQL suelto no se ejecuta. | **Corregido:** generar con `drizzle-kit generate --name=album_views`, commitear SQL + snapshot + journal y aplicar en Railway antes del deploy. |
| «10 portadas de 120 px caben sin scroll en escritorio» | 10×120 + 9×8 = 1272 px; el contenedor mide 1360 px a 1440 y 1200 px a 1280. A 1280 no caben a 120 px fijos. | **Corregido:** layout adaptativo desde `xl` (1280) con ítems `flex-1 max-w-[120px]`; scroll interno por debajo de `xl`. |
| «La sección se muestra desde el primer deploy aunque todos estén en 0» | Contradice el filtro `views > 0` decidido en el grilling y produce el top 10 sesgado. | **Corregido:** sección oculta hasta que exista al menos un álbum con visitas; aparece con hasta 10 álbumes visitados. |
| «Activar documentación en `02-formulario-albumes.md` si aporta» | Decisión vaga; el formulario es el camino de actualización elegido. | **Corregido:** se añade sección explícita que remite a `docs/operacion/12-auditoria-videos-albumes.md`. |
| Medición a 28 días sin línea base ni efectos secundarios | Existen datos de home y álbumes; mover el display del home puede cambiar impresiones. | **Corregido:** línea base citada, lectura observacional y vigilancia de impresiones home/álbumes sin tocar anuncios. |

### Decisiones cerradas en el grilling (2026-12-24)

1. **Ranking inicial:** `getPopularAlbums` filtra `views > 0`; con todos en 0 la sección no se renderiza; cuando hay visitas muestra hasta 10 con `views DESC, id DESC`. Sin backfill desde historias ni relleno con ceros.
2. **Actualización de videos:** se usa `/admin/albums/` y se acepta el efecto de actualizar `updated_at` y el `?v=` de las portadas de toda la banda; no se crea script ni se modifica el admin.
3. **Verificación de videos:** watch + `playableInEmbed` + embed obligatorios; oEmbed no es prueba suficiente.
4. **Migración:** generada con Drizzle (SQL + snapshot + journal) y aplicada en Railway antes del deploy del código.
5. **Layout de la sección:** 10 portadas adaptativas sin scroll interno desde 1280 px; scroll interno por debajo de 1280 px y nunca scroll horizontal de página.
6. **Medición:** observacional a 14/28 días con línea base citada; sin evento nuevo ni umbral; se vigilan también las impresiones del home.

## Decisiones

- **Sí:** `albums.views` como contador separado con la misma semántica que `stories.views` (SPEC 12). El usuario pidió la misma configuración: cada carga cuenta, sin deduplicación, anónimo y sin cookies.
- **Sí:** endpoint separado `POST /api/album-views/` con `{ albumId }`. Mantiene intacto el contrato estable de `/api/views/` y evita cuerpos ambiguos con `storyId` y `albumId` a la vez; replica exactamente la misma validación y códigos.
- **Sí:** componente `AlbumViews` con el mismo patrón que `StoryViews`, sin refactorizar `StoryViews`. Minimiza el riesgo de regresión en las fichas de canción; una extracción común puede hacerse en otra spec si se repite más.
- **Sí:** incremento desde el cliente y páginas estáticas con ISR de 60 s. `src/app/albums/[band]/[album]/page.tsx` y el home ya tienen `revalidate = 60`; no se vuelve dinámica la página ni se añade una ruta más lenta.
- **Sí:** solo `/albums/[band]/[album]/` incrementa `albums.views`. La portada, las bandas y la estantería solo enlazan; contarlas mezclaría visitas de navegación con visitas a la página del álbum, igual que `/videos/` no incrementa historias.
- **Sí:** top 10 en tira con portadas de 120×120 px como máximo, adaptativa desde 1280 px y con scroll interno por debajo, al estilo de `PopularBands`. Decisión del grilling del 2026-12-24.
- **Sí:** solo portadas, sin nombre visible ni total de visitas. El nombre queda en `aria-label` y `alt` para accesibilidad; el total nunca se renderiza en la portada.
- **Sí:** solo álbumes con `views > 0` y desempate `id DESC`; si no hay ninguno, la sección no se renderiza. Decisión del grilling del 2026-12-24 para evitar un top 10 inicial dominado por Queen (8 de 10) y con videos caídos; no se siembra desde `stories.views` porque se mezclarían dos señales distintas.
- **Sí:** el incremento no toca `updated_at` y se añade índice `(views DESC, id DESC)`. Protege el versionado de la portada y el orden; el coste no-HOT se acepta a esta escala.
- **Sí:** incluir auditoría y actualización de YouTube en esta spec, con propuesta del implementador y aprobación explícita del usuario antes de aplicar. Decisión del grilling del 2026-12-24.
- **Sí:** actualizar los videos desde `/admin/albums/`, no con SQL directo ni script nuevo. El formulario ya valida y normaliza la URL, actualiza `updated_at` de toda la banda y revalida las rutas afectadas; el efecto se acepta y documenta.
- **Sí:** migración generada con Drizzle y aplicada antes del deploy del código; la columna es aditiva con default 0 y no destruye datos.
- **No:** extender `/api/views/` para aceptar `albumId`. Rompería la pureza del contrato actual sin aportar nada a la UI.
- **No:** sembrar `albums.views` con la suma de vistas de las historias del álbum. Se decidió arrancar en 0 para que el contador mida exclusivamente visitas a la página del álbum.
- **No:** mostrar álbumes con 0 visitas como relleno del ranking. La sección espera a tener datos reales.
- **No:** un script de actualización parcial o cambios al admin para este one-off. Se acepta el efecto de banda del formulario actual.
- **No:** soportar playlists de YouTube ni cambiar `parseYouTubeId`. Los reemplazos serán videos individuales compatibles con el modelo actual.
- **No:** nuevos eventos de GA4 en esta spec. La medición se hace con páginas vistas y la fuente de popularidad sigue siendo el contador propio.
- **No:** crear `/albums/` como índice. No existe hoy y no forma parte del pedido.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El home y la portada muestran el orden con hasta 60 s de retraso por ISR por instancia; la navegación cliente puede reutilizar RSC hasta 300 s. | Aceptado y documentado igual que en SPEC 12; el número del álbum se autocorrige en la misma carga. |
| La sección no aparece hasta la primera visita a una página de álbum. | Aceptado en el grilling: evita un ranking arbitrario; las páginas de álbum ya reciben impresiones en GSC (4.373 impresiones / 8 clics en 14–20 dic, `docs/medicion/07`), así que la primera visita no depende de la sección. |
| Leer un álbum lo sube en «Albums More Popular». | Es la semántica pedida (visitas = popularidad); se documenta como señal de popularidad, no como tráfico. |
| Los bots que no ejecutan JS no cuentan y las recargas/back-forward sí; la cifra puede inflarse. | Misma configuración que historias, decisión explícita; documentado en el inventario. |
| El incremento sobre una columna indexada es un update no-HOT. | Aceptado a 32 filas y volumen actual; documentado; no se toca el esquema de escritura. |
| Diez imágenes nuevas en el home pueden afectar peso, LCP o CLS. | `AlbumCover`/`next/image` con `sizes="120px"`, contenedor cuadrado fijo, sin `priority`, y verificación Lighthouse/CLS; el LCP del home sigue en el banner. |
| El nuevo bloque empuja el display del home hacia abajo y puede reducir impresiones de AdSense o tráfico interno a `Recent Articles`. | Se mide home y `/albums/*` a 14/28 días; no se cambian anuncios en esta spec; si empeora, se evalúa en spec posterior. |
| Los videos de YouTube pueden volver a caerse, bloquearse por región o cambiar de título. | La auditoría es un snapshot con método documentado; se re-audita antes de implementar y se deja runbook en `docs/operacion/12-auditoria-videos-albumes.md`. |
| Guardar una banda en el admin cambia `updated_at` y el `?v=` de todas sus portadas; 25 álbumes de 5 bandas lo sufren. | Efecto aceptado en el grilling; los bytes de portada y el contenido no cambian; las URLs antiguas con otro `?v=` siguen sirviendo la misma imagen porque la ruta ignora el valor de `v`; el sitemap actualiza `lastModified` de esas filas. |
| La migración se despliega después del código y rompe las consultas de álbum. | Aplicar `npx drizzle-kit migrate` en Railway antes del push a `main`; la columna es aditiva y compatible hacia atrás con el código anterior. |
| El contador usa `useEffect` y puede dispararse dos veces en desarrollo. | `useRef` síncrono con el último `albumId` antes del `fetch`, igual patrón probado de `StoryViews`; verificación específica de un solo incremento por montaje. |

## Qué **no** está en esta spec

- Deduplicación, filtro de bots, rate limiting, autenticación o CORS en los contadores.
- Contadores en vivo en las tarjetas de la portada o de las bandas; la sección solo muestra portadas.
- Backfill de `albums.views` desde `stories.views`.
- Rellenar la sección con álbumes de 0 visitas.
- Editar o mostrar `views` en `/admin/albums/`.
- Script de actualización parcial o cambios de fondo al formulario de administración.
- Página índice `/albums/` o enlace «See all albums».
- Soporte de playlists de YouTube, auditoría automática periódica o cambios en `parseYouTubeId`.
- Nuevos eventos de GA4 o cambios en la medición existente.
- Cambios al contador de historias o a `/api/views/`.

Cada uno de esos puntos, si se implementa, va en su propia spec.
