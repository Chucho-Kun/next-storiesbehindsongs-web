# SPEC 17 — Plataforma SEO, autoría y visibilidad para agentes de IA

> **Estado:** Implementado en código; verificación en dominio pendiente del DNS
> **Depende de:** migración DNS ejecutada por Hospedalia (confirmación pendiente). SPEC 16 invalidada.
> **Fecha:** 2026-12-03
> **Objetivo:** Absorber la parte vigente de la migración (301 legacy, verificación y línea base), construir la plataforma que permite publicar metadatos y hechos verificables, enlazar la arquitectura interna, exponer el sitio a asistentes de IA y medir su efecto.
>
> **Nota de implementación (2026-12-03):** el mapa de 301 de la Fase 0 ya está implementado por patrón y verificado en local (`npm test`, `tsc`, build y `verify-migration.ts`). Pendiente commit/push y verificación en el dominio cuando Hospedalia mueva el DNS.
>
> **Nota de implementación (2026-12-03):** el pipeline de contenido también está implementado: migración `0004` aplicada, `content-sync`, `apply-seo-content` y `audit-content` con pruebas y dry-run. El lote 1 editorial se aplicó el 2026-12-03 (ver nota siguiente y `docs/estrategia/04-experimentos-contenido.md`).
>
> **Nota de implementación (2026-12-04):** índices `/bands/` y `/videos/`, enlazado interno, migas y tags de banda, `llms.txt`, `feed.xml`, política de `robots.txt`, `ai_referral`, fuentes de álbum en el admin e historias relacionadas por álbum están implementados y verificados en local. El lote 1 editorial (5 fichas) está aplicado en producción. El estado operativo y los siguientes pasos viven en `docs/README.md`, `docs/operacion/04-contenido-editorial-lotes.md` y `docs/operacion/05-indices-y-capa-ia.md`.

## Por qué existe esta spec

La SPEC 16 se invalidó: el repo ya está en Railway y el DNS lo mueve Hospedalia, no el repo. Esta spec absorbe lo que sigue siendo trabajo de código antes y después del cambio de dominio —**301 legacy, verificación y línea base**— y después construye la plataforma que la SPEC 18 usará para reescribir 22 fichas y 27 álbumes.

El diagnóstico que justifica el trabajo sigue siendo el de los datos de noviembre de 2026: 22 clics, 1.708 impresiones, CTR 1,29 % y posición media 20,2, con el home concentrando 16 clics. Las fichas reciben impresiones y no las convierten. Pero el cambio de contenido se hará por lotes y con atribución.

### Ya implementado (entra en la línea base)

- `src/lib/site.ts`, `src/lib/author.ts`, `src/lib/organization.ts` y `src/lib/json-ld.ts`.
- `/author/jesus-peralta/` con bio, avatar de iniciales, `Person` + `ProfilePage` y `sameAs` vacío.
- Firma **By Jesus Peralta** en `StoryHero`.
- `Organization` global con `sameAs` a las 9 redes y `founder`.
- `BlogPosting` con `author`, `publisher`, `inLanguage` e `isAccessibleForFree`.
- `/author/jesus-peralta/` en el sitemap.

Esta spec no rehace esa parte; la verifica y la deja como base.

### Estado de precondiciones (2026-12-03)

- **DNS/Hospedalia:** atendido. Custom domains y correo confirmados por el usuario.
- **Cloudflare:** pendiente de auditoría solo si el DNS final sigue en Cloudflare.
- **Origen Plesk:** `199.231.163.34` queda como dato histórico; no se usa en el código.
- **Pendiente único para arrancar la Fase 0:** el mapa de **301 de URLs clásicas**.

## Alcance

**Dentro:**

### 0. Fase 0 — post-migración: 301, verificación y línea base

La migración de DNS la ejecuta Hospedalia. Esta spec **no toca DNS, TLS, Cloudflare ni Plesk**. Pero el código debe estar desplegado **antes** de que el dominio apunte a Railway, para que el cambio no produzca 404:

