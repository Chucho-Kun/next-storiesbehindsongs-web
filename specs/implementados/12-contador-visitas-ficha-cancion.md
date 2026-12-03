# SPEC 12 — Contador de visitas en vivo en las fichas de canción

> **Estado:** Implementado (grilling 2026-12-02)
> **Depende de:** SPEC 02, SPEC 09, SPEC 10, SPEC 11
> **Fecha:** 2026-12-02
> **Objetivo:** Que cada carga de `/read/[band]/[song]/` incremente `stories.views` y que el número junto al ojo refleje el total real, sin perder el render estático de las páginas.

## Por qué existe esta spec

El contador de visitas del sitio (el número junto al icono de ojo) sale de `stories.views`, una columna `integer` sembrada desde el sitio legacy. Nunca cambia: cada visita muestra el mismo valor del build. `docs/medicion/00-inventario-de-datos.md` lo advierte desde SPEC 09 («viene del sitio legacy y **no se incrementa** con las visitas nuevas»), y SPEC 02 lo dejó explícitamente fuera de alcance.

El usuario pide que la cifra suba con cada entrada a la ficha. Decisión tomada: **cada carga de página cuenta, incluido un F5**, sin deduplicación por sesión ni por día.

La restricción técnica es que todas las páginas se generan estáticas en el build (`generateStaticParams`, sin `revalidate`). Escribir en Postgres durante el render obligaría a volver dinámicas la ficha y todas las páginas que muestran vistas, con el costo de Performance y de carga en Railway. Por eso el incremento se hace desde el cliente contra un endpoint y la frescura del resto del sitio se resuelve con ISR.

## Alcance

**Dentro:**

- **Consulta de incremento (`src/db/queries.ts`).**
  - Nueva función `incrementStoryViews(storyId: number): Promise<number | null>`.
  - Un solo `UPDATE ... SET views = views + 1 WHERE id = $1 RETURNING views` (atómico, sin lectura previa; no hay condición de carrera entre visitas simultáneas).
  - Devuelve el total nuevo, o `null` si el `id` no existe.
- **Orden determinista en las consultas que paginan por vistas (`src/db/queries.ts`).**
  - `getPopularStories` y `searchStories` pasan a `views DESC, id DESC`. `getRelatedStories` pasa a `count(tags) DESC, views DESC, id DESC` (conserva `views` como segundo criterio; hoy es `count(tags) DESC, views DESC`). Hoy los empates los resuelve Postgres de forma arbitraria; con el contador vivo eso puede hacer que una historia salte de bloque entre dos peticiones.
  - `StoryGrid` descarta, al recibir «VIEW MORE», las historias cuyo `id` ya está en la lista (los totales de vistas pueden cambiar entre el render inicial y la petición de la página siguiente). `hasMore` se sigue calculando con el tamaño crudo de la respuesta.
  - El `offset` deja de derivarse de `stories.length` y pasa a un contador propio que avanza con el tamaño crudo de cada respuesta; si se derivara de la lista filtrada, el siguiente «VIEW MORE» volvería a pedir filas ya consumidas y la cuadrícula se estancaría.
- **Endpoint (`src/app/api/views/route.ts`, nuevo).**
  - Solo `POST` (cualquier otro método responde 405 automáticamente).
  - Cuerpo JSON `{ "storyId": number }`; se valida `Number.isInteger` y `> 0`; cuerpo inválido o ausente → `400 { error: "Invalid storyId" }`.
  - El parseo va en `try/catch` y exige un objeto no nulo: `request.json()` lanza con cuerpo vacío, ausente o malformado, y un `null` no debe producir un 500.
  - `id` inexistente → `404 { error: "Story not found" }`.
  - Éxito → `200 { views: number }` con `Cache-Control: no-store`.
  - Error inesperado de base de datos → `500 { error: "Internal error" }` dentro de `try/catch` (JSON, no la página de error de Next); el cliente conserva el valor inicial.
  - Sin autenticación, sin rate limit y sin filtro de bots (decisión del usuario: cada carga cuenta). Tampoco se valida `Content-Type` ni se añade preflight/CORS: se acepta que cualquier cuerpo JSON válido pueda incrementar la cifra (decisión de grilling).
  - Con `trailingSlash: true` (`next.config.ts`), el cliente llama a `/api/views/` **con barra**. La verificación confirma que el POST responde 200 directo y no pasa por un 308.
