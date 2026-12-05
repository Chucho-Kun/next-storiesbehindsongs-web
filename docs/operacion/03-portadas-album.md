# Portadas de álbum desde Deezer

> **Estado:** Vigente
> **Última actualización:** 2026-12-04
> **Responsable:** Desarrollo web

## Contexto

Las portadas de `/albums/{banda}/{album}/` no son archivos de `public/`: se
guardan como WebP en `albums.cover_data` (`bytea`) y se sirven desde
`/media/albums/{id}/cover/?v={updated_at}`. El formulario `/admin/albums/`
sigue siendo la vía manual para subir o cambiar una portada (ver
[02-formulario-albumes.md](02-formulario-albumes.md)).

Este runbook describe el camino automático: `scripts/fetch-album-covers.ts`
consulta la API pública de **Deezer**, empareja cada fila de `albums` por banda,
título y año, descarga el arte de **1000×1000**, lo pasa por el mismo pipeline
WebP del formulario y actualiza `cover_data`/`cover_mime`. No escribe en
`public/`, deja `cover_path` vacío y no toca el nombre, el año, el contexto ni
la URL de YouTube.

Es una herramienta **local**: no se ejecuta en el sitio, no tiene ruta en el
admin y no necesita variables nuevas ni cuenta de pago.

### Por qué Deezer y no Spotify

Spotify exige desde el **11 de febrero de 2026** que el propietario de la app
tenga **Premium activo**; sin él, el dashboard bloquea la casilla Web API y no
hay forma de habilitarla. Deezer no pide credenciales, devuelve portadas de
1000×1000 y su catálogo incluye las 8 bandas y los 32 álbumes del proyecto.
iTunes se descartó porque su buscador no encuentra los álbumes correctos, y
MusicBrainz + Cover Art Archive porque su límite es 1 req/s y muchas portadas
están a 500 px o no existen.

## Requisitos

- `DATABASE_URL` en `.env` (ya existe; el script lo usa para actualizar).
- Node y `tsx` (ya están en `devDependencies`).
- **Ninguna credencial de Deezer.** No hay `SPOTIFY_*`, `DEEZER_*` ni API key.

## Uso

```bash
npm run covers:fetch -- --help
npm run covers:fetch -- --dry-run
npm run covers:fetch -- --replace-below=640 --dry-run
npm run covers:fetch -- --replace-below=640
```

También se puede invocar directamente:

```bash
npx tsx scripts/fetch-album-covers.ts --replace-below=640 --dry-run
```

| Comando | Filas que procesa |
| --- | --- |
| `...` (sin flags) | Solo `cover_mime IS NULL` (hoy ninguna fila). |
| `... --replace-below=640` | Faltantes + portadas existentes cuyo ancho real es menor a 640 px. Hoy no selecciona ninguna: las 32 miden 1000 o 1200 px. |
| `... --force` | Las 32 filas, incluidas las de 1000/1200 px. Solo para revisar con `--dry-run`. |
| `... --only=queen/hot-space` | Solo esa fila, combinada con el modo anterior. |
| `... --restore=<dir>` | Las filas del backup; no busca en Deezer. |
| `... --dry-run` | Busca y muestra el plan; no descarga, no hace backup y no escribe. |

El proceso recomendado es siempre el mismo: `--dry-run`, revisar la tabla,
ejecutar sin `--dry-run`.

## Resultado de la pasada (2026-12-03)

La ejecución real con `--replace-below=640` terminó con **4 `SAVE` + 24
`REPLACE` + 4 `SKIP`, 0 `MISS`, 0 `AMBIGUOUS` y 0 `ERROR`**:

- Las 32 filas de `albums` tienen `cover_mime = 'image/webp'` y `cover_data`
  (verificado en Postgres el 2026-12-04).
- 30 portadas miden 1000×1000 y 2 miden 1200×1200. Las 4 de Guns N' Roses se
  conservaron: *Appetite for Destruction* y *Use Your Illusion II* ya estaban a
  1000, y *GNR Lies* y *Use Your Illusion I* a 1200.
- El backup quedó en `scripts/.backups/album-covers-20261203-165339/` (24 WebP
  + `manifest.json`); las 4 que no tenían portada no entran al backup.
- `--restore` se probó con `queen/the-game`: 480×360 → 1000×1000 → 480×360, sin
  buscar en Deezer.
- La especificación queda archivada en
  `specs/implementados/19-portadas-album-automaticas.md`.

Con el catálogo completo, `--replace-below=640` ya no selecciona filas: el
dry-run actual debe dar **0 `SAVE` + 0 `REPLACE` + 32 `SKIP`**. Para auditar una
re-descarga se usa `--force --dry-run` y se revisan las URLs antes de ejecutar
sin `--dry-run`.

