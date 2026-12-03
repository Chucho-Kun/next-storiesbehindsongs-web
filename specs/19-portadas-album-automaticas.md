# SPEC 19 — Portadas de álbum automáticas desde Deezer

> **Estado:** Aprobado (grilling 2026-12-03; enmienda de proveedor 2026-12-03)
> **Depende de:** SPEC 14 (portadas locales y formulario), SPEC 18 (portadas faltantes)
> **Fecha:** 2026-12-03
> **Objetivo:** Rellenar las 4 portadas faltantes y mejorar las 24 de baja resolución desde la API pública de Deezer, emparejando cada fila por banda, título y año, con backup previo y el mismo pipeline WebP del formulario.

## Por qué existe esta spec

Hoy las portadas se obtienen a mano: se busca el arte, se descarga un archivo y
se sube desde `/admin/albums/`. La base tiene **32 álbumes**. El estado real al
2026-12-03 es:

| Estado | Cantidad | Detalle |
| --- | --- | --- |
| Con portada de alta resolución | 4 | *Appetite for Destruction* (1000), *Use Your Illusion II* (1000), *GNR Lies* (1200), *Use Your Illusion I* (1200) |
| Con portada de baja resolución | 24 | 23 a 480×360 (miniaturas 4:3 de YouTube) + *The Spaghetti Incident* a 316×316 |
| Sin portada | 4 | *Dangerous*, *In Utero*, *Hot Space*, *Beggars Banquet* |

La SPEC 18 ya identificó esas cuatro como pendientes de una imagen autorizada o
de una excepción documentada. Pero el problema es mayor: **24 de las 28
portadas existentes son miniaturas de YouTube de 480×360 o menos**, no arte
cuadrado de álbum. Deezer entrega **1000×1000 cuadradas**, así que la misma
automatización sirve para completar las 4 y mejorar las 24 sin tocar las 4
buenas.

### Enmienda de proveedor (2026-12-03)

La primera versión de esta spec usaba Spotify. Spotify exige desde el **11 de
febrero de 2026** que el propietario de la app tenga **Premium activo**: sin
él, el dashboard muestra la casilla **Web API** bloqueada y no hay forma de
habilitarla. En vez de pagar una suscripción para un script de mantenimiento,
se cambió la fuente a **Deezer**, que no pide credenciales.

La investigación verificó contra el catálogo real:

- Deezer encuentra las **8 bandas** y los **32 álbumes**.
- `cover_xl` mide **1000×1000** (comprobado descargando *Nevermind*).
- El listado por artista trae `title`, `release_date`, `record_type`,
  `cover_xl` y el artista, suficiente para puntuar sin llamadas extra.
- *We Are the World* existe como single de 1985 de **U.S.A. For Africa**.
- iTunes se descartó: su buscador no devuelve *Nevermind* de Nirvana ni en el
  top 50 y prioriza singles y tributos homónimos.
- MusicBrainz + Cover Art Archive se descartó: 1 petición por segundo y muchas
  portadas a 500 px o inexistentes.

### Decisiones cerradas en el grilling del 2026-12-03

1. **Alcance:** rellenar las 4 faltantes y reemplazar las 24 portadas por
   debajo de 640 px; conservar las 4 de 1000/1200 px. El modo se pide con
   `--replace-below=640`.
2. **Proveedor:** Deezer, sin credenciales ni cuenta de pago. Se elimina
   Spotify del código y de `.env.example`.
3. **Edición canónica:** si Deezer tiene varias ediciones del mismo álbum,
   gana la de año exacto y, en empate, la fecha de lanzamiento más antigua; se
   descarta deluxe/remaster si existe una edición estándar. Si no existe
   estándar, se prefiere el título más limpio (menos palabras de edición y más
   corto), porque Deezer suele conservar solo remasters.
4. **Derechos:** se usa el arte de Deezer bajo el mismo uso editorial que las
   28 portadas ya publicadas; no se añaden álbumes nuevos. La excepción se
   anota en la SPEC 18.
5. **Ejecución local:** el script corre solo en local contra la base de `.env`;
   no se añaden secretos ni variables nuevas.
6. **Pruebas:** tests puros del emparejamiento + `--dry-run` para la red y la
   base; sin mocks de Deezer.
7. **Backup:** antes de reemplazar una portada existente, se exporta a
   `scripts/.backups/album-covers-<timestamp>/` (un WebP por álbum +
   `manifest.json`, ignorado por git) y se puede restaurar con `--restore=<dir>`.
8. **Sin hash perceptual:** el matching estricto y el `--dry-run` con título,
   artista, año y URL de Deezer son suficientes; un hash rechazaría mejoras
   legítimas por el recorte 4:3 de las miniaturas actuales.
9. **We Are the World:** se fija con override al single original de 1985 de
   U.S.A. For Africa (`https://www.deezer.com/album/1017305`), porque Deezer no
   lo acredita a Michael Jackson.
10. **Valor por defecto:** sin flags, solo se rellenan las 4 faltantes; el
    reemplazo de las 24 se pide explícitamente con `--replace-below=640`.
    `--force` sigue existiendo para las 32, pero no se usa en esta pasada.

### Restricción de derechos

La SPEC 18 pide no subir arte de terceros sin permiso y prefiere el placeholder
ante un reclamo. El grilling confirmó el mismo uso editorial que ya existe: las
28 portadas están publicadas y las 24 que se reemplazan no añaden álbumes
nuevos, solo mejoran la resolución de una imagen ya usada. Las 4 faltantes se
completan con el arte oficial de Deezer y se documentan como excepción en la
SPEC 18. Si una portada no debe usarse, se omite con `--only` o se deja fuera
del proceso; el placeholder sigue siendo la alternativa.

## Alcance

**Dentro:**

### 1. Módulo de emparejamiento y tests