- **Componente de cliente (`src/shared/ui/StoryViews.tsx`, nuevo).**
  - `"use client"`; props `{ storyId: number; initialViews: number }`.
  - Renderiza solo el número, para conservar intacto el contenedor, la tipografía y el icono de ojo que ya viven en `StoryHero`. Renderiza el entero crudo: **no usa `toLocaleString()`** (el locale del servidor y del cliente pueden diferir y provocar un mismatch de hidratación).
  - En el primer render muestra `initialViews`, así el HTML del servidor y la hidratación coinciden. Después de la hidratación el número puede **cambiar visiblemente** (el HTML puede venir hasta 60 s atrasado); se acepta, no hay salto de layout.
  - Al montar hace `POST /api/views/` con `{ storyId }`, `cache: "no-store"` y `keepalive: true`; si `response.ok` y `Number.isFinite(data.views)`, reemplaza el número con `views` del servidor.
  - Dispara **una vez por montaje y por `storyId`**: un `useRef` guarda el último `storyId` incrementado y se asigna de forma **síncrona antes del `fetch`**. Esto evita el doble efecto de React en desarrollo (si el ref se asignara al recibir la respuesta, se dispararía dos veces).
  - No deduplica back/forward ni navegación A→B→A: eso remonta el componente y cuenta otra vez (decisión: cuenta como carga). Si el navegador restaura la página desde bfcache, el componente no se monta y **no** cuenta. El prefetch de `<Link>` tampoco monta el componente y no incrementa.
  - Si la petición falla (red, 4xx, 5xx o JSON inválido), conserva `initialViews` y no muestra error (el contador no debe romper la lectura).
- **Integración en el hero (`src/shared/sections/StoryHero.tsx`).**
  - Se reemplaza `{story.views}` por `<StoryViews storyId={story.id} initialViews={story.views} />` dentro del `<span>` existente. El icono y el resto del bloque de fecha no cambian.
- **Frescura del resto del sitio (ISR).**
  - `export const revalidate = 60;` en las rutas que muestran `views` con datos de Postgres:
    - `src/app/page.tsx` (home: Recent y Most Popular).
    - `src/app/read/[band]/[song]/page.tsx` (hero, sidebar y Related Songs). Se mantiene aunque el hero se autocorrija: sidebar y Related Songs solo se refrescan por ISR.
    - `src/app/bands/[band]/page.tsx` (StoryGrid).
    - `src/app/tags/[tag]/page.tsx` (StoryGrid).
    - `src/app/videos/[band]/[song]/page.tsx` (solo `VideoHero`; la página no tiene fichas relacionadas).
  - Las páginas siguen generándose en el build (`generateStaticParams` no cambia); ISR las regenera como máximo una vez por minuto **por instancia**.
  - El caché ISR de Next self-hosted vive en el filesystem de cada proceso y es efímero en cada deploy: con varias réplicas en Railway no hay frescura garantizada entre réplicas ni caché compartido. Se documenta como límite; un `cacheHandler` compartido queda fuera de alcance.
  - `/api/stories/` y `/api/search/` ya consultan Postgres en cada petición, así que el «VIEW MORE» y la búsqueda muestran valores frescos sin tocar las rutas (solo cambia su `ORDER BY`).
  - El prefetch de las tarjetas no incrementa el contador, pero puede disparar la regeneración ISR de una ficha stale; el coste está acotado y se acepta.
- **Documentación (`docs/` manda sobre `specs/`).**
  - `docs/medicion/00-inventario-de-datos.md`: quitar la advertencia de que `views` no se incrementa y explicar el nuevo comportamiento y sus límites: bots que no ejecutan JS no cuentan, back/forward y navegación cliente cuentan, bfcache no, sin deduplicación, y sigue sin ser una métrica de tráfico comparable con GA4. Añadir que el contador es anónimo y sin cookies, para que nadie introduzca después un hash de IP «para deduplicar».
  - `docs/estrategia/01-seo.md`: actualizar el estado técnico de «SSG» a SSG con ISR de 60 s (por instancia) en las rutas que muestran vistas, y dejar anotado que la verificación en Search Console queda pendiente hasta desplegar (hoy el dominio sirve el sitio legacy).
  - El límite real del cache del router (¿300 s?) **se mide** en la ficha con el header `x-nextjs-stale-time` antes de escribirlo en `01-seo.md`; si no se puede medir, queda como pendiente explícito y no como afirmación.
  - `CLAUDE.md`: agregar el bloque de estado de SPEC 12 al terminar la implementación, con la verificación en Search Console como pendiente explícito.