### Qué significan las líneas

| Línea | Significado |
| --- | --- |
| `SAVE` | El álbum no tenía portada; se guarda la nueva. |
| `REPLACE` | Tenía portada y se reemplaza (con backup previo). |
| `SKIP` | No entra en el modo actual: ya tiene portada o mide 640 px o más. |
| `MISS` | Deezer no devolvió candidatos. |
| `AMBIGUOUS` | Hubo candidatos, pero ninguno supera el umbral o el empate no se resolvió. |
| `RESTORE` | Se restauró una portada desde un backup. |
| `ERROR` | Falló la descarga, la validación, la base o la fila se quedó sin imagen. |

Al final se imprime un resumen por estado. En `--dry-run` se usan las mismas
líneas, pero no se descarga, no se crea backup y no se escribe en la base.

## Cómo empareja

1. **Banda → artista.** `GET https://api.deezer.com/search/artist?q=<banda>` y
   se elige el artista cuyo nombre normalizado coincide exacto. Así se evita
   guardar el arte de un homónimo (*Nirvana Meditation School*).
2. **Artista → álbumes.** `GET /artist/{id}/albums?limit=100`, siguiendo el
   campo `next` si hay más páginas. Para The Rolling Stones (126 álbumes) se
   leen dos páginas. Los álbumes ya traen `title`, `release_date`,
   `record_type`, `cover_xl` y artista.
3. **Respaldo.** Si la banda no aparece como artista, se consulta
   `/search/album?q=<título> <banda>`. Esos resultados no traen `release_date`;
   el título y el artista sostienen el match.
4. **Puntuación.** Se normalizan mayúsculas, tildes y puntuación (por eso
   `G N' R Lies` y `GNR Lies` son equivalentes):

| Regla | Puntos |
| --- | --- |
| Base por candidato | +40 |
| Artista (normalizado) distinto a la banda | score `0` (sin coincidencias parciales) |
| Título exacto / empieza por / lo contiene | +50 / +35 / +20 |
| Año exacto / ±1 / ±2 | +10 / +5 / +2 |
| Tipo `album` / `compilation` / `single` | +5 / −5 / −40 |
| Título con `karaoke`, `tribute`, `instrumental`, `cover`, `live` o `remix` | score `0` |
| Título con `deluxe`, `remaster`, `remastered`, `anniversary`, `edition` o `mix` | −3 en total |

- **Umbral:** solo se acepta un candidato con `score >= 70`.
- **Margen:** si el primero y el segundo tienen puntuaciones distintas y
  difieren en menos de 10 puntos, es `AMBIGUOUS`… salvo que el segundo sea una
  variante de edición del mismo título (por ejemplo, *A Night at the Opera* y
  *A Night at the Opera (Deluxe Edition)*): en ese caso gana el de más puntos.
- **Empate:** se elige la edición con el año más cercano, luego la fecha de
  lanzamiento más antigua, luego `album > compilation > single`, luego menos
  palabras de edición y luego el título normalizado más corto. Si sigue
  empatado, `AMBIGUOUS`.

Deezer suele no conservar la edición original: *Nevermind* solo está como
Remastered/Deluxe/Super Deluxe de 2011. El desempate por título limpio elige
*Nevermind (Remastered)*, que usa la portada canónica. El `release_date` de
Deezer es el de la reedición; el año solo suma cuando coincide.

`AMBIGUOUS` y `MISS` no escriben nada. Se resuelven con un override o desde el
formulario manual.

## Overrides

`scripts/album-overrides.json` fija un álbum concreto por
`banda.slug/album.slug`:

```json
{
  "michael-jackson/we-are-the-world-u-s-a-for-africa": "https://www.deezer.com/album/1017305"
}
```

El valor puede ser una URL de álbum de Deezer o un id numérico. Si existe, el
script no busca: llama a `/album/{id}` y usa ese álbum como único candidato con
score `100`. Es la vía para excepciones como *We Are the World*, que Deezer
acredita a **U.S.A. For Africa** y no a Michael Jackson.

Para añadir una excepción: copia la URL del álbum en Deezer, añade una línea
con la clave `banda/album` (los slugs de la URL pública) y vuelve a ejecutar
con `--only=banda/album --dry-run` para confirmar.

## Backup y restauración

Antes de reemplazar la primera portada existente, el script crea
`scripts/.backups/album-covers-YYYYMMDD-HHMMSS/`:

- un WebP por álbum, con nombre `<banda>__<album>.webp`;
- `manifest.json` con `id`, `band`, `album`, `file`, `mime` y `updatedAt`.

