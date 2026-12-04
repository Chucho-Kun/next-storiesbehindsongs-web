# Portadas automáticas desde Deezer — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Sustituir Spotify por Deezer como fuente de portadas, sin credenciales, manteniendo el emparejamiento, el pipeline WebP, el backup y el restore.

**Architecture:** `src/lib/album-match.ts` sigue siendo puro (normaliza y puntúa). `scripts/fetch-album-covers.ts` resuelve banda → artista → álbumes de Deezer, filtra y puntúa localmente, descarga `cover_xl` (1000×1000), la procesa y actualiza `albums`. `scripts/album-overrides.json` fija excepciones.

**Tech Stack:** TypeScript, `tsx`, `node:test`, Drizzle + PostgreSQL, `sharp`, Deezer public API.

**Spec:** `docs/superpowers/specs/2026-12-03-deezer-covers-design.md` y `specs/implementados/19-portadas-album-automaticas.md`.

## Global Constraints

- Deezer no pide credenciales. No se añaden variables de entorno nuevas; se eliminan `SPOTIFY_CLIENT_ID`/`SPOTIFY_CLIENT_SECRET`.
- Toda imagen pasa por `processAlbumCover` (máx. 1200 px, WebP 82/75, 1 MiB).
- No se toca el esquema, la UI, el formulario ni `src/app/`.
- Consola y docs en español; nombres de código y commits en inglés.
- El árbol tiene cambios concurrentes del usuario: no usar `git add -A` ni `git add .`; no revertir `author`, `legacy-redirects`, specs movidas ni docs ajenos.
- `--dry-run` no descarga, no hace backup y no escribe. La ejecución real espera revisión humana del dry-run.
- Se conservan las 4 portadas de 1000/1200 px.

## Review Focus

- Artista homónimo en Deezer (*Nirvana Meditation School*): el artista debe coincidir normalizado exacto o el álbum se reporta `MISS`.
- Deezer casi no tiene la edición original: el desempate por título limpio debe resolver *Nevermind* y *Physical Graffiti* sin `AMBIGUOUS`.
- Respuesta que no es imagen, pesa más de 2 MiB o mide menos de 300×300: no debe reemplazar una portada existente.
- Banda con más de 100 álbumes (The Rolling Stones, 126): hay que seguir el campo `next` para no perder el objetivo.
- `--restore` con un archivo ausente o corrupto: `ERROR` por fila y el resto se restaura, sin pedir credenciales.

---

### Task 1: Módulo de emparejamiento genérico y desempates de Deezer

**Files:**
- Rename: `src/lib/spotify-match.ts` → `src/lib/album-match.ts`
- Rename: `src/lib/spotify-match.test.ts` → `src/lib/album-match.test.ts`
- Modify: `package.json` (script `test`)

**Interfaces:**
- Consumes: nada.
- Produces:
  ```ts
  export type AlbumCandidate = {
    id: string;
    name: string;
    albumType: "album" | "single" | "compilation";
    releaseDate: string; // "1991" o "1991-09-24"; "" si no se conoce
    artists: { name: string }[];
    images: { url: string; width: number; height: number }[];
  };
  export type AlbumTarget = { name: string; bandName: string; year: number };
  export type AlbumMatch = { candidate: AlbumCandidate; score: number };
  export function normalizeAlbumText(value: string): string;
  export function scoreAlbumCandidate(target: AlbumTarget, candidate: AlbumCandidate): number;
  export function pickBestAlbumMatch(target: AlbumTarget, candidates: AlbumCandidate[]): AlbumMatch | null;
  ```

- [x] **Step 1: Renombrar archivos y tipos**

Mover `spotify-match.ts` y su test a `album-match.ts`/`album-match.test.ts`; renombrar `SpotifyAlbumCandidate` a `AlbumCandidate`. Actualizar imports.

- [x] **Step 2: Escribir los tests nuevos (fallan)**

Añadir en `album-match.test.ts`:

```ts
test("trata mix como palabra de edición", () => {
  const letItBe = { name: "Let It Be", bandName: "The Beatles", year: 1970 };
  assert.equal(
    scoreAlbumCandidate(letItBe, candidate({
      name: "Let It Be (2021 Mix)",
      releaseDate: "2021-10-15",
      artists: [{ name: "The Beatles" }],
    })),
    77,
  );
});

test("desempata por menos palabras de edición y título más corto", () => {
  const remastered = candidate({ id: "remastered", name: "Nevermind (Remastered)" });
  const deluxe = candidate({ id: "deluxe", name: "Nevermind (Deluxe Edition)" });
  assert.equal(pickBestAlbumMatch(target, [deluxe, remastered])?.candidate.id, "remastered");

  const graffiti = { name: "Physical Graffiti", bandName: "Led Zeppelin", year: 1975 };
  const plain = candidate({
    id: "plain",
    name: "Physical Graffiti (Remaster)",
    releaseDate: "1975-02-24",
    artists: [{ name: "Led Zeppelin" }],
  });
  const dated = candidate({
    id: "dated",
    name: "Physical Graffiti (1994 Remaster)",
    releaseDate: "1975-02-24",
    artists: [{ name: "Led Zeppelin" }],
  });
  assert.equal(pickBestAlbumMatch(graffiti, [dated, plain])?.candidate.id, "plain");
});
```

- [x] **Step 3: Ejecutar y ver fallar**

Run: `npx tsx --test src/lib/album-match.test.ts`
Expected: FAIL por `mix` sin penalizar y por el empate sin resolver.

- [x] **Step 4: Implementar los desempates**

En `album-match.ts`:

- Añadir `"mix"` a `EDITION_WORDS`.
- En `compareTied`, tras `typeRank`: comparar el número de palabras de edición
  (`titleWords` intersección `EDITION_WORDS`); menos gana. Luego, longitud de
  `normalizeAlbumText(title)`; más corto gana. Luego `0`.

- [x] **Step 5: Pasar el test y actualizar `package.json`**

Run: `npx tsx --test src/lib/album-match.test.ts`
Expected: PASS.
Sustituir `src/lib/spotify-match.test.ts` por `src/lib/album-match.test.ts` en el script `test`.

- [x] **Step 6: Verificar la suite**

Run: `npm test`
Expected: PASS de todo (39+).

---

### Task 2: Script de Deezer, overrides y limpieza de Spotify

**Files:**
- Rename: `scripts/fetch-spotify-covers.ts` → `scripts/fetch-album-covers.ts`
- Rename: `scripts/spotify-overrides.json` → `scripts/album-overrides.json`
- Modify: `.env.example`, `package.json`

**Interfaces:**
- Consumes: `AlbumCandidate`, `AlbumTarget`, `pickBestAlbumMatch` de `src/lib/album-match.ts`; `processAlbumCover`, `sniffImageMime`, `MAX_INPUT_BYTES`; `db`, `albums`, `bands`.
- Produces: CLI `npm run covers:fetch` con los mismos flags y líneas de informe.

- [x] **Step 1: Adaptar el JSON de overrides**

```json
{
  "michael-jackson/we-are-the-world-u-s-a-for-africa": "https://www.deezer.com/album/1017305"
}
```

- [x] **Step 2: Reescribir la capa Deezer del script**

En `fetch-album-covers.ts`:

- Eliminar token, Basic Auth, `SPOTIFY_*` y la comprobación de credenciales.
- `fetchJson<T>(url)` con timeout 15 s, `429` → `Retry-After` o 1 s, y error
  con el mensaje de Deezer.
- `searchArtistId(bandName): Promise<string | null>`: `/search/artist?q=`, elige
  `normalizeAlbumText(name) === normalizeAlbumText(bandName)`.
- `listArtistAlbums(artistId): Promise<AlbumCandidate[]>`: `/artist/{id}/albums?limit=100`,
  seguir `next` (máx. 5 páginas) y mapear con `mapDeezerAlbum`.
- `mapDeezerAlbum(raw)`: `record_type` → `album` | `single` (`single`/`ep`) |
  `compilation` (`compile`/`compilation`); `release_date` tal cual; `cover_xl`
  como única imagen 1000×1000.
- `searchAlbums(query)`: respaldo `/search/album?q=<título> <banda>&limit=10`;
  los resultados no traen `release_date`, se usa `""`.
- Caché por banda: `{ artistId, albums }` para no repetir búsquedas.
- Override: aceptar URL `/album/{id}` o id numérico; `getAlbum(id)` a
  `/album/{id}` y score 100.
