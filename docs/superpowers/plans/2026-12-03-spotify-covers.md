# Portadas de álbum desde Spotify — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rellenar automáticamente las portadas de álbum desde la API pública de Spotify, emparejando cada fila de `albums` por banda, título y año, y guardando el WebP procesado en Postgres.

**Architecture:** Un módulo puro (`src/lib/spotify-match.ts`) normaliza y puntúa candidatos; un script de operación (`scripts/fetch-spotify-covers.ts`) obtiene un token Client Credentials, busca en `/v1/search`, descarga la imagen de 640 px, la pasa por `processAlbumCover` y actualiza `albums.cover_data`/`cover_mime`. Las excepciones se fijan en `scripts/spotify-overrides.json`.

**Tech Stack:** TypeScript, `tsx`, `node:test`, Drizzle ORM + PostgreSQL, `sharp`, Spotify Web API (Client Credentials).

**Spec:** `specs/19-portadas-album-desde-spotify.md`

> **Nota:** este plan es anterior al grilling del 2026-12-03. El alcance final incluye las 24 portadas de baja resolución, backup/restore, desempate de ediciones y credenciales solo locales. La spec prevalece; ajustar las tareas al implementar.

## Global Constraints

- No se toca la UI ni se añade texto visible: este cambio es solo script + documentación.
- Las credenciales viven en `.env` (ignorado por git). `.env.example` solo lleva nombres vacíos; nunca valores.
- Toda imagen pasa por `processAlbumCover` de `src/lib/album-cover.ts`: máx. 1200 px, WebP 82/75, máx. 1 MiB, sin metadata.
- `cover_data` no se selecciona en listados; el script solo escribe, no lo devuelve a la web.
- Por defecto el script solo procesa álbumes con `cover_mime IS NULL`; `--force` habilita reemplazar los 28 existentes.
- `--dry-run` nunca descarga ni escribe en la base.
- Los textos de consola y documentación siguen el estilo del repo (español); los nombres de código y commits, en inglés.
- Comentarios de código explican el *por qué*, no el *qué*.
- **Nunca usar `git add -A` ni `git add .`**: el árbol tiene cambios del usuario sin commitear. Se añaden solo las rutas listadas.
- `package.json` ya trae un cambio sin commitear del usuario (`src/lib/author.test.ts` en el script `test`); hay que conservarlo y sumar el test nuevo, no revertirlo.

## Review Focus

- **Artista distinto en Spotify** (`We Are the World` está acreditado a *USA for Africa*, no a Michael Jackson): no debe guardarse una portada equivocada; el script debe reportar *no encontrado* y dejar que `spotify-overrides.json` lo resuelva.
- **Edición deluxe/remaster** devuelta antes que la estándar: el título exacto debe ganar al que solo empieza igual; si dos candidatos quedan a menos de 10 puntos, no se escribe nada (ambiguo).
- **Karaoke/tribute/instrumental/live** con el mismo título: deben rechazarse por título sospechoso, no guardarse como si fueran el álbum.
- **Respuesta que no es una imagen** (HTML de error, SVG) o imagen gigante: debe rechazarse por firma de bytes/dimensiones y dejar intacta cualquier portada previa.
- **Token caducado o `429`**: debe renovar/reintentar y, si un álbum falla, continuar con el resto sin escribir filas parciales.

---

### Task 1: Módulo de emparejamiento y tests

**Files:**
- Create: `src/lib/spotify-match.ts`
- Test: `src/lib/spotify-match.test.ts`
- Modify: `package.json` (script `test`)

**Interfaces:**
- Consumes: nada.
- Produces:
  ```ts
  export type SpotifyAlbumCandidate = {
    id: string;
    name: string;
    albumType: "album" | "single" | "compilation";
    releaseDate: string; // "1991" o "1991-09-24"
    artists: { name: string }[];
    images: { url: string; width: number; height: number }[];
  };

  export type AlbumTarget = { name: string; bandName: string; year: number };
  export type AlbumMatch = { candidate: SpotifyAlbumCandidate; score: number };

  export function normalizeAlbumText(value: string): string;
  export function scoreAlbumCandidate(target: AlbumTarget, candidate: SpotifyAlbumCandidate): number;
  export function pickBestAlbumMatch(
    target: AlbumTarget,
    candidates: SpotifyAlbumCandidate[],
  ): AlbumMatch | null;
  ```

- [ ] **Step 1: Escribir el test que falla**

Crear `src/lib/spotify-match.test.ts` con este contenido exacto:

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeAlbumText,
  pickBestAlbumMatch,
  scoreAlbumCandidate,
  type SpotifyAlbumCandidate,
} from "./spotify-match";

const target = { name: "Nevermind", bandName: "Nirvana", year: 1991 };