- `src/lib/album-match.ts` (sin red, sin base de datos):
  - `normalizeAlbumText(value: string): string` — `normalize("NFD")`, quita
    `[\u0300-\u036f]`, pasa a minúsculas y elimina todo lo que no sea
    `[a-z0-9]`.
  - `scoreAlbumCandidate(target, candidate): number` — puntúa un candidato
    contra `{ name, bandName, year }`.
  - `pickBestAlbumMatch(target, candidates): AlbumMatch | null` — ordena, aplica
    umbral, desempata ediciones y detecta ambigüedades.
  - Tipos:
    ```ts
    export type AlbumCandidate = {
      id: string;
      name: string;
      albumType: "album" | "single" | "compilation";
      releaseDate: string; // "1991" o "1991-09-24"; "" si se desconoce
      artists: { name: string }[];
      images: { url: string; width: number; height: number }[];
    };

    export type AlbumTarget = { name: string; bandName: string; year: number };
    export type AlbumMatch = { candidate: AlbumCandidate; score: number };
    ```
  - Reglas de puntuación:
    - **Base:** `+40` por candidato, para que un álbum perfecto llegue a 105.
    - **Artista:** coincidencia exacta (normalizada) con `target.bandName`
      contra cualquiera de `candidate.artists`. Si no coincide, score `0`. No se
      aceptan coincidencias parciales.
    - **Título:** exacto `+50`; el candidato empieza por el target `+35`; lo
      contiene `+20`; si no coincide en nada, `0`.
    - **Año:** exacto `+10`; diferencia de 1 año `+5`; diferencia de 2 años
      `+2`; el resto `0`.
    - **Tipo:** `album` `+5`; `compilation` `-5`; `single` `-40`.
    - **Título sospechoso:** si contiene como palabra `karaoke`, `tribute`,
      `instrumental`, `cover`, `live` o `remix`, score `0`.
    - **Palabras de edición:** si contiene `deluxe`, `remaster`, `remastered`,
      `anniversary`, `edition` o `mix`, se resta `3` en total, sin bajar de `0`.
    - **Umbral:** `>= 70`.
    - **Desempate de ediciones:** si el primer y el segundo candidato tienen el
      mismo score, se elige el de año más cercano al target, luego el de
      `releaseDate` más antigua, luego `album > compilation > single`, luego el
      de menos palabras de edición y luego el título normalizado más corto. Si
      siguen empatados, `null`.
    - **Margen:** si los dos primeros tienen scores distintos pero la diferencia
      es menor a 10, `null` (ambiguo), salvo que el segundo sea una variante de
      edición del mismo título (base + solo palabras de edición, años o
      números). En ese caso gana el de más puntos: son el mismo álbum, no dos
      álbumes homónimos.
  - Ejemplos de referencia:

    | Target | Candidato | Score |
    | --- | --- | --- |
    | Nevermind / Nirvana / 1991 | Nevermind, Nirvana, 1991, album | 105 |
    | Nevermind / Nirvana / 1991 | Nevermind (Deluxe Edition), Nirvana, 1991, album | 87 |
    | Nevermind / Nirvana / 1991 | Nevermind, Nirvana, 1992, album | 100 |
    | Nevermind / Nirvana / 1991 | Nevermind (Karaoke Version), Nirvana | 0 |
    | Nevermind / Nirvana / 1991 | Nevermind, Karaoke Hits, 1991 | 0 |
    | Nevermind / Nirvana / 1991 | Nevermind, Nirvana, 1991, single | 60 |
    | GNR Lies / Guns N' Roses / 1988 | G N' R Lies, Guns N' Roses, 1988 | 105 |
    | Let It Be / The Beatles / 1970 | Let It Be (2021 Mix), The Beatles, 2021 | 77 |

- `src/lib/album-match.test.ts`: normalización (`G N' R Lies` = `GNR Lies`,
  tildes, puntuación), exacto contra deluxe, artista incorrecto,
  karaoke/tribute/live, `single`, diferencia de año, empate resuelto por
  año/fecha, empate ambiguo, título sin coincidencia, `mix` como edición,
  desempate por título limpio y margen corto entre ediciones.
- `package.json`: el script `test` incluye el nuevo archivo.

### 2. Script de descarga, backup y actualización

- `scripts/fetch-album-covers.ts` (`npx tsx`):
  - Carga `.env` y luego `.env.local` (con override) antes de importar
    `../src/db`, usando `import()` dinámico dentro de `main()`.
  - Flags:
    - `--dry-run`: busca y muestra el plan, pero no descarga, no hace backup y
      no escribe.
    - `--replace-below=640`: procesa las 4 faltantes **y** las portadas
      existentes cuyo ancho sea menor a 640 px; las de 640 o más se omiten con
      `SKIP (>=640)`.
    - `--force`: procesa las 32, incluidas las de 1000/1200. No se usa en esta
      pasada.
    - `--only=<band-slug>/<album-slug>`: limita a una fila; por ejemplo
      `--only=queen/hot-space`.
    - `--restore=<dir>`: restaura las portadas del backup indicado; no busca en
      Deezer.
    - `--help`: muestra el uso y sale con código 0.
  - No pide credenciales. Solo requiere `DATABASE_URL` para escribir.
  - Deezer:
    - `GET https://api.deezer.com/search/artist?q=<banda>&limit=5` y elige el
      artista con nombre normalizado exacto.
    - `GET /artist/{id}/albums?limit=100`, siguiendo `next` hasta 5 páginas.
    - `GET /search/album?q=<título> <banda>&limit=10` como respaldo cuando el
      artista no aparece o no tiene el título.
    - `GET /album/{id}` para overrides.
    - `record_type`: `single`/`ep` → `single`; `compile`/`compilation` →
      `compilation`; el resto → `album`.
    - `cover_xl` como imagen de 1000×1000.
  - Overrides: `scripts/album-overrides.json` con forma
    `{ "<band-slug>/<album-slug>": "<url o id de Deezer>" }`. Si hay valor, se
    extrae el id y se llama `GET /album/{id}`; ese álbum es el único candidato,
    con score `100`. El archivo incluye la excepción de *We Are the World*.
  - Selección:
    - Sin flags: `cover_mime IS NULL`.
    - `--replace-below=640`: `cover_mime IS NULL` **o** (`cover_mime IS NOT
      NULL` y el ancho real de `cover_data` es menor a 640). Para saber el
      ancho, el script lee `cover_data` de esas filas y usa `sharp.metadata()`.
    - `--force`: todas las filas.
    - `--only`: intersección con la fila indicada.
  - Backup: antes de escribir cualquier reemplazo, calcula las filas con
    portada existente que se van a reemplazar. Si hay al menos una, crea
    `scripts/.backups/album-covers-YYYYMMDD-HHMMSS/`, escribe un WebP por
    álbum con nombre `<band-slug>__<album-slug>.webp` y un `manifest.json`:
    ```json
    {
      "createdAt": "2026-12-03T18:00:00.000Z",
      "albums": [
        {
          "id": 12,
          "band": "queen",
          "album": "the-game",
          "file": "queen__the-game.webp",
          "mime": "image/webp",
          "updatedAt": "2026-12-03T17:00:00.000Z"
        }
      ]
    }
    ```
    Si el backup no se puede escribir completo, aborta antes de actualizar
    cualquier portada. Las 4 faltantes no entran al backup porque no tienen
    portada que conservar. `scripts/.backups/` está en `.gitignore`.
  - Descarga `cover_xl` con `User-Agent:
    storiesbehindsongs-album-covers/1.0`, timeout de 15 s y 3 intentos. Rechaza
    `Content-Length` mayor a 2 MiB, firma de bytes desconocida y dimensiones
    menores a 300×300.
  - Procesa con `processAlbumCover` de `src/lib/album-cover.ts` (WebP, máx.
    1200 px, calidad 82/75, máx. 1 MiB).
  - Actualiza en `albums` por `id`:
    ```ts
    {
      coverData: processed.data,
      coverMime: processed.mime,
      coverPath: "",
      updatedAt: new Date(),
    }
    ```
  - `--restore=<dir>`: lee `manifest.json`, valida cada archivo con
    `sniffImageMime`, actualiza `cover_data`, `cover_mime` y
    `updated_at = now()`; si un archivo falta o no es una imagen válida,
    registra `ERROR` y continúa. Es idempotente. No se combina con `--dry-run`,
    `--force` ni `--replace-below` (combinación inválida → código 1).
  - `429`: espera `Retry-After` (o 1 s) y reintenta. `503`: reintenta con
    espera.
  - Un álbum que falla no detiene el resto: se registra y se continúa. Si la
    imagen no pasa la validación, no se escribe nada de esa fila.
  - Informe final con líneas `SAVE`, `REPLACE`, `SKIP`, `MISS`, `AMBIGUOUS`,
    `RESTORE`, `ERROR` y un resumen por estado. En `--dry-run` se usan las
    mismas líneas, sin descargar ni escribir.
  - Código de salida: `0` si el proceso termina; `1` solo por base de datos o
    argumentos inválidos.