- **Railway custom domain:** ya añadido por el usuario; verificar 200 y TLS válido en apex y `www`.
- **Variables en Railway:** confirmar `NEXT_PUBLIC_SITE_URL=https://storiesbehindsongs.com` (el sitemap y los canonicals ya salen con el dominio), `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_ADSENSE_CLIENT` y `ALBUM_ADMIN_*`.
- **301 legacy** en `src/lib/legacy-redirects.ts` y `next.config.ts`, con `statusCode: 301`, un solo salto y query preservada:
  - `/index.php` → `/`, `/en/` → `/`, `/bandas/` → `/bands/`, `/bandas/:band/` → `/bands/:band/`, `/banda/:band.php` → `/bands/:band/`, `/leer/:band/:song/` → `/read/:band/:song/`, `/videoclip/:band/:song/` → `/videos/:band/:song/`, `/quienes-somos/` → `/about/`, `/aviso-privacidad/` → `/notice-of-privacy/`, `/contacto/` → `/contact/`, `/sitemaps/:file` → `/sitemap.xml`, `/feed/rss.xml` → `/`, `/plataforma/:path*` → `/`.
  - `/es/` y `/es/:path*` se deciden con `03-idioma-espanol.md`. Si se mantiene solo inglés, 301 al equivalente; si se relanza, no se redirigen.
  - `/read/` y `/videos/` no se tocan: ya comparten estructura con el legacy.
  - Solo se declara un 301 cuando el destino existe; si el slug no existe, 404. Nada de catch-all al home.
- **Base de URLs clásicas:** congelar su rendimiento en `docs/estrategia/05-linea-base-urls-clasicas.md` antes de aplicar el 301. El 301 conserva la señal; no se mantienen rutas clásicas vivas en paralelo (serían duplicados). A los 28 y 90 días se compara la URL nueva contra ese baseline.
- **Inventario legacy** desde el export paginado de GSC y los sitemaps legacy; no se asumen patrones.
- **Verificación** con `scripts/verify-migration.ts --base <url>` contra Railway antes y contra el dominio cuando Hospedalia confirme: 301 + `Location` final, rutas nuevas 200, canonical, `noindex` de `/search/` y `/favorites/`, 404 real, `www` y `http` al apex.
- **Correcciones de paridad antes del cambio:** `max-image-preview:large` en las fichas; portar el contenido real de `/about/` y `/contact/` desde el legacy; documentar que el título de las 75 historias cambia a `{canción} by {banda} | Stories Behind Songs`.
- **GSC:** enviar el sitemap nuevo y retirar los 7 sitemaps legacy y el feed (`/feed/rss.xml` aparece como sitemap). No se usa «Cambio de dirección».
- **GA4:** filtro de hostname que excluya `*.up.railway.app` antes de T0.
- **Idioma:** producir `docs/estrategia/03-idioma-espanol.md` antes de decidir los 301 de `/es/`, `/leer/` y `/videoclip/`.
- **Línea base:** T0 = primer día completo con el dominio en Railway. Son 28 días completos (~31 por el lag de GSC) con puerta de estabilización: ≥ 90 % del sitemap indexado, 7 días de posición estable y cero 5xx/404 legacy no mapeados. Si no se cumple, la línea base se extiende y la SPEC 18 no empieza.
- **Rollback:** si Hospedalia puede revertir el DNS, dejar el contacto y el procedimiento escritos. Si no, el rollback es redeploy de la versión anterior y 301, no DNS.

### 1. Modelo de datos

Migración `drizzle/0004_story_seo_fields.sql`:

| Tabla | Columna | Tipo | Uso |
| --- | --- | --- | --- |
| `stories` | `seo_title` | `varchar(255)` | Título absoluto editable; sin él se usa el actual. |
| `stories` | `seo_description` | `text` | Descripción de búsqueda; sin ella se usa el subtítulo. |
| `stories` | `fact_sheet` | `jsonb` | Hechos verificables y fuentes. |
| `stories` | `content_updated_at` | `timestamptz` | `dateModified` real. |
| `albums` | `sources` | `jsonb` | Fuentes del contexto del álbum. |

No se crean tablas nuevas.

```ts
type StoryFactSheet = {
  songwriters: string[];
  producers?: string[];
  releaseDate?: string; // YYYY-MM-DD
  label?: string;
  chartPeak?: string;
  recordedAt?: string;
  sources: { label: string; url: string }[]; // 1 a 6, https obligatorio
};

type AlbumSource = { label: string; url: string };
```

Validación: strings recortados (máx. 120 caracteres), `sources` con 1–6 entradas y URL `https`. Un `fact_sheet` inválido se descarta completo y la ficha se renderiza sin tabla. Un `sources` inválido en álbum se descarta y no se muestra la sección de fuentes.

### 2. Pipeline editorial con respaldo y conflicto