function candidate(patch: Partial<SpotifyAlbumCandidate> = {}): SpotifyAlbumCandidate {
  return {
    id: "exact",
    name: "Nevermind",
    albumType: "album",
    releaseDate: "1991-09-24",
    artists: [{ name: "Nirvana" }],
    images: [{ url: "https://i.scdn.co/image/x", width: 640, height: 640 }],
    ...patch,
  };
}

test("normaliza mayúsculas, tildes, espacios y puntuación", () => {
  assert.equal(normalizeAlbumText("G N' R Lies"), "gnrlies");
  assert.equal(normalizeAlbumText("GNR Lies"), "gnrlies");
  assert.equal(normalizeAlbumText("  A Night At The Opera!  "), "anightattheopera");
  assert.equal(normalizeAlbumText("Björk"), "bjork");
});

test("puntúa exacto por encima de deluxe", () => {
  const exact = candidate();
  const deluxe = candidate({ id: "deluxe", name: "Nevermind (Deluxe Edition)" });

  assert.equal(scoreAlbumCandidate(target, exact), 105);
  assert.equal(scoreAlbumCandidate(target, deluxe), 87);
  assert.equal(pickBestAlbumMatch(target, [deluxe, exact])?.candidate.id, "exact");
});

test("rechaza artista distinto, karaoke, tribute, live y single", () => {
  assert.equal(scoreAlbumCandidate(target, candidate({ artists: [{ name: "Karaoke Hits" }] })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Karaoke Version)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Tribute)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ name: "Nevermind (Live)" })), 0);
  assert.equal(scoreAlbumCandidate(target, candidate({ albumType: "single" })), 60);
});

test("el año exacto suma y el año lejano no elimina un match de título", () => {
  assert.equal(scoreAlbumCandidate(target, candidate({ releaseDate: "1992-01-01" })), 100);
  assert.equal(scoreAlbumCandidate(target, candidate({ releaseDate: "1995-01-01" })), 95);
});

test("devuelve null si no hay match suficiente o hay empate", () => {
  assert.equal(pickBestAlbumMatch(target, [candidate({ name: "Something Else" })]), null);
  assert.equal(
    pickBestAlbumMatch(target, [candidate({ id: "a" }), candidate({ id: "b" })]),
    null,
  );
});

test("tolera diferencias de puntuación en G N' R Lies", () => {
  const gnr = { name: "GNR Lies", bandName: "Guns N' Roses", year: 1988 };
  const spotify = candidate({
    id: "gnr",
    name: "G N' R Lies",
    releaseDate: "1988-11-29",
    artists: [{ name: "Guns N' Roses" }],
  });
  assert.equal(pickBestAlbumMatch(gnr, [spotify])?.candidate.id, "gnr");
});
```

- [ ] **Step 2: Ejecutar el test y ver que falla**

Run: `npx tsx --test src/lib/spotify-match.test.ts`
Expected: FAIL con `Cannot find module './spotify-match'`.

- [ ] **Step 3: Implementar `src/lib/spotify-match.ts`**

Reglas exactas:

- `normalizeAlbumText`: `normalize("NFD")`, quitar `[\u0300-\u036f]`, minúsculas, quitar todo lo que no sea `[a-z0-9]`.
- `scoreAlbumCandidate` devuelve `0` si el artista normalizado no coincide exactamente con `target.bandName` (comparar contra cualquier artista del array) o si el título no coincide en nada.
- Título: exacto `+50`; el candidato empieza por el target `+35`; lo contiene `+20`.
- Año: exacto `+10`; diferencia 1 `+5`; diferencia 2 `+2`.
- Tipo: `album` `+5`; `compilation` `-5`; `single` `-40`.
- Título sospechoso (contiene como palabra `karaoke`, `tribute`, `instrumental`, `cover`, `live` o `remix`): devolver `0`.
- Palabras de edición (`deluxe`, `remaster`, `remastered`, `anniversary`, `edition`): si el título contiene al menos una, `-3` en total (no por palabra), sin bajar de `0`.
- `pickBestAlbumMatch`: ordenar por score descendente, descartar `< 70`; si el segundo está a menos de 10 puntos del primero, devolver `null`; si no, `{ candidate, score }`.

- [ ] **Step 4: Ejecutar el test y ver que pasa**

Run: `npx tsx --test src/lib/spotify-match.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 5: Añadir el test al script global**

En `package.json`, añadir `src/lib/spotify-match.test.ts` a la lista del script `test`. Ejecutar:

Run: `npm test`
Expected: PASS de todos los tests existentes y del nuevo.

- [ ] **Step 6: Commit**

```bash
git add src/lib/spotify-match.ts src/lib/spotify-match.test.ts package.json
git commit -m "feat: add Spotify album matching heuristics"
```