- `scripts/album-overrides.json`:
  ```json
  {
    "michael-jackson/we-are-the-world-u-s-a-for-africa": "https://www.deezer.com/album/1017305"
  }
  ```
- `.env.example`: sin variables nuevas; se retiran las de Spotify.
- `.gitignore`: `scripts/.backups/`.
- `package.json`: `"covers:fetch": "tsx scripts/fetch-album-covers.ts"`.

### 3. Operación y documentación

- `docs/operacion/03-portadas-album.md`:
  - Por qué Deezer y no Spotify (bloqueo de Premium).
  - Uso, modos, emparejamiento, overrides, backup/restore, verificación,
    límites y derechos.
  - Qué hacer cuando sale `AMBIGUOUS` o `MISS` (override o formulario manual).
- `docs/README.md`: enlace al runbook y conteos.
- `specs/18-contenido-editorial-seo.md`: excepción de las 4 portadas y mejora
  de las 24.
- `CLAUDE.md`: bloque de estado de SPEC 19.

**Fuera de alcance:**

- Añadir una columna `deezer_url` a `albums` o mostrar Deezer en la web.
- Cambiar el formulario `/admin/albums/`, sus validaciones o su contrato.
- Guardar archivos en `public/albums/`, S3, Cloudinary o un volumen de Railway.
- Rellenar `context`, cambiar nombres, años, URLs de YouTube o slugs.
- Crear, borrar o fusionar álbumes o bandas.
- Automatizar la ejecución con cron, CI o un botón en el admin.
- Descargar audio, tracklists, duración, sellos o metadatos adicionales.
- Volver a Spotify o añadir un selector de proveedores.
- Comparar imágenes con hash perceptual; el dry-run es la revisión humana.
- Gestionar licencias o permisos de las portadas; eso queda en la decisión
  editorial de la SPEC 18.
- Reparar álbumes cuyo artista de Deezer no coincide con la banda de la base;
  se resuelven con `album-overrides.json` o se dejan como están.
- Reemplazar las 4 portadas de 1000/1200 px; se conservan en esta pasada.
- Procesar más de los 32 álbumes actuales; el script sirve para futuros, pero
  la verificación de esta spec es sobre el catálogo actual.

## Modelo de datos

No hay migración ni columnas nuevas. Se usan las columnas existentes de
`albums`:

| Columna | Uso en esta spec |
| --- | --- |
| `id` | Identificador para el `UPDATE`, el backup y `/media/albums/{id}/cover/`. |
| `band_id` | Join con `bands` para obtener `slug`, `name` y filtrar por `--only`. |
| `slug` | Clave de `--only` y de `album-overrides.json`. |
| `name` | Título que se busca en Deezer. |
| `release_date` | Año (`slice(0, 4)`) que se usa en el emparejamiento. |
| `cover_path` | Se deja `''` tras guardar una portada local; nunca se renderiza. |
| `cover_data` | Bytes WebP procesados. El script lo lee solo para medir el ancho en `--replace-below` y para el backup. |
| `cover_mime` | `image/webp`; `NULL` significa "sin portada". |
| `updated_at` | Se actualiza en cada guardado o restauración; versiona la URL pública. |

### Variables de entorno

| Variable | Dónde | Uso |
| --- | --- | --- |
| `DATABASE_URL` | `.env` / Railway | Ya existe; el script lo usa para actualizar `albums`. |

No hay `SPOTIFY_*`, `DEEZER_*` ni ninguna credencial nueva.

### Forma del override

```json
{
  "michael-jackson/we-are-the-world-u-s-a-for-africa": "https://www.deezer.com/album/1017305"
}
```

La clave es `band.slug/album.slug`. El valor puede ser una URL de álbum de
Deezer o un id numérico. Si está vacío o ausente, se busca automáticamente.

### Modos de selección

