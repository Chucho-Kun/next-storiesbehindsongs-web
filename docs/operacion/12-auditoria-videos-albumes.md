# Auditoría y actualización de videos de YouTube de álbumes

> **Estado:** Vigente
> **Última actualización:** 2026-12-24
> **Responsable:** Desarrollo web

## Contexto

Las 32 páginas `/albums/{banda}/{album}/` reproducen el álbum completo con
`albums.url`. La auditoría del 2026-12-24 encontró **16 de 32 videos caídos,
privados o bloqueados por derechos** (el snapshot inicial de la SPEC 36
coincidía: 16 reproducibles y 16 no reproducibles). Las 16 páginas afectadas se
reemplazaron por **playlists oficiales de álbum de YouTube Music**
(`OLAK5uy_…`) elegidas y aprobadas por el usuario. Las otras 16 conservan su
video individual para no salir del alcance aprobado.

## Método de auditoría

La disponibilidad de YouTube cambia con el tiempo, la región y los reclamos de
derechos. **No basta con oEmbed**: devuelve 200 para varios full albums que la
página de reproducción marca como no disponibles.

Para videos individuales:

1. Solicitar `https://www.youtube.com/watch?v={id}` con user-agent de
   navegador y leer `playabilityStatus.status` (`OK`), `playableInEmbed: true` y
   el `errorScreen` en los fallos.
2. Probar el embed real con un iframe
   `https://www.youtube-nocookie.com/embed/{id}?enablejsapi=1` y comprobar que
   el reproductor emite `onReady` sin `onError` (el video caído actual devolvía
   `onError:150`).

Para playlists:

1. Verificar que la URL es una playlist oficial (`youtube.com/playlist?list=` o
   `music.youtube.com/playlist?list=`), normalmente `OLAK5uy_…`.
2. Consultar el oEmbed para confirmar título y miniatura.
3. Probar el embed real con
   `https://www.youtube-nocookie.com/embed/videoseries?list={playlistId}` y
   comprobar `onReady` sin `onError`.
4. Revisar el número de pistas y el título; si existe edición estándar,
   preferirla frente a deluxe/super deluxe.

## Reemplazos aplicados (2026-12-24)

Las 16 URLs se aplicaron desde `/admin/albums/` por banda, cambiando solo el
campo URL. La tabla siguiente registra el ID anterior, la playlist oficial
aprobada y el motivo/causa detectada.