- `content/seo/stories/{banda}/{cancion}.json`, versionado en git. **Sin campo `intro`**: `bodyHtml` contiene el cuerpo completo, incluido el primer párrafo. Un solo lugar para el texto evita duplicación.
- `src/lib/content-sync.ts` (puro, testeable): normaliza el JSON, calcula `sha256` del contenido, compara con el estado aplicado y devuelve `{ action: "create" | "update" | "noop" | "conflict", diff }`.
- `scripts/apply-seo-content.ts`:
  - `--export`: vuelca el estado actual de las fichas a `content/seo/backup/{timestamp}/` antes de tocar nada.
  - `--dry-run` por defecto; `--apply` escribe en una transacción.
  - `--force` solo para resolver un conflicto consciente.
  - Actualiza `content_updated_at` y **no llama a `revalidatePath`**: un script local no invalida la caché de Railway. El ISR de 60 s hace el trabajo.
  - Registra `content/seo/manifest.json` con el hash aplicado por ficha.
- `scripts/audit-content.ts`: informe de palabras por historia, longitudes de título/descripción, `fact_sheet` presente, álbumes sin contexto, sin portada y sin fuentes. Devuelve código ≠ 0 cuando se le pide `--strict`.

### 3. Metadatos y hechos

- `buildStoryMetadata` usa `seo_title` como `title.absolute` y `seo_description` como `description`; si faltan, mantiene el comportamiento actual.
- `dateModified = content_updated_at ?? published_at`.
- `StoryFacts` (nuevo): tabla **Quick facts** visible solo con `fact_sheet`; enlaces a fuentes con `rel="noopener noreferrer"`.
- `MusicRecording` por ficha cuando hay `fact_sheet`: `name`, `byArtist` (`MusicGroup` con `@id`), `inAlbum`, `datePublished`, `recordingOf` (`MusicComposition` con `composer`/`lyricist`).
- `MusicGroup` de banda gana `@id` y `MusicAlbum` lo referencia.
- **No se inventan hechos**: si no hay `fact_sheet`, no hay tabla ni `MusicRecording`.

### 4. Arquitectura de enlazado

- `/bands/` (nuevo índice): 8 bandas con logo, país, género, fundación, número de historias y enlace; `CollectionPage` + `ItemList` + migas.
- `/videos/` (nuevo índice): 75 páginas de video agrupadas por banda; `CollectionPage` + `ItemList` + migas.
- Enlaces a ambos desde footer y desde «Bands More Popular».
- Migas visibles en `/bands/{banda}/`: es la única ruta de contenido que hoy no las tiene; la ficha ya las renderiza en `StoryHero`.
- `StoryContextLinks`: bloque **More stories from {band}** con 3 enlaces, después del cuerpo.
- La página de banda muestra sus 3–5 tags principales con enlace a `/tags/{tag}/`.
- Sitemap incluye `/bands/` y `/videos/`.

### 5. Álbumes: enlace y fuentes

- `getStoriesByAlbum` (nueva query): normaliza `stories.album` quitando el año final y compara con `albums.name` dentro de la misma banda. Documentar el resultado real: **30 de 32 álbumes tienen al menos una historia**; *The Spaghetti Incident* y *Off The Wall* no tienen ninguna.
- `AlbumDetail` muestra **Stories from this album** solo si hay coincidencias; si no, muestra **More stories from {band}**. Nunca deja un hueco vacío.
- **15 historias no tienen fila de álbum**: su enlace de álbum sigue cayendo a la búsqueda de YouTube, como hoy. No se inventan álbumes para ellas.
- `AlbumDetail` renderiza **Sources** cuando `albums.sources` tiene entradas.
- `MusicAlbum` añade `@id`, `url`, `image` y `description` reales.
- El formulario de álbumes avisa si el contexto tiene menos de 150 palabras o si faltan fuentes; no bloquea el guardado.

### 6. Capa para agentes de IA (solo recuperación)

- `robots.ts`:
  - Permitir explícitamente: `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Bingbot`, `DuckDuckBot`.
  - Bloquear explícitamente los de entrenamiento: `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`.
  - Mantener `*` con los `disallow` actuales (`/api/`, `/search/`, `/admin/`).
  - **Cloudflare manda sobre el `robots.txt`:** desactivar “Block AI bots” y cualquier regla de Bot Fight Mode que desafíe a los crawlers de recuperación, o crear reglas explícitas que los permitan. Se verifica con una petición real por user-agent.