| Comando | Filas que procesa |
| --- | --- |
| `npm run covers:fetch` | Solo `cover_mime IS NULL` (4). |
| `... --replace-below=640` | Faltantes (4) + existentes con ancho < 640 (24) = 28. Omite las 4 de 1000/1200. |
| `... --force` | Las 32. No se usa en esta pasada. |
| `... --only=queen/hot-space` | Solo la fila indicada, combinada con el modo anterior. |
| `... --restore=<dir>` | Las filas del backup; no busca en Deezer. |

### Flujo del script

1. Leer argumentos.
2. Cargar `albums` + `bands` y aplicar el modo de selección.
3. Para cada fila: aplicar override, buscar por artista/álbum, mapear
   candidatos, puntuar, desempatar y elegir.
4. Si `--dry-run`, imprimir el plan y terminar.
5. Si hay reemplazos, escribir el backup completo antes de la primera
   actualización.
6. Descargar, validar, procesar y actualizar; registrar el resultado.
7. Imprimir el resumen y salir.

## Plan de implementación

1. **Módulo de emparejamiento.** `src/lib/album-match.ts` y su test; añadir el
   test al script `test` de `package.json`. Verificación: el test falla antes
   de implementar y pasa después; `npm test` sigue en verde.
2. **Script, backup y overrides.** `scripts/fetch-album-covers.ts` y
   `scripts/album-overrides.json`; retirar Spotify de `.env.example`; añadir
   `scripts/.backups/` a `.gitignore` y `covers:fetch` a `package.json`.
   Verificación: `npx tsc --noEmit` sin errores; `--help` sale con `0`;
   `--restore` con un directorio vacío no busca en Deezer.
3. **Documentación.** Runbook nuevo, enlace en `docs/README.md`, enmienda de la
   SPEC 18 y bloque en `CLAUDE.md`. Verificación: enlaces correctos, `npm test`
   y `npx tsc --noEmit` sin errores.
4. **Dry-run de las 28.** `npm run covers:fetch -- --replace-below=640
   --dry-run`. Verificación: 4 `SAVE` + 24 `REPLACE` + 4 `SKIP (>=640)`, 0
   `MISS`, 0 `AMBIGUOUS`; revisar que cada match sea el álbum de estudio
   correcto y que *We Are the World* salga con el override.
5. **Prueba de backup y restore en una sola fila.** Ejecutar
   `--only=queen/the-game --replace-below=640`, comprobar el backup y que la
   portada mide 1000×1000. Luego `--restore=<dir> --only=queen/the-game` y
   comprobar que vuelve a 480×360.
6. **Ejecución real de las 28.** Verificación: 28 guardadas, 4 omitidas, 0
   errores; el backup contiene 24 archivos; `select count(*) from albums where
   cover_mime is null` devuelve `0`; las 28 nuevas miden 1000×1000; las 4 de
   GNR siguen en 1000/1200.
7. **Verificación en web.** `/media/albums/{id}/cover/?v=…` responde `200`,
   `image/webp`, `nosniff` y caché inmutable. Abrir
   `/albums/michael-jackson/dangerous/`, `/albums/queen/hot-space/`,
   `/albums/nirvana/nevermind/` y `/albums/queen/the-game/`.
8. **Cierre.** `npm test`, `npx tsc --noEmit`, `npm run lint` y `npm run build`
   sin errores; `docs/README.md` con 32 portadas / 0 placeholders; `git status`
   solo muestra los archivos previstos.

## Decisiones cerradas en el grilling del 2026-12-03

1. **Alcance:** rellenar las 4 faltantes y reemplazar las 24 portadas por
   debajo de 640 px; conservar las 4 de 1000/1200 px. El modo se pide con
   `--replace-below=640`.
2. **Proveedor:** Deezer, sin credenciales ni cuenta de pago. Se elimina
   Spotify del código y de `.env.example`.
3. **Edición canónica:** si Deezer tiene varias ediciones del mismo álbum,
   gana la de año exacto y, en empate, la fecha de lanzamiento más antigua; se
   descarta deluxe/remaster si existe una edición estándar. Si no existe
   estándar, se prefiere el título más limpio (menos palabras de edición y más
   corto), porque Deezer suele conservar solo remasters.
4. **Derechos:** se usa el arte de Deezer bajo el mismo uso editorial que las
   28 portadas ya publicadas; no se añaden álbumes nuevos. La excepción se
   anota en la SPEC 18.
5. **Ejecución local:** el script corre solo en local contra la base de `.env`;
   no se añaden secretos ni variables nuevas.
6. **Pruebas:** tests puros del emparejamiento + `--dry-run` para la red y la
   base; sin mocks de Deezer.
7. **Backup:** antes de reemplazar una portada existente, se exporta a
   `scripts/.backups/album-covers-<timestamp>/` (un WebP por álbum +
   `manifest.json`, ignorado por git) y se puede restaurar con `--restore=<dir>`.
8. **Sin hash perceptual:** el matching estricto y el `--dry-run` con título,
   artista, año y URL de Deezer son suficientes; un hash rechazaría mejoras
   legítimas por el recorte 4:3 de las miniaturas actuales.
9. **We Are the World:** se fija con override al single original de 1985 de
   U.S.A. For Africa (`https://www.deezer.com/album/1017305`), porque Deezer no
   lo acredita a Michael Jackson.
10. **Valor por defecto:** sin flags, solo se rellenan las 4 faltantes; el
    reemplazo de las 24 se pide explícitamente con `--replace-below=640`.
    `--force` sigue existiendo para las 32, pero no se usa en esta pasada.

### Restricción de derechos

La SPEC 18 pide no subir arte de terceros sin permiso y prefiere el placeholder
ante un reclamo. El grilling confirmó el mismo uso editorial que ya existe: las
28 portadas están publicadas y las 24 que se reemplazan no añaden álbumes
nuevos, solo mejoran la resolución de una imagen ya usada. Las 4 faltantes se
completan con el arte oficial de Deezer y se documentan como excepción en la
SPEC 18. Si una portada no debe usarse, se omite con `--only` o se deja fuera
del proceso; el placeholder sigue siendo la alternativa.

## Alcance

**Dentro:**

### 1. Módulo de emparejamiento y tests

