# Páginas de álbum, portadas locales y formulario de administración — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que "Listen Full Album" enlace a páginas internas `/albums/[band]/[album]/` con portadas WebP guardadas en Postgres, y añadir un formulario `noindex, nofollow` protegido con Basic Auth para crear y editar álbumes.

**Architecture:** El esquema `albums` gana `slug`, `context`, `cover_data` (`bytea`), `cover_mime` y `updated_at`; las portadas se procesan con `sharp` y se sirven desde una route handler versionada. Las páginas públicas son ISR de 60 s; la administración usa una página servidor, un formulario cliente y `POST /api/admin/albums/` con validación, transacción y CSRF, protegida por `src/proxy.ts`.

**Tech Stack:** Next.js 16 (App Router, proxy, route handlers), React 19, Drizzle ORM + PostgreSQL (Railway), Tailwind 4, `sharp`, `node:test` + `tsx`.

**Spec:** `specs/14-paginas-album-portadas-locales-admin.md`

## Global Constraints

- Todo el texto visible nuevo va en inglés; el formulario no se traduce ni se indexa.
- `trailingSlash: true` ya está activo: todas las rutas y enlaces internos terminan en `/`.
- Ninguna consulta de listado selecciona `cover_data`; solo `GET /media/albums/[id]/cover/` lee los bytes.
- `cover_path` nunca se renderiza; la portada pública se deriva solo de `cover_mime`/`updated_at`.
- Basic Auth: `ALBUM_ADMIN_USER` y `ALBUM_ADMIN_PASSWORD`; si falta cualquiera → `503` (fail closed).
- CSRF en escritura: `X-Admin-Request: 1` y `Origin` same-origin; ambos antes de leer el cuerpo.
- Límites: 10 filas por envío, 8 portadas nuevas/reemplazadas, 2 MiB por archivo de entrada, 1 MiB por WebP resultante, `Content-Length` > 20 MB → `413`.
- Portadas procesadas: `rotate()`, máx. 1200×1200 `inside` sin ampliar, WebP calidad 82 (reintento a 75), sin metadata.
- Slugs inmutables al editar; únicos por banda; fallback TypeScript `"album"`, fallback SQL `album-{id}`.
- `revalidatePath` tras guardar: `/bands/{bandSlug}/`, `/albums/{bandSlug}/{albumSlug}/` de cada fila y `/sitemap.xml`.
- No se crean filas para los 13 álbumes de `stories.album` que no están en `albums`.

## Review Focus

- **Archivo que no es una imagen** (HTML/SVG con extensión `.png`) subido al formulario: el servidor debe rechazarlo por firma de bytes y MIME, no solo por `Content-Type`, y no debe escribir ninguna fila.
- **Petición cross-site con Basic Auth** (formulario externo que hace POST a `/api/admin/albums/`): sin `X-Admin-Request` y con `Origin` ajeno debe responder `403` antes de leer el cuerpo.
- **Fila existente con URL legacy inválida** guardada sin tocar la URL: debe aceptarse y conservar el valor; si el usuario la cambia, debe exigirse un id válido.
- **Envío parcialmente válido** (fila 1 válida, fila 3 inválida): no debe escribirse ninguna fila; la transacción cubre todo el envío.
- **Álbum sin portada local** (`cover_mime IS NULL`): `AlbumCover` debe mostrar el recuadro con el nombre, sin pedir ninguna URL remota, y `/media/albums/{id}/cover/` debe responder `404`.

---

### Task 1: Esquema `albums` y migración `0003_album_pages`

**Files:**
- Modify: `src/db/schema.ts:31-48`
- Create: `drizzle/0003_album_pages.sql` (generado con `drizzle-kit` y editado)
- Modify: `drizzle/meta/_journal.json` (tag del nuevo entry)

**Interfaces:**
- Consumes: nada.
- Produces: columnas `albums.slug`, `albums.context`, `albums.coverData`, `albums.coverMime`, `albums.updatedAt`; `albums.legacyId` nullable; constraints `albums_band_slug_unique`, `albums_band_name_idx`.

- [ ] **Step 1: Actualizar el esquema Drizzle**

En `src/db/schema.ts`, añadir `customType` para `bytea` y el nuevo shape de `albums`:

```ts
import { customType } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});
```

`albums` pasa a:

```ts
export const albums = pgTable(
  "albums",
  {
    id: serial("id").primaryKey(),
    legacyId: integer("legacy_id").unique(),
    bandId: integer("band_id").notNull().references(() => bands.id),
    slug: varchar("slug", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    releaseDate: date("release_date").notNull(),
    context: text("context").notNull().default(""),
    coverPath: text("cover_path").notNull().default(""),
    coverData: bytea("cover_data"),
    coverMime: varchar("cover_mime", { length: 64 }),
    url: text("url").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("albums_band_slug_unique").on(table.bandId, table.slug),
    index("albums_band_name_idx").on(table.bandId, table.name),
    index("albums_band_id_idx").on(table.bandId),
  ],
);
```