**Fuera de alcance (para specs futuras):**

- Deduplicación por sesión, cookie, IP o día; filtro de bots o de rastreadores; rate limiting o protección antiabuso del endpoint.
- Validar `Content-Type` o añadir preflight/CORS al endpoint. Se acepta que una petición server-side o un `fetch` simple puedan inflar la cifra (decisión de grilling).
- Deduplicar back/forward, navegación cliente A→B→A o bfcache. Se aceptan como cargas; bfcache no cuenta porque no remonta el componente.
- Incrementar el contador desde `/videos/[band]/[song]/` (comparte la misma fila de `stories`; contaría dos veces la misma historia).
- Contadores en vivo por tarjeta en home, bandas, tags, búsqueda y sidebar (cada tarjeta pediría su propio total; castiga LCP).
- Paginación por cursor en «Most Popular» o en la búsqueda. El desempate por `id` y el filtrado de duplicados en `StoryGrid` evitan las claves repetidas; si una historia cruza el corte entre dos páginas, la cuadrícula puede mostrar 39 en lugar de 40 y esa historia «desaparecer», pero nunca se duplica. Se acepta y se anota como límite del `offset`.
- Cambiar `experimental.staleTimes` en `next.config.ts`. El límite real del cache del router se mide (header `x-nextjs-stale-time`) antes de documentarlo; queda como pendiente, no como afirmación de 300 s. Ajustarlo afectaría a todo el sitio y multiplicaría las peticiones RSC para un dato secundario.
- Revisar `stories_views_idx` (write amplification, `fillfactor` o eliminarlo si el planner no lo usa) y cualquier cambio de esquema, migración o seed. En esta spec `stories.views` y su índice se reutilizan tal cual.
- Añadir `hasMore` al contrato de `/api/stories/` y `/api/search/`. Se mantiene la heurística del tamaño crudo de la respuesta.
- Recalcular las vistas sembradas desde el legacy ni compararlas con GA4.
- Eventos nuevos de GA4.

## Modelo de datos

Sin cambios de esquema. Se reutiliza:

- `stories.views` (`integer NOT NULL DEFAULT 0`) como contador acumulado. El overflow es despreciable a esta escala.
- `stories.id` (`serial`, entero) como identificador del endpoint; compatible con `Number.isInteger`.
- `stories_views_idx` sigue sirviendo al orden `views DESC` de «Most Popular»; el `UPDATE` lo mantiene al día.

La operación es un incremento atómico en una sola sentencia, así que dos visitas simultáneas nunca se pisan. Como `views` está indexado, cada incremento es un update **no-HOT** (reescribe heap e índice): a esta escala es aceptable y se anota como coste, no se toca el esquema.

## Plan de implementación

