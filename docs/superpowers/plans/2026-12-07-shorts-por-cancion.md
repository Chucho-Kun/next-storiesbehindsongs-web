# Shorts por canción (Michael Jackson) — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar una watch page de YouTube Short en `/videoclip/{banda}/{canción}/`
para las 8 canciones de Michael Jackson, con `VideoObject` completo, enlaces
internos y entrada en el sitemap.

**Architecture:** Se reutiliza `stories.short_id` y se añaden cuatro columnas de
metadata (título, descripción, fecha y duración). Un JSON curado
(`content/shorts/en.json`) alimenta un seed idempotente; la ruta lee la base y
responde 200 (con short), 308 a `/videos/...` (sin short) o 404. La playlist de
YouTube es la fuente editorial, no una dependencia de runtime.

**Tech Stack:** Next.js 16 App Router, React 19, Drizzle ORM/PostgreSQL, Node
test runner, TypeScript. La YouTube Data API se difiere a la fase 2; esta
entrega no usa credenciales de YouTube.

**Spec:** `specs/implementados/24-shorts-por-cancion.md`

## Global Constraints

- Solo Michael Jackson; una página por canción; una canción con varias
  candidatas publica solo la marcada como principal.
- Shorts del canal inglés `UCn2pVT9umoWZ8pZxUcsbwXA`.
- `thumbnailUrl` siempre `https://i.ytimg.com/vi/{id}/hqdefault.jpg`.
- `VideoObject` sin `contentUrl`; `embedUrl` es la fuente.
- `duration` en ISO 8601 y obligatorio en el JSON.
- Cada short lleva `title` limpio (≤100) y `description` curada (40–300);
  `youtubeTitle` es solo referencia.
- El CTA **Read the full story** emite `short_to_story`.
- Sin inventario automático ni `YOUTUBE_API_KEY`: la playlist se revisa a mano
  en esta entrega.
- Sin anuncios, sin canal español, sin sitemap de medios, sin sync en runtime.
- Playlist `PLZhuyGr2t7T8`; We Are the World (`26s6Va_5rqE`) se añade también a
  la playlist para que el inventario futuro lo mantenga.
- No se cambia el `VideoObject` de `/videos/...` ni el contenido de `/read/...`
  (solo se añaden enlaces/botón).

## Review Focus

- Un `short_id` legacy sin metadata no debe abrir página ni romper el build: 308
  a `/videos/...`.
- Re-ejecutar `scripts/seed.ts` no debe borrar `short_id`.
- Un JSON inválido (ID, fecha, duración, duplicado, canción inexistente) debe
  fallar antes de escribir en la base.
- La ruta sin barra final no debe crear bucles de redirección.
- `VideoObject` debe emitir `uploadDate` del short, no la fecha del artículo.

---

### Task 1: Esquema y consultas

**Files:**
- Modify: `src/db/schema.ts:69-100` (tabla `stories`)
- Create: `drizzle/0005_*.sql` (generado)
- Modify: `src/db/queries.ts` (`StoryDetail`, `getStoryBySlugs`,
  `getAllStoriesForSitemap`, nueva `getAllShortSlugs`)

**Interfaces:**
- Produces: `StoryDetail.shortId: string | null`,
  `StoryDetail.shortTitle: string | null`,
  `StoryDetail.shortDescription: string | null`,
  `StoryDetail.shortPublishedAt: Date | null`,
  `StoryDetail.shortDurationSeconds: number | null`.
- Produces: `getAllShortSlugs(): Promise<{ band: string; song: string }[]>`,
  solo con los cinco campos completos.
- Produces: `getAllStoriesForSitemap()` añade `shortId` y `shortPublishedAt`.

- [ ] **Step 1: Añadir las columnas en `src/db/schema.ts`**

```ts
shortId: varchar("short_id", { length: 32 }),
shortTitle: varchar("short_title", { length: 255 }),
shortDescription: text("short_description"),
shortPublishedAt: timestamp("short_published_at", { withTimezone: true }),
shortDurationSeconds: integer("short_duration_seconds"),
```

- [ ] **Step 2: Generar la migración**

Run: `npx drizzle-kit generate`
Expected: nuevo `drizzle/0005_*.sql` con cuatro `ALTER TABLE`/columnas; revisar
que no toque otras tablas.

- [ ] **Step 3: Ampliar `StoryDetail` y `getStoryBySlugs` en `src/db/queries.ts`**