- [ ] **Step 2: Generar la migración con Drizzle**

Run: `npx drizzle-kit generate`
Expected: crea `drizzle/0003_*.sql` con `ALTER TABLE` y los índices. Renombrar el archivo a `drizzle/0003_album_pages.sql` y actualizar su `tag` en `drizzle/meta/_journal.json`.

- [ ] **Step 3: Editar el SQL para añadir el backfill**

El SQL debe, en este orden, dentro de `drizzle/0003_album_pages.sql`:
1. añadir columnas con `slug` nullable, `legacy_id` sin `NOT NULL`, `cover_path` con `DEFAULT ''`;
2. rellenar `slug` con la regla SQL (minúsculas, quitar apóstrofes, no-`[a-z0-9]`→`-`, colapsar y recortar, fallback `album-{id}`, desempate con `row_number()` por `(band_id, slug)` produciendo `-2`, `-3`, …);
3. `ALTER COLUMN slug SET NOT NULL`;
4. crear `albums_band_slug_unique` y `albums_band_name_idx` (conservar `albums_band_id_idx`).

El backfill usa un CTE que calcula `base_slug` y luego:

```sql
WITH base AS (
  SELECT id, band_id,
    COALESCE(NULLIF(trim(both '-' from regexp_replace(
      regexp_replace(replace(lower(name), '''', ''), '[^a-z0-9]+', '-', 'g')
    , '-+', '-', 'g')), ''), 'album-' || id) AS base_slug
  FROM albums
), ranked AS (
  SELECT id, base_slug,
    row_number() OVER (PARTITION BY band_id, base_slug ORDER BY id) AS rn
  FROM base
)
UPDATE albums a
SET slug = CASE WHEN r.rn = 1 THEN r.base_slug ELSE r.base_slug || '-' || r.rn END
FROM ranked r WHERE r.id = a.id;
```

- [ ] **Step 4: Aplicar la migración**

Run: `npx drizzle-kit migrate`
Expected: aplica sin error y `npx drizzle-kit generate` siguiente dice que no hay cambios.

- [ ] **Step 5: Verificar el estado de la base**

Run:
```bash
set -a; source .env; set +a; npx tsx -e "import {db} from './src/db'; import {sql} from 'drizzle-orm'; db.execute(sql\`select count(*) filter (where slug <> '') as con_slug, count(distinct (band_id, slug)) as unicos, count(*) as total from albums\`).then(r=>{console.log(r.rows);process.exit(0)})"
```
Expected: `con_slug = 32`, `unicos = 32`, `total = 32`. Insertar un álbum sin `legacy_id` en una transacción de prueba que termine en `ROLLBACK` no debe violar el constraint.

- [ ] **Step 6: Commit**

```bash
git add src/db/schema.ts drizzle/
git commit -m "feat: album slug, context, local cover columns and migration"
```

---

### Task 2: Helpers `albumSlugify` y YouTube, con tests

**Files:**
- Create: `src/lib/album-slug.ts`
- Create: `src/lib/youtube.ts`
- Create: `src/lib/album-slug.test.ts`
- Create: `src/lib/youtube.test.ts`
- Modify: `package.json` (script `test`)

**Interfaces:**
- Consumes: nada.
- Produces:
  - `albumSlugify(name: string): string`
  - `parseYouTubeId(url: string): string | null`
  - `normalizeYouTubeUrl(url: string): string | null`
  - `normalizeLegacyYouTubeUrl(url: string): string | null`

- [ ] **Step 1: Escribir los tests que fallan**

`src/lib/album-slug.test.ts`:

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { albumSlugify } from "./album-slug";

test("lowercases and hyphenates", () => {
  assert.equal(albumSlugify("Nevermind"), "nevermind");
  assert.equal(albumSlugify("The Wall"), "the-wall");
});

test("removes apostrophes and normalizes accents", () => {
  assert.equal(albumSlugify("Guns N' Roses"), "guns-n-roses");
  assert.equal(albumSlugify("Björk Guðmundsdóttir"), "bjork-gudmundsdottir");
});

test("collapses separators and trims", () => {
  assert.equal(albumSlugify("  ...OK Computer!!! "), "ok-computer");
});