1. **Consulta.** Agregar `incrementStoryViews` en `src/db/queries.ts` con el `UPDATE ... RETURNING`. Verificación: llamarla dos veces con un `id` real devuelve totales consecutivos; con un `id` inexistente devuelve `null`.
2. **Orden determinista.** Agregar `desc(stories.id)` como último criterio a las tres consultas listadas (`views DESC, id DESC`; Related Songs: `count(tags) DESC, views DESC, id DESC`), filtrar duplicados al append en `StoryGrid` y separar el `offset` del largo de la lista. Verificación: dos llamadas seguidas a `getPopularStories` con el mismo `offset` devuelven el mismo orden; tras varios «VIEW MORE», la cuadrícula no repite `id`, no emite el warning de claves de React y sigue avanzando sin estancarse.
3. **Endpoint.** Crear `src/app/api/views/route.ts` con la validación, el 400, el 404, el `no-store` y la respuesta `{ views }`. Verificación: `curl` con body válido, `{}`, `null`, body vacío, JSON malformado, `{"storyId":"abc"}`, `0`, negativo, id inexistente y `GET` devuelven los códigos esperados; `POST /api/views/` responde 200 sin 308.
4. **Componente.** Crear `StoryViews.tsx` con el `useRef` (asignado antes del `fetch`), el `fetch` y el estado del número. Verificación: en desarrollo, un solo montaje suma exactamente 1 pese al doble efecto de React; se respetan `response.ok` y `Number.isFinite`; no hay `toLocaleString`.
5. **Hero.** Sustituir el valor estático en `StoryHero.tsx` y comprobar que el número aparece en el mismo lugar, con el mismo tamaño y el ojo al lado. Verificación: sin saltos de layout ni avisos de hidratación; el cambio visible de valor tras hidratar se acepta.
6. **ISR.** Agregar `revalidate = 60` a las cinco rutas listadas. Verificación: `npm run build` sigue generando las 75 fichas como estáticas/ISR y no aparecen errores de prerender; probar el comportamiento de ISR con `npm run build && npm run start` (en `next dev` no hay ISR).
7. **Documentación.** Actualizar `00-inventario-de-datos.md` y `01-seo.md`. Verificación: el inventario ya no afirma que `views` no se incrementa, describe los límites (no-JS, back/forward, bfcache, bots, sin deduplicación) y el documento de SEO describe SSG + ISR de 60 s por instancia con la verificación pendiente. Medir `x-nextjs-stale-time` antes de afirmar los 300 s.
8. **Cierre.** `npm run build`, `npx tsc --noEmit`, prueba end-to-end en `/read/michael-jackson/we-are-the-world/` con tres recargas espaciadas, back/forward y navegación A→B→A, revisión de que `/videos/` no incrementa y Lighthouse de escritorio en la ficha. Medir el header `x-nextjs-stale-time`. Actualizar `CLAUDE.md`. Rama nueva desde `main`; sin merge ni push sin autorización explícita (Railway autodespliega `main`).

## Criterios de aceptación

- [ ] `npm run build` y `npx tsc --noEmit` terminan sin errores ni avisos de TypeScript.
- [ ] Cargar `/read/michael-jackson/we-are-the-world/` incrementa `stories.views` en 1; tres recargas espaciadas lo incrementan en 3 (recargas en ráfaga pueden perder beacons; se acepta `>= 3`).
- [ ] El número junto al ojo en el hero muestra el total devuelto por el servidor (incluye la visita actual), no el valor congelado del build.
- [ ] El número se actualiza en pantalla en la misma carga (sin un segundo F5) y sin saltos de layout; el icono de ojo y el estilo se conservan. El cambio visible de valor tras la hidratación se acepta y no hay mismatch (sin `toLocaleString`).
- [ ] Cargar `/videos/[band]/[song]/` **no** incrementa `views`.
- [ ] `POST /api/views/` con `{"storyId": <id real>}` responde `200 {"views": <total>}` y `Cache-Control: no-store`, sin redirect 308.
- [ ] `POST /api/views/` con un cuerpo inválido (`{}`, `null`, vacío, JSON malformado, `{"storyId":"abc"}`, `{"storyId":0}`, negativo) responde 400; con un `id` inexistente responde 404; con `GET` responde 405.
- [ ] En desarrollo, un solo montaje de la ficha suma exactamente 1 (sin doble disparo de React; el `useRef` se asigna antes del `fetch`).
- [ ] Navegar en cliente de una ficha a otra incrementa ambas historias una vez cada una; volver a la primera (A→B→A) la incrementa de nuevo, porque cuenta como carga. Back/forward también cuenta; bfcache no (no remonta el componente).
- [ ] La consola del navegador no muestra errores ni avisos de hidratación en la ficha.
- [ ] Home, `/bands/[band]/`, `/tags/[tag]/` y `/videos/[band]/[song]/` regeneran sus vistas como máximo cada 60 s **por instancia** y muestran los valores actualizados tras una recarga dura pasados esos 60 s. El límite del cache del router se mide con `x-nextjs-stale-time` y queda documentado como pendiente hasta entonces.
- [ ] «VIEW MORE» y la búsqueda siguen mostrando valores frescos sin cambios de contrato.
- [ ] Dos peticiones consecutivas con el mismo `offset` devuelven el mismo orden cuando hay empates de vistas, y «VIEW MORE» nunca repite un `id` ya visible (sin warning de claves duplicadas).
- [ ] La ficha no tiene scroll horizontal a 390, 768, 1024 ni 1440 px y Lighthouse de escritorio mantiene Accessibility 100 y SEO 100.
- [ ] `docs/medicion/00-inventario-de-datos.md` describe el nuevo comportamiento y sus límites (no-JS, back/forward, bfcache, bots, anónimo sin cookies); `docs/estrategia/01-seo.md` refleja SSG + ISR por instancia y la verificación pendiente en Search Console.