- `src/lib/album-match.ts` (sin red, sin base de datos):
  - `normalizeAlbumText(value: string): string` — `normalize("NFD")`, quita
    `[\u0300-\u036f]`, pasa a minúsculas y elimina todo lo que no sea
    `[a-z0-9]`.
  - `scoreAlbumCandidate(target, candidate): number` — puntúa un candidato
    contra `{ name, bandName, year }`.
  - `pickBestAlbumMatch(target, candidates): AlbumMatch | null` — ordena, aplica
    umbral, desempata ediciones y detecta ambigüedades.
  - Tipos:
    ```ts
    export type AlbumCandidate = {
      id: string;
      name: string;
      albumType: "album" | "single" | "compilation";
      releaseDate: string; // "1991" o "1991-09-24"; "" si se desconoce
      artists: { name: string }[];
      images: { url: string; width: number; height: number }[];
    };

    export type AlbumTarget = { name: string; bandName: string; year: number };
    export type AlbumMatch = { candidate: AlbumCandidate; score: number };
    ```
  - Reglas de puntuación:
    - **Base:** `+40` por candidato, para que un álbum perfecto llegue a 105.
    - **Artista:** coincidencia exacta (normalizada) con `target.bandName`
      contra cualquiera de `candidate.artists`. Si no coincide, score `0`. No se
      aceptan coincidencias parciales.
    - **Título:** exacto `+50`; el candidato empieza por el target `+35`; lo
      contiene `+20`; si no coincide en nada, `0`.
    - **Año:** exacto `+10`; diferencia de 1 año `+5`; diferencia de 2 años
      `+2`; el resto `0`.
    - **Tipo:** `album` `+5`; `compilation` `-5`; `single` `-40`.
    - **Título sospechoso:** si contiene como palabra `karaoke`, `tribute`,
      `instrumental`, `cover`, `live` o `remix`, score `0`.
    - **Palabras de edición:** si contiene `deluxe`, `remaster`, `remastered`,
      `anniversary`, `edition` o `mix`, se resta `3` en total, sin bajar de `0`.
    - **Umbral:** `>= 70`.
    - **Desempate de ediciones:** si el primer y el segundo candidato tienen el
      mismo score, se elige el de año más cercano al target, luego el de
      `releaseDate` más antigua, luego `album > compilation > single`, luego el
      de menos palabras de edición y luego el título normalizado más corto. Si
      siguen empatados, `null`.
    - **Margen:** si los dos primeros tienen scores distintos pero la diferencia
      es menor a 10, `null` (ambiguo), salvo que el segundo sea una variante de
      edición del mismo título (base + solo palabras de edición, años o
      números). En ese caso gana el de más puntos: son el mismo álbum, no dos
      álbumes homónimos.
  - Ejemplos de referencia:

    | Target | Candidato | Score |
    | --- | --- | --- |
    | Nevermind / Nirvana / 1991 | Nevermind, Nirvana, 1991, album | 105 |
    | Nevermind / Nirvana / 1991 | Nevermind (Deluxe Edition), Nirvana, 1991, album | 87 |
    | Nevermind / Nirvana / 1991 | Nevermind, Nirvana, 1992, album | 100 |
    | Nevermind / Nirvana / 1991 | Nevermind (Karaoke Version), Nirvana | 0 |
    | Nevermind / Nirvana / 1991 | Nevermind, Karaoke Hits, 1991 | 0 |
    | Nevermind / Nirvana / 1991 | Nevermind, Nirvana, 1991, single | 60 |
    | GNR Lies / Guns N' Roses / 1988 | G N' R Lies, Guns N' Roses, 1988 | 105 |
    | Let It Be / The Beatles / 1970 | Let It Be (2021 Mix), The Beatles, 2021 | 77 |

- `src/lib/album-match.test.ts`: normalización (`G N' R Lies` = `GNR Lies`,
  tildes, puntuación), exacto contra deluxe, artista incorrecto,
  karaoke/tribute/live, `single`, diferencia de año, empate resuelto por
  año/fecha, empate ambiguo, título sin coincidencia, `mix` como edición,
  desempate por título limpio y margen corto entre ediciones.
- `package.json`: el script `test` incluye el nuevo archivo.

### 2. Script de descarga, backup y actualización