test("falls back to album and caps at 80 chars", () => {
  assert.equal(albumSlugify("   "), "album");
  assert.equal(albumSlugify("!"), "album");
  assert.equal(albumSlugify("a".repeat(100)).length, 80);
});
```

`src/lib/youtube.test.ts`:

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeLegacyYouTubeUrl,
  normalizeYouTubeUrl,
  parseYouTubeId,
} from "./youtube";

const ID = "7NXz2sy6h40";

test("parses every supported YouTube URL shape", () => {
  for (const url of [
    `https://www.youtube.com/watch?v=${ID}&t=10`,
    `https://youtube.com/watch?v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}`,
  ]) {
    assert.equal(parseYouTubeId(url), ID, url);
  }
});

test("rejects playlists, foreign hosts and short ids", () => {
  assert.equal(parseYouTubeId("https://www.youtube.com/playlist?list=PL123"), null);
  assert.equal(parseYouTubeId(`https://vimeo.com/${ID}`), null);
  assert.equal(parseYouTubeId("https://www.youtube.com/watch?v=abc"), null);
  assert.equal(parseYouTubeId("not a url"), null);
  assert.equal(parseYouTubeId(""), null);
});

test("normalizes to watch?v=", () => {
  assert.equal(normalizeYouTubeUrl(`https://youtu.be/${ID}`), `https://www.youtube.com/watch?v=${ID}`);
  assert.equal(normalizeYouTubeUrl("https://example.com/x"), null);
});

test("extracts the last 11-char path segment from legacy URLs", () => {
  assert.equal(
    normalizeLegacyYouTubeUrl("https://youtubevideo.blog/read/gal-godonut/VdPdFNptSU0/"),
    "https://www.youtube.com/watch?v=VdPdFNptSU0",
  );
  assert.equal(
    normalizeLegacyYouTubeUrl("https://youtubevideo.blog/read/@thebeatles/Xw8XzYYBp1Y/"),
    "https://www.youtube.com/watch?v=Xw8XzYYBp1Y",
  );
  assert.equal(normalizeLegacyYouTubeUrl("https://youtubevideo.blog/read/index.php"), null);
  assert.equal(
    normalizeLegacyYouTubeUrl(`https://www.youtube.com/watch?v=${ID}`),
    `https://www.youtube.com/watch?v=${ID}`,
  );
});
```

- [ ] **Step 2: Ejecutar y ver los tests fallar**

Run: `npm test`
Expected: FAIL con "Cannot find module './album-slug'" (el script aún no existe o los módulos no existen).

- [ ] **Step 3: Implementar los helpers**

`src/lib/album-slug.ts`:

```ts
/** Slug estable para la URL pública de un álbum. */
export function albumSlugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
  return slug || "album";
}
```

`src/lib/youtube.ts`: allowlist de hosts `youtube.com`, `www.youtube.com`, `m.youtube.com`, `music.youtube.com`, `youtu.be`; `parseYouTubeId` usa `new URL` (prefijando `https://` si falta esquema), acepta `/watch` con `v`, `youtu.be/{id}`, `/shorts/{id}`, `/embed/{id}`, `/live/{id}` y exige `/^[A-Za-z0-9_-]{11}$/`. `normalizeLegacyYouTubeUrl` primero intenta `normalizeYouTubeUrl`; si falla, recorre `pathname.split("/")` desde el final y normaliza el último segmento de 11 caracteres; si no hay, `null`.

- [ ] **Step 4: Añadir el script de test y ejecutarlo**

En `package.json`: `"test": "node --import tsx --test src/lib/album-slug.test.ts src/lib/youtube.test.ts"`.

Run: `npm test`
Expected: todos los tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/album-slug.ts src/lib/album-slug.test.ts src/lib/youtube.ts src/lib/youtube.test.ts package.json
git commit -m "feat: album slug and YouTube URL helpers with tests"
```

---

### Task 3: Basic Auth, proxy, cabeceras y robots

**Files:**
- Create: `src/lib/admin-auth.ts`
- Create: `src/proxy.ts`
- Modify: `next.config.ts`
- Modify: `src/app/robots.ts`

**Interfaces:**
- Consumes: nada.
- Produces: `checkAdminAuth(header: string | null): "ok" | "unauthorized" | "unconfigured"` y `basicAuthChallenge(): Response`.

- [ ] **Step 1: Implementar `src/lib/admin-auth.ts`**

Usa `node:crypto` (`createHash`, `timingSafeEqual`). Compara `sha256("user:password")` proporcionado contra el esperado; longitudes iguales por ser digests. Exporta:

```ts
export function adminCredentials(): { user: string; password: string } | null;
export function isAdminAuthorized(header: string | null): "ok" | "unauthorized" | "unconfigured";
```

`isAdminAuthorized` devuelve `"unconfigured"` si falta `ALBUM_ADMIN_USER` o `ALBUM_ADMIN_PASSWORD`, `"unauthorized"` si no hay `Authorization: Basic …` o no coincide, `"ok"` si coincide.

- [ ] **Step 2: Crear `src/proxy.ts`**

```ts
import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorized } from "./lib/admin-auth";