| Banda | Álbum | Ruta | ID anterior | Playlist oficial nueva | Pistas | Causa anterior / nota |
| --- | --- | --- | --- | --- | --- | --- |
| Guns N' Roses | The Spaghetti Incident | `/albums/guns-n-roses/the-spaghetti-incident/` | `h-_YOUJZ6DY` | `OLAK5uy_kRnD72BBpcEmACe9F77nZMXmaZykiTa7s` | 12 | UNPLAYABLE · «This video is not available» |
| Michael Jackson | Off The Wall | `/albums/michael-jackson/off-the-wall/` | `kG3GUiPFQts` | `OLAK5uy_kcoRvXuX8AWWr5W2HyOPnwp4i11UfdryY` | 10 | UNPLAYABLE · «This video is not available» |
| Michael Jackson | We Are the World: U.S.A. for Africa | `/albums/michael-jackson/we-are-the-world-u-s-a-for-africa/` | `Hq3j9MtZFbc` | `OLAK5uy_k5vlPXVL5q1Hecoga1_JJVZ41W3BzNDY4` | 1 | UNPLAYABLE · bloqueado por reclamo de Paramount. Playlist oficial de 1 pista aprobada por el usuario |
| Michael Jackson | Bad | `/albums/michael-jackson/bad/` | `ncvBut6QMPo` | `OLAK5uy_m9ELAPGUnHtlIMV6T_bDb6YsiSKu5cI7M` | 11 | UNPLAYABLE · «This video is not available» |
| Michael Jackson | Dangerous | `/albums/michael-jackson/dangerous/` | `uqC2QiOL098` | `OLAK5uy_nsZm9AscLdmJf4wE2Af8D3JvFzfPCKdEs` | 14 | LOGIN_REQUIRED · video privado |
| Nirvana | Incesticide | `/albums/nirvana/incesticide/` | `rj8rO5WLCFA` | `OLAK5uy_ntPPj4_x9NnIkT2ySBbOojRMuI4giHcZw` | 15 | UNPLAYABLE · «This video is not available» |
| Nirvana | In Utero | `/albums/nirvana/in-utero/` | `nkp_MwSSp3k` | `OLAK5uy_nswo1jp2sgcPk7n2cCRlEiEMfA6xLEqHE` | 12 | ERROR · «This video is unavailable» (20th Anniversary Remaster) |
| Nirvana | MTV Unplugged in New York | `/albums/nirvana/mtv-unplugged-in-new-york/` | `IAp6bQfTQ20` | `OLAK5uy_ky-ihvTuvMxTWOsW_ICT6ZQQgqU62NrTA` | 14 | UNPLAYABLE · bloqueado por reclamo de Paramount Global |
| Queen | Sheer Heart Attack | `/albums/queen/sheer-heart-attack/` | `ZJP5pT7b3n0` | `OLAK5uy_lSoXQZ7J7hAxiHFcj42u3cYs2eTD1fXCs` | 13 | UNPLAYABLE · «This video is not available» |
| Queen | A Night At The Opera | `/albums/queen/a-night-at-the-opera/` | `N_lb1NmHIls` | `OLAK5uy_mQGa-V4qspfisNHu1kXthY1w93yJNT0rw` | 12 | UNPLAYABLE · bloqueado por reclamo de SME |
| Queen | A Day At The Races | `/albums/queen/a-day-at-the-races/` | `w8yirhcWMU4` | `OLAK5uy_mgHASFQiRsEQ7h6nYuUmCcKJVyf6yiR4M` | 10 | UNPLAYABLE · bloqueado por reclamo de SME |
| Queen | News of the World | `/albums/queen/news-of-the-world/` | `iRpRNW44k88` | `OLAK5uy_np9GpkNyTba7d4krH5tDtKpBGtkE8XgBk` | 11 | ERROR · eliminado por el uploader |
| Queen | Jazz | `/albums/queen/jazz/` | `Nx5REcVgmpI` | `OLAK5uy_mCDOdcHY6mzvx9UpBrntSeI1-Rz6ms_4M` | 13 | UNPLAYABLE · «This video is not available» |
| Queen | The Game | `/albums/queen/the-game/` | `8Z9eHciHgDE` | `OLAK5uy_n2kCu60rakm74hHNASKeTOJ7FrA3m5aJI` | 10 | UNPLAYABLE · bloqueado por reclamo de SME |
| Queen | The Works | `/albums/queen/the-works/` | `97qmR8KYpKc` | `OLAK5uy_lxnp1PBAQXGhfc16CC_caReFH9eST9BDs` | 9 | UNPLAYABLE · bloqueado por reclamo de SME |
| The Rolling Stones | Beggars Banquet | `/albums/the-rolling-stones/beggars-banquet/` | `U4lZaJ3RJsM` | `OLAK5uy_mDzzNv1S3QAdePtznu_t9im6abyj5_QEM` | 10 | ERROR · retirado por copyright de Universal Music Group |

Las 16 playlists se guardaron normalizadas como
`https://www.youtube.com/playlist?list={id}` y con `youtube_thumbnail_id`
resuelto por oEmbed para la fachada.

## Actualización 2026-12-24: Use Your Illusion I y II (SPEC 37)

Tras implementar la SPEC 37, se sustituyeron dos videos individuales por playlists
officiales de YouTube Music para habilitar el Tracklist:

| Banda | Álbum | Ruta | Video anterior | Playlist oficial nueva | Pistas |
| --- | --- | --- | --- | --- | ---: |
| Guns N' Roses | Use Your Illusion I | `/albums/guns-n-roses/use-your-illusion-i/` | `7WFVhKWoPWU` | `OLAK5uy_llbiwWjwlRC6554PAK85FIRT10WsgIWlY` | 16 |
| Guns N' Roses | Use Your Illusion II | `/albums/guns-n-roses/use-your-illusion-ii/` | `si8CkCQmYgQ` | `OLAK5uy_lwKwguxJSAvoH4l1fruQIIJjp4Eeod37U` | 14 |