- `src/app/llms.txt/route.ts`: resumen, política editorial, bandas, álbumes y las 75 historias con URL absoluta y una línea de contexto; `revalidate = 3600`. Se verifica que `trailingSlash: true` no lo redirija; si lo hace, se sirve con un rewrite explícito.
- `src/app/feed.xml/route.ts`: RSS 2.0 con las 30 historias más recientes, solo extracto (nunca el cuerpo completo), `revalidate = 3600`, enlazado desde el layout.
- `next.config.ts`: el 301 de `/feed/rss.xml` pasa de `/` a `/feed.xml` en cuanto el feed responde 200.
- `AiReferralTracker` (cliente): lee `document.referrer` y emite `ai_referral` con `source` (`chatgpt`, `perplexity`, `gemini`, `copilot`, `claude`, `other`) y `landing_path`. Sin cookies nuevas.
- `src/lib/ai-referrals.ts`: mapa de hosts, testeable sin navegador.

### 7. Medición y documentos

- `docs/medicion/01-taxonomia-eventos.md`: alta de `ai_referral`.
- `docs/estrategia/04-experimentos-contenido.md` (nuevo): plantilla de experimento por lote, línea base, fecha de aplicación, resultado a 28 días y regla de reversión.
- `docs/estrategia/01-seo.md` y `docs/README.md`: estado real.
- `CLAUDE.md`: bloque de la SPEC 17.
- `docs/estrategia/03-idioma-espanol.md` se produce en la Fase 0 de esta spec, antes de decidir los 301 de `/es/`, `/leer/` y `/videoclip/`. **No se implementa `/es/`.**

**Fuera de alcance:**

- Reescribir las 22 fichas o los 27 álbumes (SPEC 18).
- Implementar `/es/`.
- AdSense, CMP o bloques.
- `llms-full.txt`.
- Cuentas, comentarios o newsletters.
- Cambiar el diseño visual.

## Plan de implementación

0. **Fase 0 — 301, paridad y verificación.** Añadir los custom domains en Railway y confirmar variables; crear `legacy-redirects.ts` y tests, conectar `redirects()`, añadir `max-image-preview:large`, portar About/Contact, producir `03-idioma-espanol.md` y crear `verify-migration.ts`. Verificación: `curl -I` devuelve el `Location` final en un solo salto; el script pasa contra Railway antes del cambio de DNS.
1. **Migración y tipos.** Añadir las 5 columnas, actualizar `schema.ts`, `StoryDetail`, `AlbumDetail` y las queries; crear `src/lib/story-facts.ts` y `src/lib/album-sources.ts` con validación y tests. Verificación: `drizzle-kit migrate` en copia, build y tests pasan; el sitio renderiza igual sin datos nuevos.
2. **Sincronización pura.** Crear `src/lib/content-sync.ts` y `src/lib/content-sync.test.ts` (hash, noop, update, conflicto, JSON inválido) antes de escribir el script. Verificación: `npm test` cubre los cinco casos.
3. **Scripts.** Crear `apply-seo-content.ts` con `--export`, `--dry-run`, `--apply`, `--force` y manifiesto; crear `audit-content.ts`. Verificación: export genera backup; dry-run no escribe; dos `--apply` seguidos son idempotentes; un conflicto sin `--force` no escribe.
4. **Metadatos y hechos.** Conectar `seo_title`/`seo_description`, `dateModified`, `StoryFacts` y `MusicRecording`; añadir `@id` a `MusicGroup`. Verificación: una ficha con `fact_sheet` de prueba (fixture, no producción) muestra tabla y schema válidos; sin `fact_sheet` no aparece nada.
5. **Índices y enlaces.** Crear `/bands/` y `/videos/`, enlazarlos, añadir migas a banda y `StoryContextLinks`; sitemap actualizado. Verificación: 200, en sitemap, sin enlaces rotos y sin scroll horizontal a 390 px.
6. **Álbumes.** Implementar `getStoriesByAlbum` normalizado, las secciones de historias relacionadas, `Sources` y el aviso del formulario. Verificación: 30/32 álbumes muestran al menos una historia; los 2 restantes muestran el fallback de banda; las fuentes se ven y enlazan.
7. **Capa IA.** Crear `llms.txt`, `feed.xml`, la política de crawlers y `AiReferralTracker`; verificar `/llms.txt` y `/feed.xml` sin redirección por `trailingSlash`. Verificación: 200 con sus content-types, RSS válido, `robots.txt` con los grupos correctos y evento `ai_referral` en una prueba con referrer simulado.
8. **Documentación.** Actualizar taxonomía, SEO, README y `CLAUDE.md`; crear `04-experimentos-contenido.md` y `03-idioma-espanol.md`. Verificación: los documentos describen lo implementado y no prometen lo que falta.
9. **Cierre.** `audit-content.ts`, `npm run build`, `npx tsc --noEmit`, `npm run lint` y `npm test`; Lighthouse en home, ficha, banda, álbum e índices. Verificación: sin errores y con los umbrales de accesibilidad y SEO actuales.