export function proxy(request: NextRequest) {
  const result = isAdminAuthorized(request.headers.get("authorization"));
  if (result === "ok") return NextResponse.next();
  if (result === "unconfigured") {
    return new NextResponse("Album admin is not configured.", { status: 503 });
  }
  return new NextResponse("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Album admin", charset="UTF-8"' },
  });
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
```

- [ ] **Step 3: Añadir cabeceras y límite de cuerpo en `next.config.ts`**

Dentro de `headers()` añadir:

```ts
{ source: "/admin/:path*", headers: [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
  { key: "Cache-Control", value: "no-store" },
]},
{ source: "/api/admin/:path*", headers: [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
]},
```

y en el objeto de config: `experimental: { proxyClientMaxBodySize: "20mb" }`.

- [ ] **Step 4: Añadir `/admin/` a `robots.ts`**

`disallow: ["/api/", "/search/", "/admin/"]`.

- [ ] **Step 5: Verificar**

Run: `npx tsc --noEmit`
Expected: sin errores.

Con `npm run dev` en segundo plano:
- `curl -i http://localhost:3000/admin/albums/` → `401` + `WWW-Authenticate: Basic realm="Album admin"`.
- `curl -i -u "$ALBUM_ADMIN_USER:$ALBUM_ADMIN_PASSWORD" http://localhost:3000/admin/albums/` → `200` + `X-Robots-Tag`.
- sin variables de entorno → `503`.
- `curl -s http://localhost:3000/robots.txt` contiene `Disallow: /admin/`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/admin-auth.ts src/proxy.ts next.config.ts src/app/robots.ts
git commit -m "feat: basic auth proxy and admin SEO headers"
```

---

### Task 4: Consultas y tipos de álbum

**Files:**
- Modify: `src/db/queries.ts`

**Interfaces:**
- Consumes: Task 1 (columnas), Task 2 (nada directo).
- Produces:
  - `coverUrl(album: { id: number; coverMime: string | null; updatedAt: Date }): string | null`
  - `BandAlbum = { id, slug, name, releaseDate, coverUrl: string | null }`
  - `AlbumDetail`, `AdminAlbum`
  - `getAlbumBySlugs(bandSlug, albumSlug): Promise<AlbumDetail | null>`
  - `getAlbumByBandSlugAndName(bandSlug, name): Promise<{ slug: string } | null>`
  - `getAllAlbumSlugs(): Promise<{ band: string; album: string }[]>`
  - `getAllAlbumsForSitemap(): Promise<{ band: string; album: string; updatedAt: Date }[]>`
  - `getBandOptions(): Promise<{ id: number; slug: string; name: string }[]>`
  - `getAlbumsForAdmin(bandId): Promise<AdminAlbum[]>`

- [ ] **Step 1: Actualizar `getAlbumsByBand`**

Selecciona `id`, `slug`, `name`, `releaseDate`, `coverMime`, `updatedAt`; devuelve `coverUrl` calculado. No selecciona `coverPath`, `url` ni `context`.

- [ ] **Step 2: Añadir tipos y funciones nuevas**

`AlbumDetail` y `AdminAlbum` exactamente como el spec (sección 8). `coverUrl` devuelve `null` si `coverMime` es `null`; si no, `` `/media/albums/${id}/cover/?v=${Math.floor(updatedAt.getTime() / 1000)}` ``.

`getAlbumBySlugs`: join `albums`+`bands`, `and(eq(bands.slug, bandSlug), eq(albums.slug, albumSlug))`, `limit(1)`, mapea `band`.

`getAlbumByBandSlugAndName`: `select({ slug: albums.slug })`, join bands, `and(eq(bands.slug, bandSlug), eq(albums.name, name))`, `orderBy(asc(albums.releaseDate))`, `limit(1)`.

`getAllAlbumSlugs`: join, `orderBy(asc(bands.slug), asc(albums.releaseDate))`, filtra `ne(albums.slug, "")`.

`getAllAlbumsForSitemap`: igual pero devuelve `updatedAt`.

`getBandOptions`: `select({id, slug, name})` de `bands` ordenado por `name`.

`getAlbumsForAdmin`: `where eq(albums.bandId, bandId)` ordenado por `releaseDate`, incluye `context`, `url` y `coverUrl`.

- [ ] **Step 3: Verificar**

Run: `npx tsc --noEmit`
Expected: sin errores.

Run:
```bash
set -a; source .env; set +a; npx tsx -e "import {getAlbumsByBand,getAlbumBySlugs,getAllAlbumSlugs} from './src/db/queries'; (async()=>{const a=await getAlbumsByBand(2); console.log(a.length, a[0]); console.log(await getAlbumBySlugs('nirvana','nevermind')); console.log((await getAllAlbumSlugs()).length); process.exit(0)})()"
```
Expected: 32 slugs en total, `coverUrl` presente o `null`, y `getAlbumBySlugs` devuelve `context: ''` en un álbum legacy.

- [ ] **Step 4: Commit**

```bash
git add src/db/queries.ts
git commit -m "feat: album detail, sitemap and admin queries"
```

---

### Task 5: Ruta de portada `/media/albums/[id]/cover/`

**Files:**
- Create: `src/app/media/albums/[id]/cover/route.ts`

**Interfaces:**
- Consumes: Task 1 (`coverData`, `coverMime`).
- Produces: `GET` handler que responde bytes o `404`.

- [ ] **Step 1: Implementar el route handler**

`params: Promise<{ id: string }>`. Valida `/^\d+$/`; consulta `coverData`, `coverMime`; si no existe o `coverData`/`coverMime` son `null` → `new Response(null, { status: 404 })`. Devuelve `new Response(new Uint8Array(row.coverData), { headers })` con:
`Content-Type`, `Content-Length`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'`, `Content-Disposition: inline`, `Cache-Control: public, max-age=31536000, immutable`.