Ambas playlists se verificaron con oEmbed, embed `youtube-nocookie.com` (200) y
primeras/últimas pistas con `playabilityStatus=OK` y `playableInEmbed=true`. Se
aplicaron desde la API de admin (solo esas dos filas; `updated_at` y portadas
versionadas cambiaron únicamente en esos dos álbumes) y se regeneró el snapshot
con `npm run albums:sync-playlists` (18 playlists, 207 pistas en ese momento).
Tras esa actualización quedaron 18 álbumes con playlist y 14 con video
individual; la sección siguiente migró 13 de esos 14.

## Migración masiva a playlists (2026-12-24)

Tras el grilling de la SPEC 37 se migraron los videos individuales restantes a
playlists oficiales de YouTube Music para habilitar el Tracklist. Se aplicaron
**13 álbumes** desde la API de admin (solo esas filas; contexto, fuentes, nombre,
año y portadas de los demás álbumes quedaron intactos) y se regeneró el snapshot
con `npm run albums:sync-playlists`: **31 playlists, 349 pistas**. Los 32 álbumes
quedan con 31 playlists y 1 video individual.

| Banda | Álbum | Ruta | Playlist oficial | Pistas |
| --- | --- | --- | --- | ---: |
| Guns N' Roses | Appetite for Destruction | `/albums/guns-n-roses/appetite-for-destruction/` | `OLAK5uy_ltQiuNnoBifeiEYSjm5Ac1Z-x3ydiYrq4` | 12 |
| Guns N' Roses | GNR Lies | `/albums/guns-n-roses/gnr-lies/` | `OLAK5uy_niWwBZzVmo7rEL2WwKOIArwgbBmLBjB64` | 8 |
| Led Zeppelin | Led Zeppelin II | `/albums/led-zeppelin/led-zeppelin-ii/` | `OLAK5uy_mCa_VnoTj2pPi-qZv2dubgIN8knJNtalo` | 9 |
| Led Zeppelin | Led Zeppelin III | `/albums/led-zeppelin/led-zeppelin-iii/` | `OLAK5uy_lGQF0wFfqfFkG_sTpOeJR9cSwJIo_JOx8` | 10 |
| Led Zeppelin | Led Zeppelin IV | `/albums/led-zeppelin/led-zeppelin-iv/` | `OLAK5uy_lzZvS4QYhfLUAS-jJV_rtQwalwEh9CYPQ` | 8 |
| Led Zeppelin | Physical Graffiti | `/albums/led-zeppelin/physical-graffiti/` | `OLAK5uy_nXBkfUrDF3y0NS6xdCm_fpGQgPaThkQKE` | 15 |
| Michael Jackson | Thriller | `/albums/michael-jackson/thriller/` | `OLAK5uy_l1U925dsiDi2DqlG-KCbODG6BaibpxbQE` | 9 |
| Nirvana | Nevermind | `/albums/nirvana/nevermind/` | `OLAK5uy_lYnxawfGdkGePjdFhIYaS6LjP-Md6UYf0` | 13 |
| Pearl Jam | Ten | `/albums/pearl-jam/ten/` | `OLAK5uy_nCmmq03HsHVw9jrLUPm1SfKXIwuCQ1hXk` | 11 |
| Pearl Jam | Vs. | `/albums/pearl-jam/vs/` | `OLAK5uy_lAfntKnDoESPIyOlo06thePfhfE8YrBf4` | 15 (12 estándar + 3 bonus) |
| Queen | Hot Space | `/albums/queen/hot-space/` | `OLAK5uy_naJEVtIBEeJEafNO4K9d2keI2LS3_hruA` | 11 |
| The Beatles | Let It Be | `/albums/the-beatles/let-it-be/` | `OLAK5uy_kk6rwCXYYWgzj2mqgMFUJ1vj6YCUlLb3c` | 12 |
| The Rolling Stones | Let It Bleed | `/albums/the-rolling-stones/let-it-bleed/` | `OLAK5uy_majeP4GW8tafu1VFAPhs9ABgwjPh7qKGI` | 9 |