Añadir los cinco campos al tipo y al `select` de `getStoryBySlugs`. No cambiar
`toStoryCard`.

- [ ] **Step 4: Ampliar `getAllStoriesForSitemap` y crear `getAllShortSlugs`**

`getAllStoriesForSitemap` devuelve `shortId` y `shortPublishedAt`.
`getAllShortSlugs` filtra con `and(isNotNull(...))` para `shortId`,
`shortTitle`, `shortDescription`, `shortPublishedAt` y
`shortDurationSeconds`.

- [ ] **Step 5: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: PASS (los campos nuevos son nullable, no rompen consumidores).

- [ ] **Step 6: Commit**

```bash
git add src/db/schema.ts src/db/queries.ts drizzle/0005_*.sql
git commit -m "feat(db): add short metadata to stories"
```

---

### Task 2: Módulo SEO del short

**Files:**
- Create: `src/lib/short-seo.ts`
- Test: `src/lib/short-seo.test.ts`
- Modify: `package.json` (lista de `npm test`)

**Interfaces:**
- Produces: `shortPath(story: Pick<ShortStory, "slug" | "band">): string`.
- Produces: `type ShortStory = StoryDetail & { shortId: string;
  shortTitle: string; shortDescription: string; shortPublishedAt: Date;
  shortDurationSeconds: number }`.
- Produces: `isShortEligible(story: StoryDetail): story is ShortStory`.
- Produces: `isoDuration(seconds: number): string`.
- Produces: `buildShortMetadata(story: ShortStory): Metadata`.
- Produces: `buildShortBreadcrumbJsonLd(story: ShortStory): object`.
- Produces: `buildShortVideoObjectJsonLd(story: ShortStory): object`.

- [ ] **Step 1: Escribir el test que falla**

`src/lib/short-seo.test.ts` con un fixture `story` que tenga
`shortId: "cXX6VJj07SQ"`,
`shortTitle: "Billie Jean: the story behind the lyrics"`,
`shortDescription: "The lyrics follow a woman who claims the narrator is the father of her child."`,
`shortPublishedAt: new Date("2025-09-05T01:06:23Z")`,
`shortDurationSeconds: 59`, `band.slug: "michael-jackson"`,
`slug: "billie-jean"`. Asserts:

```ts
assert.equal(isoDuration(59), "PT59S");
assert.equal(isoDuration(65), "PT1M5S");
assert.equal(isShortEligible(story), true);
assert.equal(isShortEligible({ ...story, shortId: null }), false);
const obj = buildShortVideoObjectJsonLd(story);
assert.equal(obj.name, "Billie Jean: the story behind the lyrics");
assert.equal(obj.description, story.shortDescription);
assert.equal(obj.thumbnailUrl, "https://i.ytimg.com/vi/cXX6VJj07SQ/hqdefault.jpg");
assert.equal(obj.uploadDate, "2025-09-05T01:06:23.000Z");
assert.equal(obj.duration, "PT59S");
assert.equal(obj.embedUrl, "https://www.youtube.com/embed/cXX6VJj07SQ");
assert.equal("contentUrl" in obj, false);
const meta = buildShortMetadata(story);
assert.equal(meta.title, "Billie Jean: the story behind the lyrics");
assert.equal(meta.description, story.shortDescription);
assert.equal(meta.alternates?.canonical, "/videoclip/michael-jackson/billie-jean/");
```

- [ ] **Step 2: Ejecutar y ver el fallo**

Run: `node --import tsx --test src/lib/short-seo.test.ts`
Expected: FAIL por módulo inexistente.

- [ ] **Step 3: Implementar `src/lib/short-seo.ts`**

Reutilizar `SITE_URL`, `storyDescription`, `truncate` y `jsonLdString` de
`story-seo.ts`. Añadir `isShortEligible` comprobando los cinco campos no nulos
y un tipo `ShortStory` con esos campos ya estrechos. `buildShortMetadata` usa
`title: story.shortTitle`, `description: story.shortDescription`, canónica
`shortPath`, Open Graph `video.other`, `og:video` al embed y `og:image` a
`story.coverPath`.

- [ ] **Step 4: Ejecutar el test y añadirlo a `npm test`**