- [ ] **Step 2: Verificar**

Run: `npm run dev` en segundo plano.
Run: `curl -si http://localhost:3000/media/albums/1/cover/ | head -20` y `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/media/albums/999999/cover/`.
Expected: `200` con `Content-Type: image/webp` cuando hay portada; `404` para id inexistente o sin portada.

- [ ] **Step 3: Commit**

```bash
git add src/app/media/albums/[id]/cover/route.ts
git commit -m "feat: serve album covers from postgres"
```

---

### Task 6: Formulario de administración y `POST /api/admin/albums/`

**Files:**
- Create: `src/lib/album-cover.ts`
- Create: `src/app/admin/albums/page.tsx`
- Create: `src/shared/admin/AlbumForm.tsx`
- Create: `src/app/api/admin/albums/route.ts`

**Interfaces:**
- Consumes: Task 3 (proxy/CSRF headers), Task 4 (`getBandOptions`, `getAlbumsForAdmin`, `AdminAlbum`), Task 2 (`albumSlugify`, `parseYouTubeId`, `normalizeYouTubeUrl`).
- Produces:
  - `processAlbumCover(input: Buffer): Promise<{ data: Buffer; mime: "image/webp" }>` (lanza `Error` si no se puede procesar o supera 1 MiB).
  - `sniffImageMime(input: Buffer): "image/jpeg" | "image/png" | "image/webp" | "image/avif" | null`.

- [ ] **Step 1: Implementar `src/lib/album-cover.ts`**

`sniffImageMime` comprueba firmas: JPEG `ff d8 ff`, PNG `89 50 4e 47`, WebP `RIFF....WEBP`, AVIF `ftyp` en offset 4 con brand `avif`/`avis`.
`processAlbumCover` usa `sharp(input).rotate().resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 82, effort: 4 }).toBuffer()`; si `> 1 * 1024 * 1024` reintenta `quality: 75`; si sigue excediendo lanza `Error("cover too large")`.

- [ ] **Step 2: Implementar `POST /api/admin/albums/`**

Orden: método `POST`; `X-Admin-Request !== "1"` → `403`; `Origin` distinto de `NEXT_PUBLIC_SITE_URL` y del origen de la petición → `403`; `Content-Length` > 20 MB → `413`; `formData()`; `bandId` válido; `albumCount` 1–10; filas `album_{i}_*`; archivos ≤ 8 y ≤ 2 MiB, firma válida; validación completa de todas las filas antes de escribir; `sharp` secuencial; transacción `db.transaction`.

Reglas de fila:
- `name.trim()` 1–255; `year` entero 1900–(año actual+1); `context` ≤ 20 000 con `\r\n`→`\n` y `trim`; `url` como el spec (existente sin cambios puede ser inválida; nueva o modificada exige `parseYouTubeId`).
- Alta: `slug` = `albumSlugify(name)` con sufijos `-2`…`-6`; ante `23505` reintenta; agotado → `409`. `release_date = {year}-01-01`. Portada obligatoria.
- Edición: el álbum debe pertenecer a `bandId`; slug inmutable; `release_date` se conserva si el año no cambia; portada opcional.
- `updated_at = now()` en cada fila guardada.
- `revalidatePath` de banda, álbumes y `/sitemap.xml`.
- Respuestas `200 { saved }`, `400 { error, field? }`, `403`, `409`, `413`, `500 { error: "Internal error" }`, todas con `Cache-Control: no-store`.