## Criterios de aceptación

- [ ] El mapa de 301 legacy está desplegado en Railway **antes** de que Hospedalia cambie el DNS.
- [ ] El dominio y `www` están añadidos como custom domains en Railway y responden 200 con TLS válido.
- [ ] `NEXT_PUBLIC_SITE_URL` es `https://storiesbehindsongs.com` en el entorno de Railway.
- [ ] Cada regla devuelve 301 con el `Location` final en un solo salto y conserva la query; los slugs inexistentes dan 404.
- [ ] `/read/…` y `/videos/…` no se redirigen.
- [ ] `max-image-preview:large` está en las fichas y `/about/` y `/contact/` ya no dicen “Content coming soon.”.
- [ ] Search Console tiene el sitemap nuevo y ya no tiene los 7 sitemaps legacy ni el feed.
- [ ] GA4 excluye `*.up.railway.app` antes de T0.
- [ ] El baseline de URLs clásicas está documentado en `docs/estrategia/05-linea-base-urls-clasicas.md` antes del cambio y el análisis a 28/90 días está definido.
- [ ] La línea base se cierra con 28 días completos y la puerta de estabilización (≥ 90 % indexado, 7 días estable, cero 5xx/404 legacy no mapeados).
- [ ] La migración `0004` está aplicada y las columnas existen en producción; el sitio sigue renderizando sin datos nuevos.
- [ ] `src/lib/content-sync.test.ts` cubre hash, noop, update, conflicto y JSON inválido; todas pasan.
- [ ] `apply-seo-content.ts --export` crea un backup fechado; `--dry-run` no escribe; dos `--apply` seguidos no cambian nada.
- [ ] Un JSON con un conflicto de hash no se aplica sin `--force`, y el mensaje indica la ficha y el campo.
- [ ] `audit-content.ts` reporta palabras, longitudes, `fact_sheet`, álbumes sin contexto, sin portada y sin fuentes; `--strict` devuelve código ≠ 0 si falta algo.
- [ ] Una ficha con `fact_sheet` muestra **Quick facts** y `MusicRecording`; una sin `fact_sheet` no muestra ninguno de los dos.
- [ ] `BlogPosting.dateModified` usa `content_updated_at` cuando existe y `published_at` cuando no.
- [ ] `/bands/` y `/videos/` responden 200, están en el sitemap, tienen `CollectionPage` + `ItemList` y son alcanzables desde home y footer.
- [ ] La página de banda muestra migas visibles; la ficha mantiene las que ya tenía.
- [ ] Cada historia es alcanzable en ≤ 3 clics desde el home.
- [ ] 30 de 32 álbumes muestran al menos una historia; *The Spaghetti Incident* y *Off The Wall* muestran el fallback a la banda y no un bloque vacío.
- [ ] `albums.sources` se renderiza como lista de enlaces en los álbumes que lo tienen; sin fuentes, la sección no aparece.
- [ ] `MusicAlbum` referencia el `@id` del `MusicGroup` de la banda.
- [ ] `/llms.txt` responde 200 con `text/plain`, lista 8 bandas, 32 álbumes y 75 historias con URL absoluta, y no redirige por `trailingSlash`.
- [ ] `/feed.xml` responde 200 con `application/rss+xml`, valida como RSS 2.0, contiene 30 historias y solo extractos.
- [ ] `robots.txt` permite `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Bingbot` y `DuckDuckBot`; bloquea `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended` y `CCBot`; conserva los `disallow` actuales.
- [ ] Cloudflare no desafía ni bloquea a los crawlers de recuperación permitidos (verificado con user-agent real) **si el DNS final sigue en Cloudflare**. Si Hospedalia lo retira, se documenta y la política queda en `robots.txt`.
- [ ] `ai_referral` se emite con `source` y `landing_path` para cada familia del mapa, sin cookies nuevas.
- [ ] La decisión de `docs/estrategia/03-idioma-espanol.md` (producida en la Fase 0) está reflejada en el comportamiento de `/es/` y `/leer/`.
- [ ] `docs/estrategia/04-experimentos-contenido.md` existe con la plantilla de lote, línea base y regla de reversión.
- [ ] Lighthouse mantiene Accessibility 100 y SEO 100 en home, ficha, banda, álbum e índices; Performance ≥ 90 en home.
- [ ] `npm run build`, `npx tsc --noEmit`, `npm run lint` y `npm test` terminan sin errores.
- [ ] No se reescribió ninguna ficha ni álbum en esta spec.