- `scripts/fetch-album-covers.ts` (`npx tsx`):
  - Carga `.env` y luego `.env.local` (con override) antes de importar
    `../src/db`, usando `import()` dinámico dentro de `main()`.
  - Flags:
    - `--dry-run`: busca y muestra el plan, pero no descarga, no hace backup y
      no escribe.
    - `--replace-below=640`: procesa las 4 faltantes **y** las portadas
      existentes cuyo ancho sea menor a 640 px; las de 640 o más se omiten con
      `SKIP (>=640)`.
    - `--force`: procesa las 32, incluidas las de 1000/1200. No se usa en esta
      pasada.
    - `--only=<band-slug>/<album-slug>`: limita a una fila; por ejemplo
      `--only=queen/hot-space`.
    - `--restore=<dir>`: restaura las portadas del backup indicado; no busca en
      Deezer.
    - `--help`: muestra el uso y sale con código 0.
  - No pide credenciales. Solo requiere `DATABASE_URL` para escribir.
  - Deezer:
    - `GET https://api.deezer.com/search/artist?q=<banda>&limit=5` y elige el
      artista con nombre normalizado exacto.
    - `GET /artist/{id}/albums?limit=100`, siguiendo `next` hasta 5 páginas.
    - `GET /search/album?q=<título> <banda>&limit=10` como respaldo cuando el
      artista no aparece o no tiene el título.
    - `GET /album/{id}` para overrides.
    - `record_type`: `single`/`ep` → `single`; `compile`/`compilation` →
      `compilation`; el resto → `album`.
    - `cover_xl` como imagen de 1000×1000.
  - Overrides: `scripts/album-overrides.json` con forma
    `{ "<band-slug>/<album-slug>": "<url o id de Deezer>" }`. Si hay valor, se
    extrae el id y se llama `GET /album/{id}`; ese álbum es el único candidato,
    con score `100`. El archivo incluye la excepción de *We Are the World*.
  - Selección:
    - Sin flags: `cover_mime IS NULL`.
    - `--replace-below=640`: `cover_mime IS NULL` **o** (`cover_mime IS NOT
      NULL` y el ancho real de `cover_data` es menor a 640). Para saber el
      ancho, el script lee `cover_data` de esas filas y usa `sharp.metadata()`.
    - `--force`: todas las filas.
    - `--only`: intersección con la fila indicada.
  - Backup: antes de escribir cualquier reemplazo, calcula las filas con
    portada existente que se van a reemplazar. Si hay al menos una, crea
    `scripts/.backups/album-covers-YYYYMMDD-HHMMSS/`, escribe un WebP por
    álbum con nombre `<band-slug>__<album-slug>.webp` y un `manifest.json`:
    ```json
    {
      "createdAt": "2026-12-03T18:00:00.000Z",
      "albums": [
        {
          "id": 12,
          "band": "queen",
          "album": "the-game",
          "file": "queen__the-game.webp",
          "mime": "image/webp",
          "updatedAt": "2026-12-03T17:00:00.000Z"
        }
      ]
    }
    ```
    Si el backup no se puede escribir completo, aborta antes de actualizar
    cualquier portada. Las 4 faltantes no entran al backup porque no tienen
    portada que conservar. `scripts/.backups/` está en `.gitignore`.
  - Descarga `cover_xl` con `User-Agent:
    storiesbehindsongs-album-covers/1.0`, timeout de 15 s y 3 intentos. Rechaza
    `Content-Length` mayor a 2 MiB, firma de bytes desconocida y dimensiones
    menores a 300×300.
  - Procesa con `processAlbumCover` de `src/lib/album-cover.ts` (WebP, máx.
    1200 px, calidad 82/75, máx. 1 MiB).
  - Actualiza en `albums` por `id`:
    ```ts
    {
      coverData: processed.data,
      coverMime: processed.mime,
      coverPath: "",
      updatedAt: new Date(),
    }
    ```
  - `--restore=<dir>`: lee `manifest.json`, valida cada archivo con
    `sniffImageMime`, actualiza `cover_data`, `cover_mime` y
    `updated_at = now()`; si un archivo falta o no es una imagen válida,
    registra `ERROR` y continúa. Es idempotente. No se combina con `--dry-run`,
    `--force` ni `--replace-below` (combinación inválida → código 1).
  - `429`: espera `Retry-After` (o 1 s) y reintenta. `503`: reintenta con
    espera.
  - Un álbum que falla no detiene el resto: se registra y se continúa. Si la
    imagen no pasa la validación, no se escribe nada de esa fila.
  - Informe final con líneas `SAVE`, `REPLACE`, `SKIP`, `MISS`, `AMBIGUOUS`,
    `RESTORE`, `ERROR` y un resumen por estado. En `--dry-run` se usan las
    mismas líneas, sin descargar ni escribir.
  - Código de salida: `0` si el proceso termina; `1` solo por base de datos o
    argumentos inválidos.
- `scripts/album-overrides.json`:
  ```json
  {
    "michael-jackson/we-are-the-world-u-s-a-for-africa": "https://www.deezer.com/album/1017305"
  }
  ```
- `.env.example`: sin variables nuevas; se retiran las de Spotify.
- `.gitignore`: `scripts/.backups/`.
- `package.json`: `"covers:fetch": "tsx scripts/fetch-album-covers.ts"`.

### 3. Operación y documentación

- `docs/operacion/03-portadas-album.md`:
  - Por qué Deezer y no Spotify (bloqueo de Premium).
  - Uso, modos, emparejamiento, overrides, backup/restore, verificación,
    límites y derechos.
  - Qué hacer cuando sale `AMBIGUOUS` o `MISS` (override o formulario manual).
- `docs/README.md`: enlace al runbook y conteos.
- `specs/18-contenido-editorial-seo.md`: excepción de las 4 portadas y mejora
  de las 24.
- `CLAUDE.md`: bloque de estado de SPEC 19.

**Fuera de alcance:**

- Añadir una columna `deezer_url` a `albums` o mostrar Deezer en la web.
- Cambiar el formulario `/admin/albums/`, sus validaciones o su contrato.
- Guardar archivos en `public/albums/`, S3, Cloudinary o un volumen de Railway.
- Rellenar `context`, cambiar nombres, años, URLs de YouTube o slugs.
- Crear, borrar o fusionar álbumes o bandas.
- Automatizar la ejecución con cron, CI o un botón en el admin.
- Descargar audio, tracklists, duración, sellos o metadatos adicionales.
- Volver a Spotify o añadir un selector de proveedores.
- Comparar imágenes con hash perceptual; el dry-run es la revisión humana.
- Gestionar licencias o permisos de las portadas; eso queda en la decisión
  editorial de la SPEC 18.
- Reparar álbumes cuyo artista de Deezer no coincide con la banda de la base;
  se resuelven con `album-overrides.json` o se dejan como están.
- Reemplazar las 4 portadas de 1000/1200 px; se conservan en esta pasada.
- Procesar más de los 32 álbumes actuales; el script sirve para futuros, pero
  la verificación de esta spec es sobre el catálogo actual.

## Modelo de datos

No hay migración ni columnas nuevas. Se usan las columnas existentes de
`albums`:

| Columna | Uso en esta spec |
| --- | --- |
| `id` | Identificador para el `UPDATE`, el backup y `/media/albums/{id}/cover/`. |
| `band_id` | Join con `bands` para obtener `slug`, `name` y filtrar por `--only`. |
| `slug` | Clave de `--only` y de `album-overrides.json`. |
| `name` | Título que se busca en Deezer. |
| `release_date` | Año (`slice(0, 4)`) que se usa en el emparejamiento. |
| `cover_path` | Se deja `''` tras guardar una portada local; nunca se renderiza. |
| `cover_data` | Bytes WebP procesados. El script lo lee solo para medir el ancho en `--replace-below` y para el backup. |
| `cover_mime` | `image/webp`; `NULL` significa "sin portada". |
| `updated_at` | Se actualiza en cada guardado o restauración; versiona la URL pública. |

### Variables de entorno

| Variable | Dónde | Uso |
| --- | --- | --- |
| `DATABASE_URL` | `.env` / Railway | Ya existe; el script lo usa para actualizar `albums`. |

No hay `SPOTIFY_*`, `DEEZER_*` ni ninguna credencial nueva.

### Forma del override