---

### Task 2: Script de descarga, overrides y variables de entorno

**Files:**
- Create: `scripts/fetch-spotify-covers.ts`
- Create: `scripts/spotify-overrides.json`
- Modify: `.env.example`
- Modify: `package.json` (script `covers:spotify`)

**Interfaces:**
- Consumes: `normalizeAlbumText`, `pickBestAlbumMatch`, `scoreAlbumCandidate`, `SpotifyAlbumCandidate` de `src/lib/spotify-match.ts`; `processAlbumCover` y `sniffImageMime` de `src/lib/album-cover.ts`; `db`, `albums`, `bands`.
- Produces: script ejecutable por CLI. No exporta módulos.

**Comportamiento exacto:**

- Flags: `--dry-run`, `--force`, `--only=<band-slug>/<album-slug>`, `--help`.
- Carga `.env` y luego `.env.local` (override) antes de importar `../src/db`, con `import()` dinámico dentro de `main()`.
- Exige `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET`; si falta una, imprime `SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET must be set in .env` y sale con código 1 sin tocar la base.
- Token: `POST https://accounts.spotify.com/api/token`, `grant_type=client_credentials`, `Authorization: Basic base64(id:secret)`. Cachea hasta `expires_in`.
- Búsqueda: `GET https://api.spotify.com/v1/search?type=album&limit=10&market=US&q=...` con `album:"<nombre>" artist:"<banda>"`; si devuelve 0, reintenta con `album:"<nombre>"`.
- Mapea `albums.items` a `SpotifyAlbumCandidate` (`album_type` → `albumType`, etc.).
- Overrides: `scripts/spotify-overrides.json` con forma `{ "<band-slug>/<album-slug>": "https://open.spotify.com/album/<id>" }`. Si hay valor, extrae el id y llama `GET /v1/albums/<id>`; ese álbum es el candidato único (score `100`).
- Selección: albumes con `cover_mime IS NULL` salvo `--force`. Con `--only`, filtra por `band.slug/album.slug`.
- Descarga `images[0].url` con `User-Agent: storiesbehindsongs-spotify-covers/1.0`, timeout 15 s, 3 intentos. Rechaza `Content-Length` > 2 MiB, firma desconocida o dimensiones < 300×300.
- Procesa con `processAlbumCover` y actualiza:
  ```ts
  { coverData: processed.data, coverMime: processed.mime, coverPath: "", updatedAt: new Date() }
  ```
  en `albums` por `id`.
- `429`: espera `Retry-After` (o 1 s) y reintenta; `401`: renueva el token una vez.
- Informe final con líneas `SAVE`, `REPLACE`, `SKIP`, `MISS`, `AMBIGUOUS`, `ERROR` y un resumen. `--dry-run` usa las mismas líneas pero sin descargar ni escribir.
- Código de salida 0 si el proceso termina; 1 solo por credenciales, base de datos o argumentos inválidos.

- [ ] **Step 1: Crear `scripts/spotify-overrides.json`**

```json
{}
```

- [ ] **Step 2: Añadir las variables a `.env.example`**

Junto a `ALBUM_ADMIN_*`, añadir:

```bash
# Spotify Web API (Client Credentials) — solo para scripts/fetch-spotify-covers.ts
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
```

- [ ] **Step 3: Implementar `scripts/fetch-spotify-covers.ts`**

Seguir el comportamiento exacto de arriba. Reutilizar `sleep` con `setTimeout` como en `scripts/fetch-assets.ts`. No escribir bytes si el procesamiento falla.

- [ ] **Step 4: Añadir el comando a `package.json`**

```json
"covers:spotify": "tsx scripts/fetch-spotify-covers.ts"
```

- [ ] **Step 5: Verificar tipos y el camino sin credenciales**

Run:
```bash
npx tsc --noEmit
SPOTIFY_CLIENT_ID= SPOTIFY_CLIENT_SECRET= npx tsx scripts/fetch-spotify-covers.ts --dry-run
npx tsx -e 'import { sniffImageMime } from "./src/lib/album-cover"; console.log(sniffImageMime(Buffer.from("<html>not an image</html>")));'
```
Expected: `tsc` sin errores; el script sale con código 1 y el mensaje de credenciales, sin consultar la base; la última línea imprime `null` (el script rechazará HTML/SVG disfrazado).

- [ ] **Step 6: Commit**

```bash
git add scripts/fetch-spotify-covers.ts scripts/spotify-overrides.json .env.example package.json
git commit -m "feat: fetch album covers from Spotify"
```

---

### Task 3: Documentación operativa

**Files:**
- Create: `docs/operacion/03-portadas-spotify.md`
- Modify: `docs/README.md`

**Interfaces:**
- Consumes: los comandos y flags de la Task 2.
- Produces: runbook para crear la app, ejecutar y revisar.