- Informe con `https://www.deezer.com/album/${id}`.
- Renombrar el backup a `album-covers-YYYYMMDD-HHMMSS`.
- Mantener sin cambios: selección, `--dry-run`, `--replace-below`, `--force`,
  `--only`, `--restore`, validación, `processAlbumCover`, manifest y resumen.

- [x] **Step 3: Limpiar variables y comandos**

- `.env.example`: borrar el bloque de Spotify.
- `package.json`: `"covers:fetch": "tsx scripts/fetch-album-covers.ts"` y quitar
  `covers:spotify`.
- Borrar `scripts/fetch-spotify-covers.ts` y `scripts/spotify-overrides.json`.

- [x] **Step 4: Verificar tipos y caminos sin red**

Run: `npx tsc --noEmit`
Expected: sin errores.

Run:
```bash
npx tsx scripts/fetch-album-covers.ts --help
npx tsx scripts/fetch-album-covers.ts --restore=/tmp/no-existe
```
Expected: `--help` con código 0; `--restore` falla por manifest ausente, sin
mencionar credenciales.

---

### Task 3: Documentación, runbook y spec

**Files:**
- Rename: `docs/operacion/03-portadas-spotify.md` → `docs/operacion/03-portadas-album.md`
- Rename: `specs/19-portadas-album-desde-spotify.md` → `specs/19-portadas-album-automaticas.md`
- Modify: `docs/README.md`, `specs/18-contenido-editorial-seo.md`, `CLAUDE.md`

- [x] **Step 1: Reescribir el runbook para Deezer**

Documentar: por qué se descartó Spotify (Premium desde feb-2026), flujo
artista→álbumes, 1000×1000, comandos (`covers:fetch`, `--dry-run`,
`--replace-below=640`, `--force`, `--only`, `--restore`), overrides de Deezer,
backup/restore, verificación, límites y derechos.

- [x] **Step 2: Enlazar y corregir conteos**

En `docs/README.md`: enlace al runbook nuevo. Mantener 28/4 hasta la ejecución
real; tras ejecutar, 32 portadas / 0 placeholders / 24 mejoradas / 4 conservadas.

- [x] **Step 3: Enmendar la SPEC 19 y la SPEC 18**

- SPEC 19: título y objetivo con Deezer; sección “Cambio de proveedor
  (2026-12-03)” que explica el bloqueo de Premium, el flujo Deezer y las
  portadas de 1000×1000; comandos y archivos nuevos.
- SPEC 18: cambiar “arte oficial de Spotify” por “arte oficial de Deezer” y
  mantener la nota de las 24 mejoradas.

- [x] **Step 4: Actualizar `CLAUDE.md`**

Bloque de estado con Deezer, sin credenciales, comandos nuevos y ejecución
pendiente de revisión del dry-run.

- [x] **Step 5: Verificar**

Run: `npm test && npx tsc --noEmit && npm run lint`
Expected: PASS y 0 errores.

---

### Task 4: Dry-run, revisión y ejecución

- [x] **Step 1: Dry-run de las 28**

```bash
npm run covers:fetch -- --replace-below=640 --dry-run
```

Expected: 4 `SAVE` + 24 `REPLACE` + 4 `SKIP (>=640)`, con URLs de Deezer
correctas y *We Are the World* por override.

- [x] **Step 2: Revisión humana**

Enseñar la tabla al usuario y esperar aprobación antes de escribir.

- [x] **Step 3: Ejecución real**

```bash
npm run covers:fetch -- --replace-below=640
```

Expected: 28 guardadas, 4 omitidas, 0 errores; backup con 24 archivos.

- [x] **Step 4: Verificar base y HTTP**

- `select count(*) from albums where cover_mime is null` → `0`.
- Las 28 nuevas miden 1000×1000; las 4 de GNR siguen en 1000/1200.
- `/media/albums/{id}/cover/` → 200, `image/webp`, `nosniff`, caché inmutable.
- Actualizar `docs/README.md` a 32/0 y cerrar la SPEC 19.

- [x] **Step 5: Verificación final**

Run: `npm test && npx tsc --noEmit && npm run lint && npm run build`
Expected: sin errores.