```json
{
  "michael-jackson/we-are-the-world-u-s-a-for-africa": "https://www.deezer.com/album/1017305"
}
```

La clave es `band.slug/album.slug`. El valor puede ser una URL de álbum de
Deezer o un id numérico. Si está vacío o ausente, se busca automáticamente.

### Modos de selección

| Comando | Filas que procesa |
| --- | --- |
| `npm run covers:fetch` | Solo `cover_mime IS NULL` (4). |
| `... --replace-below=640` | Faltantes (4) + existentes con ancho < 640 (24) = 28. Omite las 4 de 1000/1200. |
| `... --force` | Las 32. No se usa en esta pasada. |
| `... --only=queen/hot-space` | Solo la fila indicada, combinada con el modo anterior. |
| `... --restore=<dir>` | Las filas del backup; no busca en Deezer. |

### Flujo del script

1. Leer argumentos.
2. Cargar `albums` + `bands` y aplicar el modo de selección.
3. Para cada fila: aplicar override, buscar por artista/álbum, mapear
   candidatos, puntuar, desempatar y elegir.
4. Si `--dry-run`, imprimir el plan y terminar.
5. Si hay reemplazos, escribir el backup completo antes de la primera
   actualización.
6. Descargar, validar, procesar y actualizar; registrar el resultado.
7. Imprimir el resumen y salir.

## Plan de implementación

1. **Módulo de emparejamiento.** `src/lib/album-match.ts` y su test; añadir el
   test al script `test` de `package.json`. Verificación: el test falla antes
   de implementar y pasa después; `npm test` sigue en verde.
2. **Script, backup y overrides.** `scripts/fetch-album-covers.ts` y
   `scripts/album-overrides.json`; retirar Spotify de `.env.example`; añadir
   `scripts/.backups/` a `.gitignore` y `covers:fetch` a `package.json`.
   Verificación: `npx tsc --noEmit` sin errores; `--help` sale con `0`;
   `--restore` con un directorio vacío no busca en Deezer.
3. **Documentación.** Runbook nuevo, enlace en `docs/README.md`, enmienda de la
   SPEC 18 y bloque en `CLAUDE.md`. Verificación: enlaces correctos, `npm test`
   y `npx tsc --noEmit` sin errores.
4. **Dry-run de las 28.** `npm run covers:fetch -- --replace-below=640
   --dry-run`. Verificación: 4 `SAVE` + 24 `REPLACE` + 4 `SKIP (>=640)`, 0
   `MISS`, 0 `AMBIGUOUS`; revisar que cada match sea el álbum de estudio
   correcto y que *We Are the World* salga con el override.
5. **Prueba de backup y restore en una sola fila.** Ejecutar
   `--only=queen/the-game --replace-below=640`, comprobar el backup y que la
   portada mide 1000×1000. Luego `--restore=<dir> --only=queen/the-game` y
   comprobar que vuelve a 480×360.
6. **Ejecución real de las 28.** Verificación: 28 guardadas, 4 omitidas, 0
   errores; el backup contiene 24 archivos; `select count(*) from albums where
   cover_mime is null` devuelve `0`; las 28 nuevas miden 1000×1000; las 4 de
   GNR siguen en 1000/1200.
7. **Verificación en web.** `/media/albums/{id}/cover/?v=…` responde `200`,
   `image/webp`, `nosniff` y caché inmutable. Abrir
   `/albums/michael-jackson/dangerous/`, `/albums/queen/hot-space/`,
   `/albums/nirvana/nevermind/` y `/albums/queen/the-game/`.
8. **Cierre.** `npm test`, `npx tsc --noEmit`, `npm run lint` y `npm run build`
   sin errores; `docs/README.md` con 32 portadas / 0 placeholders; `git status`
   solo muestra los archivos previstos.

## Criterios de aceptación

- [x] No se pide ninguna credencial; el script funciona solo con
  `DATABASE_URL`. `--help` sale con `0`.
- [x] `normalizeAlbumText` hace equivalentes `G N' R Lies` y `GNR Lies`, quita
  tildes y puntuación, y el test lo cubre.
- [x] El emparejamiento exige artista exacto, prefiere el título exacto sobre
  deluxe, suma por año, desempata por año/fecha/tipo/título limpio y rechaza
  karaoke, tribute, instrumental, cover, live, remix y `single`.
- [x] Un candidato con score menor a 70, una diferencia menor a 10 entre dos
  títulos distintos o un empate sin desempate devuelve `null` y no se escribe.
  Una variante de edición del mismo título no se declara ambigua.
- [x] `--dry-run` no descarga, no hace backup y no escribe: `count(cover_data)`
  y `max(updated_at)` no cambian después de ejecutarlo.
- [x] El dry-run de `--replace-below=640` muestra 4 `SAVE` + 24 `REPLACE` + 4
  `SKIP (>=640)`, 0 `MISS` y 0 `AMBIGUOUS`, con el álbum y la URL de Deezer
  correctos; *We Are the World* usa el override.
- [x] Antes de la primera actualización real, existe
  `scripts/.backups/album-covers-<timestamp>/` con 24 WebP y un
  `manifest.json`; las 4 faltantes no aparecen en el backup.
- [x] `--restore=<dir>` devuelve una portada de prueba a su estado anterior y
  actualiza `updated_at`; no busca en Deezer.
- [x] La ejecución real deja `cover_data` no nulo en las 32 filas; las 28
  nuevas miden 1000×1000; las 4 de *Appetite*, *Use Your Illusion I/II* y
  *GNR Lies* conservan 1000/1200 y no se tocan.
- [x] `/media/albums/{id}/cover/?v=…` responde `200`, `Content-Type:
  image/webp`, `X-Content-Type-Options: nosniff` y caché inmutable para una
  faltante y una mejorada.
- [x] Las páginas `/albums/michael-jackson/dangerous/`,
  `/albums/nirvana/in-utero/`, `/albums/queen/hot-space/` y
  `/albums/the-rolling-stones/beggars-banquet/` muestran la portada nueva, sin
  placeholder.
- [x] Las páginas `/albums/nirvana/nevermind/` y `/albums/queen/the-game/`
  muestran el arte cuadrado de 1000×1000, sin la miniatura 4:3.