Run: `node --import tsx --test src/lib/short-seo.test.ts`
Expected: PASS. Añadir la ruta al script `test` de `package.json`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/short-seo.ts src/lib/short-seo.test.ts package.json
git commit -m "feat(seo): add short watch page metadata and JSON-LD"
```

---

### Task 3: Inventario, validación y seed

**Files:**
- Create: `content/shorts/source.json`
- Create: `content/shorts/en.json`
- Create: `src/lib/shorts.ts`
- Test: `src/lib/shorts.test.ts`
- Create: `src/lib/story-seed.ts` + `src/lib/story-seed.test.ts`
- Create: `scripts/seed-shorts.ts`
- Modify: `scripts/seed.ts`
- Modify: `package.json`
- Test: `src/lib/shorts.test.ts`, `src/lib/story-seed.test.ts`

**Interfaces:**
- Produces: `type ShortRow = { band: string; song: string; youtubeId: string;
  title: string; description: string; youtubeTitle?: string;
  publishedAt: string; durationSeconds: number }`.
- Produces: `validateShortsInventory(input: unknown): { ok: true; rows: ShortRow[] }
  | { ok: false; errors: string[] }`.
- Produces: `buildStoryUpdate<T extends { shortId?: unknown }>(values: T): Omit<T, "shortId">`.
- `package.json`: `"shorts:seed"`.

- [ ] **Step 1: Escribir los tests que fallan**

`src/lib/shorts.test.ts`: JSON válido con una fila; ID de 11; fecha ISO;
duración 1–180; `title` ≤100 y `description` 40–300; par `(band, song)`
duplicado; artista fuera de la lista; duración 0 y 181; título o descripción
duplicados. `src/lib/story-seed.test.ts`: `buildStoryUpdate({ shortId: null,
title: "x" })` devuelve `{ title: "x" }` y no incluye `shortId`.

- [ ] **Step 2: Ejecutar y ver el fallo**

Run: `node --import tsx --test src/lib/shorts.test.ts src/lib/story-seed.test.ts`
Expected: FAIL por módulos inexistentes.

- [ ] **Step 3: Implementar la validación y el helper**

`src/lib/shorts.ts` valida estructura, IDs, fechas ISO con zona, duración
entera 1–180, una fila por `(band, song)`, títulos ≤100 y descripciones 40–300
únicas, y que `band === "michael-jackson"` en esta entrega.
`src/lib/story-seed.ts` omite solo `shortId` del update; `shortRange` se
conserva.

- [ ] **Step 4: Crear los JSON**

`content/shorts/source.json`:

```json
{ "channel": "UCn2pVT9umoWZ8pZxUcsbwXA", "playlistId": "PLZhuyGr2t7T8", "scope": "michael-jackson" }
```

`content/shorts/en.json` con estas 8 filas (título y descripción curados;
`youtubeTitle` opcional para trazabilidad):

| song | youtubeId | title | description | publishedAt | durationSeconds |
| --- | --- | --- | --- | --- | --- |
| billie-jean | cXX6VJj07SQ | Billie Jean: the story behind the lyrics | The lyrics follow a woman who claims the narrator is the father of her child, inspired by the fans who followed the Jackson 5. | 2025-09-05T01:06:23Z | 59 |
| smooth-criminal | RMSiPKUOzMc | Smooth Criminal: who is Annie? | The "Annie, are you OK?" chorus was inspired by Resusci Anne, the CPR mannequin Michael practiced with. | 2025-09-03T01:15:26Z | 59 |
| beat-it | VNEtELE2mGk | Beat It: the mystery behind the wood knocks | The knocks before the solo may be a technician, Van Halen's guitar, or Michael hitting the drum case; the credits list him as "drum case beater". | 2025-08-29T19:15:40Z | 61 |
| black-or-white | _x3Wm1byNNY | Black or White: the breakdown that shocked the world | The extended video's final dance caused controversy for its vandalism and suggestive moves; Michael apologized and explained it as the panther's wild side. | 2025-09-20T01:00:47Z | 60 |
| thriller | jhjjuoS5kMQ | Thriller: Vincent Price's $20,000 mistake | Vincent Price recorded his narration in two takes and chose $20,000 upfront over a share of the album's royalties. | 2025-10-02T00:43:38Z | 60 |
| man-in-the-mirror | xJCmh3uPMzQ | Man in the Mirror: the story behind the song | Siedah Garrett and Glen Ballard wrote the song; Michael added the higher octave and gospel choirs after being moved by its message. | 2024-08-28T02:32:18Z | 59 |
| i-just-cant-stop-loving-you | lXnXT9Zq0xg | I Just Can't Stop Loving You: the duet that almost wasn't | Barbra Streisand and Whitney Houston declined the duet before Siedah Garrett recorded it with Michael; it became the first single from Bad. | 2024-08-31T01:52:05Z | 57 |
| we-are-the-world | 26s6Va_5rqE | We Are the World: recording with 46 stars | The short goes behind the scenes of the 1985 recording that brought 46 stars together for the charity single. | 2026-11-25T00:32:09Z | 60 |

Añadir `26s6Va_5rqE` a la playlist para que la revisión futura lo mantenga.

- [ ] **Step 5: Implementar `scripts/seed-shorts.ts`**

Lee y valida el JSON completo antes de tocar la base. Resuelve `(band, song)`
con `bands`/`stories`. `--dry-run` por defecto, `--apply` escribe, y guarda
`scripts/.backups/shorts-{timestamp}/manifest.json` con los valores anteriores.
Actualiza `shortId`, `shortTitle`, `shortDescription`, `shortPublishedAt` y
`shortDurationSeconds`; no borra filas ausentes.

- [ ] **Step 6: Ajustar `scripts/seed.ts`**

Separar los valores de insert y update; el update usa `buildStoryUpdate` y no
escribe `shortId`. El insert conserva el comportamiento legacy.

- [ ] **Step 7: Ejecutar tests y seed en dry-run**

Run: `npm test`; `npm run shorts:seed`
Expected: tests PASS; el dry-run imprime 8 `SET` y no escribe.

- [ ] **Step 8: Commit**

```bash
git add content/shorts src/lib/shorts.ts src/lib/shorts.test.ts src/lib/story-seed.ts src/lib/story-seed.test.ts scripts/seed-shorts.ts scripts/seed.ts package.json
git commit -m "feat(shorts): add curated inventory and idempotent seed"
```

---

### Task 4: Ruta, fachada vertical y enlaces

**Files:**
- Modify: `src/lib/legacy-redirects.ts`
- Modify: `src/lib/legacy-redirects.test.ts`
- Modify: `src/lib/video-facade.ts`
- Modify: `src/lib/video-facade.test.ts`
- Modify: `src/shared/ui/VideoFacade.tsx`
- Create: `src/shared/ui/TrackedLinkButton.tsx`
- Create: `src/app/videoclip/[band]/[song]/page.tsx`
- Modify: `src/app/videos/[band]/[song]/page.tsx`
- Modify: `src/shared/sections/StoryHero.tsx`

**Interfaces:**
- Consumes: `shortPath`, `getAllShortSlugs`, `getStoryBySlugs`.
- Produces: `VideoFacade` acepta `orientation?: "landscape" | "portrait"`.
- Produces: `VideoLocation` incluye `"short_page"`.
- Produces: `TrackedLinkButton({ href, event, params, children })`, cliente, que
  emite `trackEvent(event, params)` al hacer clic y navega.

- [ ] **Step 1: Actualizar el test de redirects**

Quitar la aserción de `/videoclip/:band/:song/` y añadir que no está en
`LEGACY_REDIRECTS`.

- [ ] **Step 2: Quitar la regla legacy**

Eliminar la línea de `/videoclip/:band/:song/` en `src/lib/legacy-redirects.ts`.

- [ ] **Step 3: Añadir orientación y ubicación**

`video-facade.ts`: `VideoLocation` += `"short_page"`. `VideoFacade.tsx`:
`orientation` por defecto `"landscape"`; en `"portrait"` usar
`relative mx-auto aspect-[9/16] w-full max-w-[420px] bg-black`.

- [ ] **Step 4: Crear la página**

`src/app/videoclip/[band]/[song]/page.tsx`: `revalidate = 60`,
`generateStaticParams` con `getAllShortSlugs`, metadata con
`buildShortMetadata`. Tanto `generateMetadata` como la página resuelven la
historia con el mismo helper: si no existe, `notFound()`; si
`!isShortEligible(story)`, `permanentRedirect(videoPath(story))` antes de
construir metadata o renderizar.
Renderiza `VideoFacade` `orientation="portrait"`, breadcrumb, `h1`, `h2`,
título y `shortDescription`, fecha, y los botones **Read the full story**
(`TrackedLinkButton` con evento `short_to_story` y params
`{ youtube_id, band, song, location: "short_page" }`) y **Watch the full
video** (`LinkButton`).

- [ ] **Step 5: Añadir enlaces internos**

En `/videos/[band]/[song]/page.tsx`, si `story.shortId`, enlace **Watch the
short** a `shortPath`. En `StoryHero`, segundo `LinkButton` **View Short**.

- [ ] **Step 6: Verificar**

Run: `npm test`, `npx tsc --noEmit`, `npm run build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/legacy-redirects.ts src/lib/legacy-redirects.test.ts src/lib/video-facade.ts src/lib/video-facade.test.ts src/shared/ui/VideoFacade.tsx src/shared/ui/TrackedLinkButton.tsx src/app/videoclip src/app/videos/[band]/[song]/page.tsx src/shared/sections/StoryHero.tsx
git commit -m "feat(seo): add Michael Jackson short watch pages"
```

---

### Task 5: Sitemap y documentación

**Files:**
- Modify: `src/app/sitemap.ts`
- Create: `docs/operacion/08-shorts-por-cancion.md`
- Modify: `docs/estrategia/01-seo.md`
- Modify: `docs/README.md`
- Modify: `CLAUDE.md`
- Modify: `docs/medicion/01-taxonomia-eventos.md`

- [ ] **Step 1: Añadir las URLs al sitemap**

En `storyPages`, añadir una tercera entrada condicional con
`/videoclip/{band}/{song}/`, `lastModified = shortPublishedAt`,
`changeFrequency: "monthly"`, `priority: 0.6`.

- [ ] **Step 2: Escribir el runbook**

`docs/operacion/08-shorts-por-cancion.md`: playlist, mapeo manual,
`shorts:seed`, verificación HTTP/Rich Results, y lectura GSC/GA4 a 28 días.

- [ ] **Step 3: Actualizar estrategia, README, CLAUDE y taxonomía**

Registrar la primera entrega de Michael Jackson, la playlist, la URL
`/videoclip/`, `video_play` con `location: "short_page"`, `short_to_story` y el
criterio de medición (impresiones + clics al artículo).

- [ ] **Step 4: Verificar documentación**

Run: `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`
Expected: PASS. Revisar que no queden enlaces a `specs/pendientes/24-...`
desde docs (la spec se archivará al cerrar).

- [ ] **Step 5: Commit**

```bash
git add src/app/sitemap.ts docs CLAUDE.md
git commit -m "docs(seo): document short watch pages and add sitemap entries"
```

---

### Task 6: Ejecución y verificación manual

**Files:** ninguno de código; datos y evidencia.

- [ ] **Step 1: Aplicar migración y seed**

Run: `npx drizzle-kit migrate` y `npm run shorts:seed -- --apply` contra la base
destino (confirmar antes de tocar producción).

- [ ] **Step 2: Verificar HTTP**

```bash
for u in \
  /videoclip/michael-jackson/billie-jean/ \
  /videoclip/michael-jackson/we-are-the-world/ \
  /videoclip/michael-jackson/we-are-the-world \
  /videoclip/no-existe/no-existe/; do
  curl -s -o /dev/null -w "%{http_code} %{redirect_url} $u\n" "https://storiesbehindsongs.com$u"
done
```

Expected: 200, 200, 308 a la versión con barra, 404.

- [ ] **Step 3: Verificar canónica y JSON-LD**

Run: `curl -s https://storiesbehindsongs.com/videoclip/michael-jackson/billie-jean/ | grep -E 'canonical|VideoObject|hqdefault|uploadDate|duration'`
Expected: canónica propia y `VideoObject` sin `contentUrl`.

- [ ] **Step 4: Rich Results Test manual**

Validar una URL con `VideoObject`; sin errores críticos.

- [ ] **Step 5: Verificar GA4**

Abrir una página de short y confirmar en GA4 DebugView/Tiempo real que
`video_play` llega con `location: "short_page"` y que **Read the full story**
emite `short_to_story`.

- [ ] **Step 6: GSC a 28 días**

Leer `search_type=video`, dimensión `page`, filtro `/videoclip/`; comparar con
la línea base de la SPEC 23 (7 impresiones, 0 clics), anotar el posible reset de
We Are the World y contar los `short_to_story` del periodo.

- [ ] **Step 7: Commit de evidencia**

Si se guarda captura o nota, añadirla con `git add` y commit.