- [ ] **Step 3: Implementar `page.tsx` y `AlbumForm.tsx`**

`page.tsx`: `dynamic = "force-dynamic"`, `metadata.robots = { index: false, follow: false, noarchive: true }`, `searchParams` Promise; carga bandas y, si `?band={slug}` coincide, álbumes; muestra `role="status"` "Saved {n} albums." cuando `saved` existe.

`AlbumForm.tsx`: selector de banda dentro de `<form method="get" action="/admin/albums/">`; `fieldset` por álbum con `id` hidden en filas existentes; `name`, `year`, `cover` (preview con `URL.createObjectURL`), `url`, `context` (textarea, `maxLength=20000`); "Add album" hasta 10 filas, "Remove" solo en nuevas, "Save albums" con "Saving…"; validación de cliente; `fetch("/api/admin/albums/", { method: "POST", body: formData, headers: { "X-Admin-Request": "1" } })`; error en `role="alert"` conservando valores; éxito `window.location.assign("/admin/albums/?band=" + bandSlug + "&saved=" + count)`.

- [ ] **Step 4: Verificar**

Run: `npx tsc --noEmit` y `npm run lint`.
Expected: sin errores.

Con el dev server y credenciales:
- crear una banda de prueba + 2 álbumes con portadas generadas con `sharp`; comprobar `200`, `saved.length === 2`, `cover_mime = image/webp`, `cover_data` ≤ 1 MiB, `release_date = {year}-01-01`.
- reenviar los mismos `id` → actualiza, no duplica.
- año inválido / playlist en fila nueva / archivo > 2 MiB / MIME no permitido / > 8 archivos / sin `X-Admin-Request` / `Origin` ajeno → 4xx y sin filas nuevas.
- fila existente con URL legacy sin tocar → guarda; URL modificada inválida → `400`.
- limpiar los datos de prueba al final.

- [ ] **Step 5: Commit**

```bash
git add src/lib/album-cover.ts src/app/admin/albums/page.tsx src/shared/admin/AlbumForm.tsx src/app/api/admin/albums/route.ts
git commit -m "feat: album admin form and write API"
```

---

### Task 7: Página pública de álbum y SEO

**Files:**
- Create: `src/lib/album-seo.ts`
- Create: `src/shared/sections/AlbumDetail.tsx`
- Create: `src/app/albums/[band]/[album]/page.tsx`
- Modify: `src/shared/ui/AlbumCover.tsx`

**Interfaces:**
- Consumes: Task 4 (`getAlbumBySlugs`, `getAllAlbumSlugs`, `AlbumDetail`), Task 2 (`parseYouTubeId`).
- Produces:
  - `albumPath(album: Pick<AlbumDetail, "slug" | "band">): string`
  - `buildAlbumMetadata(album: AlbumDetail): Metadata`
  - `buildAlbumJsonLd(album: AlbumDetail)`, `buildAlbumBreadcrumbJsonLd(album: AlbumDetail)`
  - `AlbumCover({ src, name, sizes }: { src: string | null; name: string; sizes?: string })`

- [ ] **Step 1: Actualizar `AlbumCover`**

Elimina `PLACEHOLDER_MAX_WIDTH` y el `onLoad`; `src` pasa a `string | null`; si `src === null` o `failed`, recuadro neutro; `sizes` opcional con default `"224px"`; `className` `object-contain`.

- [ ] **Step 2: Implementar `album-seo.ts`**

`albumPath` → `/albums/{band.slug}/{album.slug}/`. Metadata: title `{name} by {band.name} ({year}) — Full Album`; description primer párrafo de `context` truncado a 160 con `truncate`, o `{name} by {band.name}, released in {year}. Listen to the full album.`; canonical; Open Graph `type: "music.album"`, `musicians: band.name`, `releaseDate`, imagen de portada si existe. JSON-LD `MusicAlbum` (`name`, `datePublished`, `url`, `description`, `image` absoluta si hay portada, `byArtist` `MusicGroup` con nombre y URL) y `BreadcrumbList` de tres niveles.

- [ ] **Step 3: Implementar `AlbumDetail.tsx`**