**No migrado:** `nirvana/bleach` sigue como video individual. No se encontró
playlist oficial de la edición estándar de *Bleach*; solo aparece la **Deluxe
Edition** de 25 pistas (13 de estudio + 12 en vivo en Pine Street Theatre), que
no representa el tracklist estándar. Se deja como está hasta que exista una
playlist oficial estándar o se decida aceptar la Deluxe.

Verificación: oEmbed y embed 200; primeras y últimas pistas de las 13 playlists
con `playabilityStatus=OK` y `playableInEmbed=true`; HTML generado revisado para
los 32 álbumes (31 con 2 `<ins>`, Tracklist y filas coincidentes con el
snapshot; Bleach con 1 `<ins>` y sin Tracklist).

## Verificación final (2026-12-24)

- **32/32** álbumes reproducibles y embebibles: 16 playlists verificadas con
  `onReady` sin `onError` y 16 videos individuales con
  `playabilityStatus.status === "OK"`, `playableInEmbed: true` y embed
  `onReady`.
- **5 bandas afectadas** (Guns N' Roses, Michael Jackson, Nirvana, Queen y The
  Rolling Stones): 25 álbumes de esas bandas actualizaron `updated_at` y la URL
  versionada `?v=` de sus portadas, efecto aceptado del formulario.
- **Solo cambiaron 16 URLs.** Nombre, año, contexto, fuentes, `cover_mime`,
  `cover_path` y los bytes de portada (`md5(cover_data)`) quedaron idénticos en
  los 32 álbumes; los otros 16 videos conservan su URL.
- Las páginas de álbum y banda y el sitemap se revalidan al guardar desde
  `/admin/albums/`.

## Cómo revisar y sustituir URLs en el futuro

1. Revisar las 32 filas de `albums.url` con el método de esta página. Un
   reemplazo preferido es una playlist oficial de álbum (`OLAK5uy_…`) o un video
   del canal oficial del artista/sello; si no existe, proponer el mejor
   disponible y pedir aprobación explícita antes de editar la base.
2. Abrir `/admin/albums/`, cargar la banda afectada y cambiar **solo** el campo
   URL del álbum. Acepta video o playlist y normaliza la URL.
3. Guardar. El formulario actualiza `updated_at` y el `?v=` de las portadas de
   **todos** los álbumes de la banda (efecto aceptado; los bytes no cambian) y
   revalida banda, álbum y sitemap.
4. Comprobar la ficha del álbum (fachada, miniatura, iframe al hacer clic) y la
   disponibilidad con watch/oEmbed + embed real.
5. Anotar aquí la fecha, el método, la tabla de reemplazos aprobados y el
   resultado final (32/32).

El procedimiento de edición del formulario está en
[02-formulario-albumes.md](02-formulario-albumes.md).

## Tracklist y snapshot de playlists (SPEC 37)

Las páginas de álbum con playlist muestran debajo de «About the album» (y del
anuncio existente) la sección **Tracklist**, alimentada por el snapshot
versionado `content/album-playlists.json`. El snapshot guarda por `playlistId`
el título de la playlist y todas sus entradas en orden (`videoId`, `position`,
`title` crudo de YouTube y `durationSeconds`).

Para regenerarlo tras cambiar una URL de playlist o si YouTube modifica una
lista:

1. Verifica que la URL del álbum en la base es una playlist
   (`https://www.youtube.com/playlist?list=…`) y que el OAuth del canal inglés
   exista en `~/.config/gcloud/youtube/channels.json` (o en
   `YOUTUBE_CHANNELS_CONFIG`).
2. Ejecuta `npm run albums:sync-playlists`. El script lee las URLs de la base,
   consulta `playlistItems.list` y `videos.list` (duración) y reescribe el JSON
   de forma atómica; si una playlist falla o devuelve datos inválidos, aborta sin
   sobreescribir el snapshot anterior.
3. Revisa el resumen (`31 playlists, 349 items` al 2026-12-24) y confirma que el
   archivo cambió solo en las playlists esperadas. El contenido se sirve en
   build/ISR; no hay fetch a YouTube en runtime.
4. Si se añade una playlist nueva y todavía no está en el snapshot, la página
   sigue funcionando sin `Tracklist`, sin el segundo anuncio y sin `track` en el
   JSON-LD hasta que se ejecute el script.

No se sincroniza automáticamente desde `/admin/albums/`.