## Decisiones

- **Sí:** contar cada carga de página, incluido F5. Decisión explícita del usuario; no hay deduplicación.
- **Sí:** incrementar desde el cliente con un beacon a `/api/views/` y mantener las páginas estáticas. Evita volver dinámica la ficha y conserva Performance y Lighthouse.
- **Sí:** ISR de 60 s en las rutas que muestran vistas, incluida la ficha (sidebar y Related Songs). Es el precio de que el home y las tarjetas no queden congelados hasta el próximo despliegue. Es por instancia y el valor es ajustable si se quiere más o menos frescura.
- **Sí:** el hero muestra el total devuelto por el servidor. Es el único número exacto al instante; el resto del sitio puede ir hasta un minuto atrasado.
- **Sí:** solo `/read/` incrementa. `/videos/` comparte la misma fila de `stories`; contarlo también mezclaría dos tipos de visita en un solo número.
- **Sí:** sin filtro de bots ni rate limiting. Se acepta que rastreadores y recargas inflen la cifra; los bots que no ejecutan JS no cuentan. Por eso el inventario la describe como señal de popularidad, no como métrica de tráfico.
- **Sí:** guardar el último `storyId` incrementado en un `useRef` asignado **antes** del `fetch`, en vez de una bandera booleana. Cubre el doble efecto de React en desarrollo; la navegación cliente entre fichas se cubre por el remontaje, no por el ref.
- **Sí:** fallo silencioso en el cliente. Si el endpoint no responde, la ficha se lee igual y conserva el valor del build.
- **Sí:** desempate `views DESC, id DESC` y filtrado de duplicados en `StoryGrid`. El contador vivo vuelve inestables los empates que hoy son invisibles; el desempate y el filtro evitan claves duplicadas sin cambiar el contrato de las APIs.
- **Sí:** aceptar el cache del router en navegación cliente y **medir** su límite real (`x-nextjs-stale-time`) antes de documentarlo como 300 s. Ajustar `staleTimes` afectaría a todo el sitio y multiplicaría las peticiones RSC para un dato secundario; la frescura se garantiza en carga completa y recarga.
- **Sí:** `getRelatedStories` queda `count(tags) DESC, views DESC, id DESC`; se conserva `views` como segundo criterio y el `id` solo desempata.
- **Sí:** mantener `revalidate = 60` en `/read/` pese al coste de regenerar la ficha completa; sidebar y Related Songs solo se refrescan por ISR.
- **Sí:** back/forward y A→B→A cuentan como cargas (decisión explícita del usuario); bfcache no cuenta porque no remonta el componente. Se documenta como límite.
- **No:** validar `Content-Type` ni añadir preflight/CORS; el endpoint acepta cualquier cuerpo JSON válido.
- **Sí:** medir `x-nextjs-stale-time` antes de escribir el límite del cache del router; hasta entonces queda como pendiente.
- **Sí:** documentar que `stories.views` está indexado y cada incremento es un update no-HOT; el esquema no se toca.
- **Sí:** aceptar el bucle de retroalimentación: leer una historia la sube en «Most Popular». Es la semántica pedida (vistas = popularidad), no un bug.
- **Sí:** actualizar `docs/estrategia/01-seo.md` además del inventario. `docs/` manda sobre `specs/` y declara el SSG como fundamento cerrado; dejarlo desactualizado rompería esa precedencia.
- **Sí:** verificar end-to-end contra la base de producción. No hay staging y `main` autodespliega; las pruebas suman unas pocas visitas reales, algo aceptable para una señal de popularidad. El trabajo va en rama y sin merge ni push sin autorización.
- **No:** convertir la ficha a `force-dynamic`. Cada visita consultaría todo el contenido y se perdería el cache estático.
- **No:** pedir el total a una API desde cada tarjeta. Decenas de peticiones por página para un dato secundario.