## Decisiones

- **Sí:** la Fase 0 (301 + línea base) va antes que el contenido. La migración DNS la ejecuta Hospedalia; el repo solo prepara los redirects y la medición.
- **Sí:** separar plataforma (esta spec) de contenido (SPEC 18). El código y la redacción tienen ciclos distintos; una sola spec con un estado “Implementado” mentiría durante meses.
- **Sí:** `seo_title`/`seo_description` como columnas. El H1 y el título de búsqueda tienen restricciones distintas y el editorial necesita control.
- **Sí:** `bodyHtml` como único cuerpo, sin `intro`. Dos campos para el mismo texto garantizan duplicación o divergencia.
- **Sí:** backup exportado, hash por ficha y `--force`. Un script que escribe en producción sin poder revertir ni detectar ediciones manuales es un riesgo, no una herramienta.
- **No:** `revalidatePath` desde el CLI. No invalida la caché de Railway; el ISR de 60 s lo resuelve y evita un endpoint de revalidación autenticado.
- **Sí:** `albums.sources` como columna. “Cita la fuente” no se puede cumplir si el contexto es texto plano sin bloque de referencias.
- **Sí:** `getStoriesByAlbum` con normalización de año y fallback a banda. 2 álbumes no tienen historias y 15 historias no tienen álbum; el diseño debe asumirlo.
- **Sí:** solo crawlers de recuperación. `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended` y `CCBot` entrenan modelos y no generan visitas citadas; permitirlos contradice el objetivo.
- **Sí:** `llms.txt` y feed como complementos, no como sustituto de HTML, hechos y schema. La verificación es técnica, no una promesa de citas.
- **No:** `Person.sameAs` con perfiles de marca. La persona y la organización son entidades distintas; las redes viven en `Organization`.
- **No:** hechos inventados o schema sin datos. Sin `fact_sheet` no hay `MusicRecording`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| La migración añade columnas y alguna consulta selecciona de más | `cover_data` y `fact_sheet` nunca se seleccionan en listados; revisar `select` de cada query. |
| El script escribe en producción y pisa una edición manual | `--export` obligatorio, hash por ficha, conflicto sin `--force` y transacción. |
| `trailingSlash` redirige `/llms.txt` o `/feed.xml` | Verificación explícita en el plan; rewrite si hace falta. |
| Los bloques de contenido no tienen datos y el schema queda a medias | `MusicRecording` solo con `fact_sheet`; sin datos no se emite. |
| `getStoriesByAlbum` no coincide por diferencias de nombre | Normalización de año y comparación por banda; reporte de 30/32 y fallback. |
| `albums.sources` se llena con URLs de baja calidad | Validación `https`, 1–6 fuentes y revisión editorial en la SPEC 18. |
| La política de crawlers bloquea a un bot que sí citaba | Lista explícita de recuperación; revisar logs de user-agents a los 30 días. |
| Cloudflare bloquea los crawlers de recuperación pese al `robots.txt` | Desactivar “Block AI bots”/Bot Fight Mode para esos agentes o crear reglas de excepción; verificar con user-agent real. |
| `ai_referral` no captura tráfico porque el referrer viene vacío | Se documenta como límite; el evento es una señal, no la única medición. |
| Los índices `/bands/` y `/videos/` añaden páginas delgadas | Contenido mínimo real (logo, país, género, conteo) y enlaces útiles; se vigila su indexación. |
| La SPEC 18 empieza antes de cerrar la línea base | Dependencia explícita y puerta de estabilización de la Fase 0. |

## Qué **no** entra en esta spec

- Reescribir fichas o álbumes; eso es la SPEC 18.
- Implementar `/es/` o traducir.
- Activar AdSense, CMP o bloques.
- `llms-full.txt` o contenido completo para entrenamiento.
- Cuentas, comentarios o newsletters.
- Cambiar el diseño visual, la tipografía o los colores.