- [ ] **Step 1: Crear `docs/operacion/03-portadas-spotify.md`**

Encabezado:
```md
# Portadas de álbum desde Spotify

> **Estado:** Vigente
> **Última actualización:** 2026-12-03
> **Responsable:** Desarrollo web
```

Secciones obligatorias:

- **Contexto:** las portadas viven en `albums.cover_data`; el formulario sigue siendo la vía manual.
- **Alta de la app de Spotify:** pasos del dashboard, redirect URI `http://127.0.0.1:3000/callback`, Web API, copiar Client ID/Secret a `.env`.
- **Variables:** `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`; no se commitean.
- **Uso:** `npm run covers:spotify -- --dry-run`, `--force`, `--only=queen/hot-space`.
- **Cómo empareja:** reglas de puntuación y umbral; qué significa `AMBIGUOUS`.
- **Overrides:** formato de `scripts/spotify-overrides.json` y ejemplo con
  `"michael-jackson/we-are-the-world-u-s-a-for-africa"`.
- **Verificación:** `npm test`, `npx tsc --noEmit`, consulta de `cover_mime`, y `curl -s -o /dev/null -w "%{http_code} %{content_type}" http://localhost:3000/media/albums/<id>/cover/` esperando `200 image/webp`.
- **Límites y derechos:** 640 px de origen, 2 MiB de entrada, WebP final; el script no cambia la licencia del arte (ver `specs/18-contenido-editorial-seo.md`).

- [ ] **Step 2: Enlazar el runbook en `docs/README.md`**

Añadir a la lista **Documentos**:

```md
- [operacion/03-portadas-spotify.md](operacion/03-portadas-spotify.md)
```

Y en el bullet **Álbumes**, añadir la frase: `Las portadas faltantes se pueden rellenar desde Spotify con [operacion/03-portadas-spotify.md](operacion/03-portadas-spotify.md).`

- [ ] **Step 3: Verificar**

Run: `npm test && npx tsc --noEmit`
Expected: PASS y sin errores.

- [ ] **Step 4: Commit**

```bash
git add docs/operacion/03-portadas-spotify.md docs/README.md \
  docs/superpowers/specs/2026-12-03-spotify-covers-design.md \
  docs/superpowers/plans/2026-12-03-spotify-covers.md
git commit -m "docs: add Spotify covers runbook"
```

---

### Task 4: Dry-run, revisión y ejecución real

**Prerrequisito:** `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET` definidos en `.env`.

**Files:** ninguno de código; solo datos en Postgres y, si cambian los conteos, `docs/README.md`.

- [ ] **Step 1: Dry-run de las portadas faltantes**

Run:
```bash
set -a; source .env; set +a
npx tsx scripts/fetch-spotify-covers.ts --dry-run
```
Expected: 4 líneas `SAVE` para `michael-jackson/dangerous`, `nirvana/in-utero`, `queen/hot-space` y `the-rolling-stones/beggars-banquet`, con artista y año correctos; 28 `SKIP`.

- [ ] **Step 2: Revisar los 32 emparejamientos antes de reemplazar**

Run: `npx tsx scripts/fetch-spotify-covers.ts --dry-run --force`
Expected: 32 `SAVE`/`REPLACE`; ninguna línea `AMBIGUOUS` ni `MISS` salvo la excepción conocida de *We Are the World* (que debe resolverse con override o quedarse fuera).

- [ ] **Step 3: Enseñar la tabla al usuario y esperar confirmación**

No ejecutar el paso 4 hasta que el usuario apruebe los 4 (o los 32 con `--force`).

- [ ] **Step 4: Ejecución real de las 4 faltantes**

Run: `npx tsx scripts/fetch-spotify-covers.ts`
Expected: `4` guardadas, `28` omitidas, `0` errores.

- [ ] **Step 5: Verificar en base y en HTTP**

Run:
```bash
set -a; source .env; set +a
npx tsx -e '
import { db } from "./src/db";
import { albums } from "./src/db/schema";
import { isNull } from "drizzle-orm";
(async () => {
  const missing = await db.select({ id: albums.id }).from(albums).where(isNull(albums.coverData));
  console.log(`sin portada: ${missing.length}`);
  process.exit(0);
})();
'
```
Expected: `sin portada: 0`.

Luego, con `npm run dev` activo:
```bash
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" "http://localhost:3000/media/albums/<id>/cover/"
```
Expected: `200 image/webp` para cada id nuevo.

- [ ] **Step 6: Actualizar conteos si hace falta y commit**

Si `docs/README.md` decía 27 portadas, actualizar a los conteos reales (32/0). Commit:

```bash
git add docs/README.md
git commit -m "docs: update album cover counts"
```
