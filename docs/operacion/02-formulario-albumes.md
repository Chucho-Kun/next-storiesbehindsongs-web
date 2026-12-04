# Formulario de álbumes y portadas locales

> **Estado:** Vigente
> **Última actualización:** 2026-12-04
> **Responsable:** Desarrollo web

## Contexto

Las páginas públicas `/albums/{banda}/{album}/` se alimentan de la tabla
`albums`. Las portadas ya no se hotlinkean desde `i.ytimg.com`: se procesan con
`sharp` y se guardan como WebP en `cover_data` (`bytea`), y se sirven desde
`/media/albums/{id}/cover/?v={updated_at}` en el mismo dominio.

El formulario vive en `/admin/albums/` y está protegido con Basic Auth. No hay
login ni logout: el navegador conserva las credenciales hasta cerrarse.

## Despliegue

Antes de desplegar el código en un entorno nuevo o restaurado:

1. Aplica las migraciones pendientes: `set -a; source .env; set +a; npx drizzle-kit migrate`.
   Sin `drizzle/0003_album_pages.sql`, todas las consultas de álbumes fallan por
   columnas inexistentes.
2. Define `ALBUM_ADMIN_USER` y `ALBUM_ADMIN_PASSWORD` en ese entorno. Sin ellas,
   `/admin/albums/` responde `503` (fail closed).
3. Si el entorno tiene álbumes legacy, ejecuta `npx tsx scripts/migrate-albums.ts`.

## Cómo entrar

1. Define `ALBUM_ADMIN_USER` y `ALBUM_ADMIN_PASSWORD` en `.env` local o en las
   variables de Railway. Sin ambas, la ruta responde `503`.
2. Abre `https://storiesbehindsongs.com/admin/albums/`. El navegador pide
   usuario y contraseña.
3. Elige una banda y pulsa **Load**. La URL queda como
   `/admin/albums/?band={slug}`.

El formulario y su API son `noindex, nofollow, noarchive`, responden con
`Cache-Control: no-store` y `/admin/` está en `Disallow` de `robots.txt`. No
aparecen enlazados desde el sitio.

## Cómo editar álbumes

- **Nombre y año** son obligatorios. El año debe tener 4 dígitos entre 1900 y el
  año actual + 1.
- **URL de YouTube**: obligatoria al crear. Acepta `youtube.com/watch?v=`,
  `m.youtube.com`, `music.youtube.com`, `youtu.be/{id}`, `shorts`, `embed` y
  `live`; se guarda normalizada como `https://www.youtube.com/watch?v={id}`.
  Una fila existente puede conservar una URL legacy inválida si no la tocas; si
  la modificas, debe ser válida.
- **Portada**: obligatoria al crear, opcional al editar. JPEG, PNG, WebP o AVIF
  de hasta 2 MiB. Se convierte a WebP de máximo 1200 px y se guarda en la base.
  El archivo original no se guarda.
- **Contexto**: texto plano de hasta 20 000 caracteres. Separa párrafos con una
  línea en blanco. La página los renderiza como `<p>`, sin HTML ni Markdown.
  El formulario avisa si hay menos de 150 palabras o si está vacío; no bloquea
  el guardado.
- **Sources**: una fuente por línea con el formato `Label | https://…`. Máximo
  6, solo `https`, etiqueta de hasta 120 caracteres y URL de hasta 500. El
  servidor las valida con `parseAlbumSources`; si se deja vacío se guarda
  `null`. La página pública muestra **Sources** solo cuando hay entradas.
- **Add album** añade filas nuevas (máximo 10 filas por envío). **Remove** solo
  aparece en filas nuevas: borrar un álbum queda fuera de alcance.
- **Save albums** envía todo en un único `FormData` a
  `POST /api/admin/albums/` con `X-Admin-Request: 1`. El servidor valida todo y
  escribe en una transacción: si una fila falla, no se guarda ninguna.

Límites por envío: 10 filas, 8 portadas nuevas o reemplazadas y 2 MiB por
archivo (el cuerpo completo no puede superar 20 MB). Queen tiene 8 álbumes, así
que todas sus portadas caben en un envío.

El slug de la URL pública se genera al crear (`albumSlugify`, con `-2`, `-3`, …
si ya existe en la banda) y **no cambia** al renombrar el álbum. La URL pública
es estable.

## Fuentes y contexto editorial