- [x] Un HTML/SVG disfrazado de imagen, una imagen de menos de 300×300 o un
  archivo de más de 2 MiB se rechazan y no reemplazan una portada existente.
- [x] Un `429` respeta `Retry-After`; un fallo de un álbum no impide procesar
  los demás.
- [x] `album-overrides.json` permite fijar un álbum por
  `band.slug/album.slug` y ese candidato se usa sin búsqueda; la entrada de
  *We Are the World* apunta al single de 1985.
- [x] El informe final cuenta `SAVE`, `REPLACE`, `SKIP`, `MISS`, `AMBIGUOUS`,
  `RESTORE` y `ERROR`, y el resumen coincide con las filas procesadas.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` y `npm run build`
  terminan sin errores.
- [x] No hay cambios en el esquema de la base, en `src/app/`, en `src/shared/`
  ni en el formulario de administración.
- [x] `docs/operacion/03-portadas-album.md` existe, está enlazado desde
  `docs/README.md` y explica uso, modos, backup/restore, overrides,
  verificación y derechos.
- [x] La SPEC 18 registra la excepción de las 4 portadas y la mejora de las 24;
  `docs/README.md` refleja 32 portadas, 0 placeholders, 24 mejoradas y 4
  conservadas.

## Decisiones

- **Sí:** rellenar las 4 faltantes y mejorar las 24 por debajo de 640 px.
  Deezer entrega 1000×1000 y la mejora es real. Las 4 de 1000/1200 se
  conservan.
- **Sí:** Deezer en lugar de Spotify. Spotify exige Premium desde febrero de
  2026; Deezer no pide credenciales y su catálogo cubre los 32 álbumes.
- **Sí:** emparejar automáticamente por banda, título y año. Una lista manual
  de 32 URLs seguía siendo trabajo manual y no servía para álbumes futuros.
- **Sí:** flujo artista → álbumes. Trae `release_date`, `record_type` y
  `cover_xl` en ~16 peticiones, muy por debajo del límite de Deezer.
- **Sí:** guardar en `albums.cover_data`/`cover_mime`. Es la arquitectura de la
  SPEC 14: persiste entre despliegues, no escribe en `public/`, no depende de
  git y reutiliza `/media/albums/{id}/cover/`.
- **Sí:** reutilizar `processAlbumCover`. Ya aplica orientación EXIF, máx. 1200
  px, WebP 82/75 y el límite de 1 MiB.
- **Sí:** solo rellenar por defecto; `--replace-below=640` para las bajas. El
  valor por defecto es conservador y el reemplazo se pide tras el dry-run.
- **Sí:** backup y `--restore`. Con 24 reemplazos, un undo local es barato.
- **Sí:** exigir artista exacto y usar overrides para excepciones.
  *We Are the World* (U.S.A. For Africa) es el caso real que justifica el
  escape manual.
- **Sí:** desempatar por año, fecha, tipo y título limpio. Protege la edición
  canónica cuando Deezer solo devuelve remasters.
- **Sí:** umbral 70 y margen 10, con excepción para variantes de edición. Un
  match dudoso es peor que un placeholder; pero el estándar y su deluxe son el
  mismo álbum.
- **Sí:** rechazar `single` con `-40`. El override de *We Are the World* es
  explícito y por eso se acepta.
- **Sí:** `--dry-run` y confirmación humana antes de escribir. La portada es
  contenido visible y de terceros; el dry-run hace el proceso auditable.
- **Sí:** `album-overrides.json` versionado, sin secretos.
- **Sí:** script de operación local, no una ruta del admin.
- **No:** añadir `deezer_url` a `albums`. La web no muestra Deezer y el
  override y el informe cubren la auditoría.
- **No:** guardar archivos en `public/albums/`. Duplicaría la imagen y rompería
  la convención de la SPEC 14.
- **No:** usar iTunes o MusicBrainz. iTunes no encuentra los álbumes y
  MusicBrainz da portadas desiguales.
- **No:** comparar imágenes con hash perceptual.
- **No:** ejecutarlo en cron. Es un proceso de mantenimiento puntual.
- **No:** reemplazar las 4 portadas de 1000/1200 px.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Deezer devuelve una edición remaster con otra portada | El título exacto gana; el desempate prefiere el título limpio; el dry-run permite revisar las 28 antes de escribir. |
| El artista de Deezer no coincide con la banda | El artista debe coincidir exacto; si no, `MISS`; se fija con override. |
| Deezer no encuentra un álbum que existe | Se consulta también `/search/album`; si sigue faltando, `MISS` y override manual. |
| Se guarda la portada de un tributo, karaoke o directo | Título sospechoso → score `0`; artista exacto obligatorio; tests unitarios. |
| Un reemplazo deja una portada peor | `--replace-below=640` solo toca lo que mide menos de 640; el backup permite volver atrás. |
| El backup no se escribe completo y se actualiza igual | Se escribe entero antes de la primera actualización y aborta si falla. |
| `--restore` devuelve una imagen corrupta | El manifest fija `id`, `band`, `album` y archivo; `sniffImageMime` valida la firma. |
| Deezer cambia o retira la API, o limita las peticiones | `429` respeta `Retry-After`; el formulario manual sigue disponible. |
| Una imagen es HTML/SVG, mide menos de 300×300 o supera 2 MiB | Validación por `Content-Length`, firma, dimensiones y `processAlbumCover`; no se escribe. |
| Deezer tiene más de 100 álbumes por banda | Se sigue el campo `next` hasta 5 páginas. |
| Un fallo a mitad deja unas filas actualizadas y otras no | Cada fila es independiente; el backup ya está completo; se puede reintentar. |
| El uso de portadas de Deezer genera un reclamo | La spec no cambia la licencia; se aplica la política de la SPEC 18. |
| El conteo de `docs/README.md` sigue desactualizado | El cierre lo corrige a 32 portadas, 0 placeholders, 24 mejoradas y 4 conservadas. |

## Documentos relacionados

- Diseño aprobado: `docs/superpowers/specs/2026-12-03-deezer-covers-design.md`.
- Plan de implementación: `docs/superpowers/plans/2026-12-03-deezer-covers.md`.
- Runbook: `docs/operacion/03-portadas-album.md`.
- Historial: `docs/superpowers/specs/2026-12-03-spotify-covers-design.md` (proveedor anterior, descartado).