Componente servidor. Fondo `#efefef`, contenedor `mx-auto max-w-5xl px-4 py-6 sm:px-8`, `Breadcrumb` Home › Banda › Álbum. Tarjeta blanca con `aspect-square` + `AlbumCover sizes="(min-width: 1024px) 320px, 100vw"`; al lado enlace a la banda, `h1` `translate="no"`, año, "Watch on YouTube" solo si `parseYouTubeId(url)` no es `null`. Bloque "Full Album" con `VideoEmbed` `loading="eager"` o recuadro "This album video is not available yet." Sección "About the album" solo si `context` no vacío, párrafos por `/\n{2,}/`.

- [ ] **Step 4: Implementar la página**

`revalidate = 60`; `generateStaticParams` con `getAllAlbumSlugs`; `getAlbumBySlugs` envuelto en `cache`; `generateMetadata`; `notFound()` si falta; renderiza JSON-LD con `jsonLdString` y `<AlbumDetail>`.

- [ ] **Step 5: Verificar**

Run: `npx tsc --noEmit`.
Run con dev: `/albums/nirvana/nevermind/` → `200`, HTML con canonical, `MusicAlbum`, `BreadcrumbList`, iframe `youtube-nocookie.com/embed/7NXz2sy6h40`; `/albums/nirvana/no-existe/` → `404`; un álbum con `url` inválida muestra el mensaje y no rompe.

- [ ] **Step 6: Commit**

```bash
git add src/lib/album-seo.ts src/shared/sections/AlbumDetail.tsx src/app/albums/[band]/[album]/page.tsx src/shared/ui/AlbumCover.tsx
git commit -m "feat: public album detail page with SEO"
```

---

### Task 8: "Listen Full Album", enlaces entrantes y sitemap

**Files:**
- Modify: `src/shared/sections/AlbumShelf.tsx`
- Modify: `src/app/bands/[band]/page.tsx`
- Modify: `src/shared/sections/StoryHero.tsx`
- Modify: `src/app/read/[band]/[song]/page.tsx`
- Modify: `src/app/sitemap.ts`

**Interfaces:**
- Consumes: Task 4 (`BandAlbum`, `getAlbumByBandSlugAndName`, `getAllAlbumsForSitemap`).
- Produces: `AlbumShelf({ bandSlug, albums })`; `StoryHero` acepta `albumHref?: string | null`; `albumTitle` exportado.

- [ ] **Step 1: Actualizar `AlbumShelf`**

`{ bandSlug: string; albums: BandAlbum[] }`; `<Link href={/albums/${bandSlug}/${album.slug}/}>`; sin `target`/`rel`; `aria-label` `View {name} ({year}) album page`; `aspect-square`; `AlbumCover src={album.coverUrl}`.

- [ ] **Step 2: Pasar `bandSlug` y resolver el álbum en la ficha**

`bands/[band]/page.tsx`: `<AlbumShelf bandSlug={band.slug} albums={albums} />`.
`read/[band]/[song]/page.tsx`: `const album = await getAlbumByBandSlugAndName(story.band.slug, albumTitle(story.album))`; `albumHref={album ? `/albums/${story.band.slug}/${album.slug}/` : null}`.

- [ ] **Step 3: Actualizar `StoryHero`**

Exportar `albumTitle`; nueva prop `albumHref`. Si existe, `<Link href={albumHref}>Listen Full Album</Link>` interno; si no, el `<a>` externo actual de búsqueda de YouTube.

- [ ] **Step 4: Añadir álbumes al sitemap**

`getAllAlbumsForSitemap()` en el `Promise.all`; URLs `${base}/albums/{band}/{album}/`, `lastModified: updatedAt`, `changeFrequency: "monthly"`, `priority: 0.7`; `export const revalidate = 60;`.

- [ ] **Step 5: Verificar**

Run: `npx tsc --noEmit`.
Run con dev: `/bands/nirvana/` → enlaces a `/albums/nirvana/.../` sin `target="_blank"`; `/read/nirvana/...` → "Listen Full Album" interno; una historia con álbum ausente → búsqueda de YouTube; `/sitemap.xml` incluye álbumes y no `/admin/`.

- [ ] **Step 6: Commit**

```bash
git add src/shared/sections/AlbumShelf.tsx src/app/bands/[band]/page.tsx src/shared/sections/StoryHero.tsx src/app/read/[band]/[song]/page.tsx src/app/sitemap.ts
git commit -m "feat: link albums internally and add them to the sitemap"
```

---

### Task 9: Backfill de URLs y portadas, `fetch-band-data` y `sharp`

**Files:**
- Create: `scripts/migrate-albums.ts`
- Modify: `scripts/fetch-band-data.ts`
- Modify: `package.json` (`sharp` en `dependencies`)

**Interfaces:**
- Consumes: Tasks 1, 2, 4; `processAlbumCover`/`sniffImageMime` de Task 6.
- Produces: script idempotente de dos pasadas.