El backup se escribe completo antes de cualquier `UPDATE`; si falla, aborta sin
tocar la base. Las portadas nuevas (`SAVE`) no entran al backup porque no hay
nada que conservar. `scripts/.backups/` está en `.gitignore`.

Restaurar es idempotente y no busca en Deezer:

```bash
npm run covers:fetch -- --restore=scripts/.backups/album-covers-20261203-180000
npm run covers:fetch -- --restore=scripts/.backups/album-covers-20261203-180000 --only=queen/the-game
```

Cada archivo se valida por firma de bytes (`sniffImageMime`); si falta o no es
una imagen permitida, se registra `ERROR` y se continúa con el resto.
`--restore` no se combina con `--dry-run`, `--force` ni `--replace-below`.

## Verificación

1. **Dry-run** de la pasada completa:

   ```bash
   npm run covers:fetch -- --replace-below=640 --dry-run
   ```

   Esperado en el catálogo actual (completo): **0 `SAVE` + 0 `REPLACE` + 32
   `SKIP (>=640)`**, 0 `MISS`, 0 `AMBIGUOUS` y 0 `ERROR`. La pasada histórica
   del 2026-12-03 dio 4 `SAVE` + 24 `REPLACE` + 4 `SKIP`; ese fue el resultado
   que se revisó antes de escribir. Para auditar una re-descarga con
   `--force --dry-run`, revisa que cada título y URL sean el álbum de estudio
   correcto y que *We Are the World* salga por override.

2. **Base de datos**, tras la ejecución real:

   ```bash
   npx tsx -e '
   import { config } from "dotenv";
   config({ path: ".env", quiet: true });
   (async () => {
     const { db } = await import("./src/db");
     const { albums } = await import("./src/db/schema");
     const { isNull } = await import("drizzle-orm");
     const rows = await db.select({ id: albums.id }).from(albums);
     const missing = await db.select({ id: albums.id }).from(albums).where(isNull(albums.coverMime));
     console.log(`${rows.length} álbumes, ${missing.length} sin portada`);
     process.exit(0);
   })();
   '
   ```

   Esperado: `32 álbumes, 0 sin portada`.

3. **HTTP**, con `npm run dev` activo:

   ```bash
   curl -sI "http://localhost:3000/media/albums/<id>/cover/?v=1"
   ```

   Esperado: `200`, `Content-Type: image/webp`,
   `X-Content-Type-Options: nosniff` y
   `Cache-Control: public, max-age=31536000, immutable`.

4. **Página pública:** abre `/albums/michael-jackson/dangerous/`,
   `/albums/nirvana/nevermind/` y `/albums/queen/the-game/`; la portada debe
   verse cuadrada, sin placeholder y sin el recorte 4:3 de YouTube.

## Límites y derechos

- Deezer entrega `cover_xl` de 1000×1000. `processAlbumCover` no amplía: guarda
  WebP de hasta 1200 px con calidad 82 (75 si supera 1 MiB).
- Se rechazan respuestas de más de 2 MiB, firmas de bytes que no sean
  JPEG/PNG/WebP/AVIF y dimensiones menores a 300×300. Una fila rechazada no
  sobrescribe la portada anterior.
- Deezer limita a ~50 peticiones cada 5 s. El flujo completo usa ~16, así que
  sobra margen; ante `429` se respeta `Retry-After`.
- El script no cambia la licencia del arte. Se aplica el mismo uso editorial
  que las portadas ya publicadas y la excepción queda anotada en
  `specs/18-contenido-editorial-seo.md`. Si una portada no debe usarse, se omite
  con `--only` o desde el formulario; el placeholder sigue siendo la
  alternativa.
- No se añaden álbumes, bandas ni metadatos: el script solo escribe
  `cover_data`, `cover_mime`, `cover_path` y `updated_at`.

## Problemas comunes

| Síntoma | Causa probable | Qué hacer |
| --- | --- | --- |
| `MISS` en un álbum que existe | Deezer no encuentra al artista con ese nombre exacto o el título no coincide | Revisa el nombre en Deezer; si la ficha existe, añade un override con su URL. |
| `AMBIGUOUS` | Varias ediciones con puntuación parecida que no se desempatan | Mira las URLs del dry-run y fija la edición con override. |
| `Deezer respondió HTTP 429` | Límite de peticiones | El script espera `Retry-After`; si persiste, espera unos minutos. |
| La portada elegida es un remaster raro | Deezer no conserva la edición original | Comprueba la URL; si el arte no es el correcto, fija la buena con override. |
| `ERROR` de dimensiones o firma | Deezer devolvió un placeholder o un HTML | Se conserva la portada anterior; reintenta o usa el formulario. |
| `DATABASE_URL is not set` | `.env` no cargado | Ejecuta desde la raíz del repo y revisa `DATABASE_URL`. |