Las fuentes son la prueba de lo que afirma el contexto del álbum. El estándar de
la SPEC 18 pide **150–400 palabras** y **al menos una fuente verificable**. Se
prefiere una primaria (discográfica, artista, entrevista publicada, libro de
referencia o archivo oficial de listas) o una secundaria (prensa musical
reconocida); si no existen, **Wikipedia en español/inglés es suficiente**.

- El aviso de contexto y el de fuentes son informativos: el formulario guarda
  igual. La puerta real es la auditoría editorial antes de dar el álbum por
  terminado.
- `npm run content:audit` lista los álbumes con menos de 150 palabras, sin
  portada o sin fuentes.
- Estado 2026-12-04: los 32 álbumes tienen contexto salvo *Bleach* y
  *Nevermind* (0 palabras). Los 32 tienen ya una entrada de **Wikipedia en
  español** en `albums.sources` (fuente terciaria); las 64 entradas (2 por
  álbum, una primaria) siguen preparadas y verificadas 200 en
  [06-fuentes-albumes.md](06-fuentes-albumes.md) como mejora opcional; no son
  necesarias para cumplir el mínimo de la SPEC 18.
- Las historias relacionadas por álbum se calculan solas comparando
  `stories.album` (sin el año final) con `albums.name`. La página muestra
  **Stories from this album** o el fallback **More stories from {band}**.

## Qué hacer si un álbum queda con placeholder

Si un álbum no tiene portada local (`cover_mime IS NULL`), la UI muestra un
recuadro neutro con el nombre y `/media/albums/{id}/cover/` responde `404`. No
se renderiza ninguna URL remota.

Para corregirlo, abre el formulario, carga la banda, selecciona un archivo en
**Cover** y guarda. La nueva URL versionada cambia aunque solo hayas editado el
contexto, así que el navegador pedirá la imagen nueva.

## Migración de URLs y portadas legacy

El script `scripts/migrate-albums.ts` hace dos pasadas idempotentes:

```bash
set -a; source .env; set +a
npx tsx scripts/migrate-albums.ts
```

1. **URLs**: convierte `youtubevideo.blog/read/.../{id}/` (y cualquier URL con un
   segmento final de 11 caracteres) a `https://www.youtube.com/watch?v={id}`. Si
   la URL no tiene id, lo intenta sacar de `cover_path`
   (`i.ytimg.com/vi/{id}/...`). Lo que no se pueda convertir se lista al final
   para corrección manual desde el formulario.
2. **Portadas**: descarga `cover_path`, valida MIME, tamaño (≤ 2 MiB) y
   dimensiones (> 160×120), y guarda el WebP procesado. Un `404`/`410`, un MIME
   inválido o una miniatura placeholder dejan `cover_path = ''` y el álbum
   muestra el placeholder local. Un fallo de red, timeout o `5xx` conserva
   `cover_path` para reintentar en la siguiente ejecución.

Ejecuta el script después de `scripts/fetch-band-data.ts`: ese script inserta
álbumes legacy nuevos con `cover_path` remoto y sin portada local.

### Revisar los IDs convertidos

El script imprime una línea por cada conversión con el id del álbum, la URL
original y la URL nueva. Revisa el listado y corrige desde el formulario los
videos que no correspondan al álbum. Los ids legacy son válidos en YouTube, pero
pueden no ser el video que quieres mostrar.

## Rotar credenciales

1. Cambia `ALBUM_ADMIN_USER` y `ALBUM_ADMIN_PASSWORD` en Railway.
2. Redeploy del servicio (Railway lo hace al guardar variables).
3. Cierra el navegador o usa una ventana privada: Basic Auth no tiene logout y
   el navegador puede seguir enviando las credenciales antiguas.
4. Verifica que `/admin/albums/` responde `401` sin credenciales y `200` con las
   nuevas.

## Verificar que no se hotlinkea YouTube

- Abre `/bands/{banda}/` y `/albums/{banda}/{album}/`.
- En la pestaña Network, filtra por `ytimg` y `youtubevideo.blog`: no debe haber
  peticiones. La única petición externa es el iframe
  `youtube-nocookie.com/embed/{id}` cuando el álbum tiene un video válido.
- La portada debe llegar desde `/media/albums/{id}/cover/?v=...` con
  `Content-Type: image/webp`, `X-Content-Type-Options: nosniff` y
  `Cache-Control: public, max-age=31536000, immutable`.