- [ ] **Step 1: Añadir `sharp` a `dependencies`**

`npm install sharp@0.35.4 --save` (debe quedar en `dependencies`, no solo transitivo).

- [ ] **Step 2: Implementar `scripts/migrate-albums.ts`**

Pasada 1 (URLs): para cada álbum, si `parseYouTubeId(url)` da id → normaliza; si no, `normalizeLegacyYouTubeUrl(url)`; si no, extrae de `cover_path` con `/i\.ytimg\.com\/vi\/([A-Za-z0-9_-]{11})\//`; si hay id, actualiza `url` y `updated_at`; si no, lista para corrección manual. Reporta convertidos desde path, desde portada y pendientes.

Pasada 2 (portadas): `where isNull(coverData) and ne(coverPath, "")`; `fetch` con `AbortSignal.timeout(10_000)` y `User-Agent: storiesbehindsongs-album-migration/1.0`; `sharp.metadata()` valida MIME permitido, ≤ 2 MiB y dimensiones > 160×120; procesa con `processAlbumCover`; guarda `coverData`, `coverMime`, `coverPath = ''`, `updatedAt = now()`. 404/410, MIME inválido, dimensiones placeholder o > 2 MiB → `coverPath = ''` y registra. Red/timeout/5xx → conserva `coverPath`.

- [ ] **Step 3: Actualizar `fetch-band-data.ts`**

Al insertar: calcular `slug` con `albumSlugify` y sufijo si ya existe en la banda; `url` = `normalizeYouTubeUrl(album.url) ?? normalizeLegacyYouTubeUrl(album.url) ?? album.url`. En `onConflictDoUpdate` actualizar solo `{ name, releaseDate }`; no tocar `slug`, `url`, `coverData`, `coverMime`, `context`, `legacyId`.

- [ ] **Step 4: Ejecutar y verificar la migración**

Run: `npx tsx scripts/migrate-albums.ts`
Expected: reporta 32 álbumes procesados; las 32 `url` quedan en `https://www.youtube.com/watch?v=...`; ninguna fila con `cover_data` queda con `cover_path <> ''`; los fallos permanentes quedan con `cover_path = ''`.

Run una segunda vez.
Expected: 0 URLs convertidas y 0 portadas procesadas (idempotente).

Run: consulta de conteo (`count(*) filter (where cover_data is not null)`, `pg_size_pretty(sum(octet_length(cover_data)))`).
Expected: 32 con portada (o las que se hayan podido recuperar) y tamaño total en el orden de 1–10 MB, nunca decenas de MB.

- [ ] **Step 5: Commit**

```bash
git add scripts/migrate-albums.ts scripts/fetch-band-data.ts package.json package-lock.json
git commit -m "feat: migrate legacy album urls and covers to local webp"
```

---

### Task 10: Documentación, entorno y cierre

**Files:**
- Modify: `.env.example`
- Create: `docs/operacion/02-formulario-albumes.md`
- Modify: `docs/README.md`
- Modify: `docs/estrategia/01-seo.md`
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: todo lo anterior.
- Produces: documentación operativa y estado de la spec.

- [ ] **Step 1: `.env.example`**

Añadir el bloque de `ALBUM_ADMIN_USER` / `ALBUM_ADMIN_PASSWORD` con el comentario de `503`.

- [ ] **Step 2: Runbook `docs/operacion/02-formulario-albumes.md`**

Cómo entrar, subir portadas, límites, placeholder, ejecutar `migrate-albums`, revisar IDs convertidos, rotar credenciales y verificar que no se hotlinkea YouTube.

- [ ] **Step 3: Actualizar `docs/README.md`, `docs/estrategia/01-seo.md` y `CLAUDE.md`**

Enlace al runbook y estado de SPEC 14; tipo de página `/albums/{band}/{album}/` con `MusicAlbum`, `BreadcrumbList`, canonical y sitemap; bloque de despliegue con conversión de URLs, migración de portadas y variables.

- [ ] **Step 4: Verificación final**

Run: `npm run build`, `npx tsc --noEmit`, `npm run lint`, `npm test`.
Expected: los cuatro terminan sin errores.

Revisión visual a 390, 768, 1024 y 1440 px de `/albums/nirvana/nevermind/`, `/bands/nirvana/` y `/admin/albums/`: sin scroll horizontal; consola sin errores de hidratación; la pestaña Network de `/bands/nirvana/` no solicita `i.ytimg.com` ni `youtubevideo.blog`.

- [ ] **Step 5: Commit**

```bash
git add .env.example docs CLAUDE.md
git commit -m "docs: album pages and admin runbook"
```
