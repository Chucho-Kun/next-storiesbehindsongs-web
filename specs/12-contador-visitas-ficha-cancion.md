# SPEC 12 — Contador de visitas en vivo en las fichas de canción

> **Estado:** Aprobado - falta grilling 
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
  - `getPopularStories`, `searchStories` y `getRelatedStories` agregan `desc(stories.id)` como desempate después de `views DESC` (en Related Songs, después de `count(tags)`). Hoy los empates los resuelve Postgres de forma arbitraria; con el contador vivo eso puede hacer que una historia salte de bloque entre dos peticiones.
  - `StoryGrid` descarta, al recibir «VIEW MORE», las historias cuyo `id` ya está en la lista (los totales de vistas pueden cambiar entre el render inicial y la petición de la página siguiente). `hasMore` se sigue calculando con el tamaño crudo de la respuesta.
  - El `offset` deja de derivarse de `stories.length` y pasa a un contador propio que avanza con el tamaño crudo de cada respuesta; si se derivara de la lista filtrada, el siguiente «VIEW MORE» volvería a pedir filas ya consumidas y la cuadrícula se estancaría.
- **Endpoint (`src/app/api/views/route.ts`, nuevo).**
  - Solo `POST` (cualquier otro método responde 405 automáticamente).
  - Cuerpo JSON `{ "storyId": number }`; se valida `Number.isInteger` y `> 0`; cuerpo inválido o ausente → `400 { error: "Invalid storyId" }`.
  - `id` inexistente → `404 { error: "Story not found" }`.
  - Éxito → `200 { views: number }` con `Cache-Control: no-store`.
  - Error inesperado de base de datos → `500 { error: "Internal error" }`; el cliente conserva el valor inicial.
  - Sin autenticación, sin rate limit y sin filtro de bots (decisión del usuario: cada carga cuenta).
- **Componente de cliente (`src/shared/ui/StoryViews.tsx`, nuevo).**
  - `"use client"`; props `{ storyId: number; initialViews: number }`.
  - Renderiza solo el número, para conservar intacto el contenedor, la tipografía y el icono de ojo que ya viven en `StoryHero`.
  - En el primer render muestra `initialViews`, así el HTML del servidor y la hidratación coinciden.
  - Al montar hace `POST /api/views/` con `{ storyId }`, `cache: "no-store"` y `keepalive: true`; al responder reemplaza el número con `views` del servidor.
  - Dispara **una vez por historia**: un `useRef` guarda el último `storyId` incrementado. Esto evita el doble efecto de React en desarrollo y, a la vez, permite que la navegación cliente entre dos fichas distintas incremente la segunda.
  - Si la petición falla, conserva `initialViews` y no muestra error (el contador no debe romper la lectura).
- **Integración en el hero (`src/shared/sections/StoryHero.tsx`).**
  - Se reemplaza `{story.views}` por `<StoryViews storyId={story.id} initialViews={story.views} />` dentro del `<span>` existente. El icono y el resto del bloque de fecha no cambian.
- **Frescura del resto del sitio (ISR).**
  - `export const revalidate = 60;` en las rutas que muestran `views` con datos de Postgres:
    - `src/app/page.tsx` (home: Recent y Most Popular).
    - `src/app/read/[band]/[song]/page.tsx` (hero, sidebar y Related Songs).
    - `src/app/bands/[band]/page.tsx` (StoryGrid).
    - `src/app/tags/[tag]/page.tsx` (StoryGrid).
    - `src/app/videos/[band]/[song]/page.tsx` (VideoHero y fichas relacionadas).
  - Las páginas siguen generándose en el build (`generateStaticParams` no cambia); ISR solo las regenera como máximo una vez por minuto.
  - `/api/stories/` y `/api/search/` ya consultan Postgres en cada petición, así que el «VIEW MORE» y la búsqueda muestran valores frescos sin tocar las rutas (solo cambia su `ORDER BY`).
- **Documentación (`docs/` manda sobre `specs/`).**
  - `docs/medicion/00-inventario-de-datos.md`: quitar la advertencia de que `views` no se incrementa y explicar el nuevo comportamiento, sus límites (bots, recargas, sin deduplicación) y que sigue sin ser una métrica de tráfico comparable con GA4.
  - `docs/estrategia/01-seo.md`: actualizar el estado técnico de «SSG» a SSG con ISR de 60 s en las rutas que muestran vistas, y dejar anotado que la verificación en Search Console queda pendiente hasta desplegar (hoy el dominio sirve el sitio legacy).
  - `CLAUDE.md`: agregar el bloque de estado de SPEC 12 al terminar la implementación, con la verificación en Search Console como pendiente explícito.

**Fuera de alcance (para specs futuras):**

- Deduplicación por sesión, cookie, IP o día; filtro de bots o de rastreadores; rate limiting o protección antiabuso del endpoint.
- Incrementar el contador desde `/videos/[band]/[song]/` (comparte la misma fila de `stories`; contaría dos veces la misma historia).
- Contadores en vivo por tarjeta en home, bandas, tags, búsqueda y sidebar (cada tarjeta pediría su propio total; castiga LCP).
- Paginación por cursor en «Most Popular» o en la búsqueda. El desempate por `id` y el filtrado de duplicados en `StoryGrid` evitan las claves repetidas; si una historia cruza el corte entre dos páginas, la cuadrícula puede mostrar 39 en lugar de 40 y esa historia «desaparecer», pero nunca se duplica. Se acepta y se anota como límite del `offset`.
- Cambiar `experimental.staleTimes` en `next.config.ts`. El cache del router puede servir una ruta ISR hasta 300 s en navegación cliente; se verifica la frescura con recarga dura y se documenta el límite, en vez de forzar más peticiones RSC en todo el sitio.
- Cambios de esquema, migraciones o seed. `stories.views` y su índice `stories_views_idx` se reutilizan tal cual.
- Recalcular las vistas sembradas desde el legacy ni compararlas con GA4.
- Eventos nuevos de GA4.

## Modelo de datos

Sin cambios de esquema. Se reutiliza:

- `stories.views` (`integer NOT NULL DEFAULT 0`) como contador acumulado.
- `stories.id` como identificador del endpoint.
- `stories_views_idx` sigue sirviendo al orden `views DESC` de «Most Popular»; el `UPDATE` lo mantiene al día.

La operación es un incremento atómico en una sola sentencia, así que dos visitas simultáneas nunca se pisan.

## Plan de implementación

1. **Consulta.** Agregar `incrementStoryViews` en `src/db/queries.ts` con el `UPDATE ... RETURNING`. Verificación: llamarla dos veces con un `id` real devuelve totales consecutivos; con un `id` inexistente devuelve `null`.
2. **Orden determinista.** Agregar `desc(stories.id)` a las tres consultas listadas, filtrar duplicados al append en `StoryGrid` y separar el `offset` del largo de la lista. Verificación: dos llamadas seguidas a `getPopularStories` con el mismo `offset` devuelven el mismo orden; tras varios «VIEW MORE», la cuadrícula no repite `id`, no emite el warning de claves de React y sigue avanzando sin estancarse.
3. **Endpoint.** Crear `src/app/api/views/route.ts` con la validación, el 400, el 404, el `no-store` y la respuesta `{ views }`. Verificación: los `curl` del criterio de aceptación devuelven los códigos esperados.
4. **Componente.** Crear `StoryViews.tsx` con el `useRef`, el `fetch` y el estado del número. Verificación: en desarrollo, un solo montaje suma exactamente 1 pese al doble efecto de React.
5. **Hero.** Sustituir el valor estático en `StoryHero.tsx` y comprobar que el número aparece en el mismo lugar, con el mismo tamaño y el ojo al lado. Verificación: sin saltos de layout ni avisos de hidratación.
6. **ISR.** Agregar `revalidate = 60` a las cinco rutas listadas. Verificación: `npm run build` sigue generando las 75 fichas como estáticas/ISR y no aparecen errores de prerender.
7. **Documentación.** Actualizar `00-inventario-de-datos.md` y `01-seo.md`. Verificación: el inventario ya no afirma que `views` no se incrementa y el documento de SEO describe SSG + ISR y la verificación pendiente.
8. **Cierre.** `npm run build`, `npx tsc --noEmit`, prueba end-to-end en `/read/michael-jackson/we-are-the-world/` con tres recargas, revisión de que `/videos/` no incrementa y Lighthouse de escritorio en la ficha. Actualizar `CLAUDE.md`. Rama nueva desde `main`; sin merge ni push sin autorización explícita (Railway autodespliega `main`).

## Criterios de aceptación

- [ ] `npm run build` y `npx tsc --noEmit` terminan sin errores ni avisos de TypeScript.
- [ ] Cargar `/read/michael-jackson/we-are-the-world/` incrementa `stories.views` en 1; tres recargas lo incrementan en 3.
- [ ] El número junto al ojo en el hero muestra el total devuelto por el servidor (incluye la visita actual), no el valor congelado del build.
- [ ] El número se actualiza en pantalla en la misma carga (sin un segundo F5) y sin saltos de layout; el icono de ojo y el estilo se conservan.
- [ ] Cargar `/videos/[band]/[song]/` **no** incrementa `views`.
- [ ] `POST /api/views/` con `{"storyId": <id real>}` responde `200 {"views": <total>}` y `Cache-Control: no-store`.
- [ ] `POST /api/views/` con un cuerpo inválido (`{}`, `{"storyId":"abc"}`, `{"storyId":0}`) responde 400; con un `id` inexistente responde 404; con `GET` responde 405.
- [ ] En desarrollo, un solo montaje de la ficha suma exactamente 1 (sin doble disparo de React).
- [ ] Navegar en cliente de una ficha a otra incrementa ambas historias una vez cada una.
- [ ] La consola del navegador no muestra errores ni avisos de hidratación en la ficha.
- [ ] Home, `/bands/[band]/`, `/tags/[tag]/` y `/videos/[band]/[song]/` regeneran sus vistas como máximo cada 60 s y muestran los valores actualizados tras una recarga dura pasados esos 60 s. La navegación cliente puede servir una copia de hasta 300 s (cache del router) y se acepta como límite.
- [ ] «VIEW MORE» y la búsqueda siguen mostrando valores frescos sin cambios de contrato.
- [ ] Dos peticiones consecutivas con el mismo `offset` devuelven el mismo orden cuando hay empates de vistas, y «VIEW MORE» nunca repite un `id` ya visible (sin warning de claves duplicadas).
- [ ] La ficha no tiene scroll horizontal a 390, 768, 1024 ni 1440 px y Lighthouse de escritorio mantiene Accessibility 100 y SEO 100.
- [ ] `docs/medicion/00-inventario-de-datos.md` describe el nuevo comportamiento y sus límites; `docs/estrategia/01-seo.md` refleja SSG + ISR y la verificación pendiente en Search Console.

## Decisiones

- **Sí:** contar cada carga de página, incluido F5. Decisión explícita del usuario; no hay deduplicación.
- **Sí:** incrementar desde el cliente con un beacon a `/api/views/` y mantener las páginas estáticas. Evita volver dinámica la ficha y conserva Performance y Lighthouse.
- **Sí:** ISR de 60 s en las rutas que muestran vistas. Es el precio de que el home y las tarjetas no queden congelados hasta el próximo despliegue. El valor es ajustable si se quiere más o menos frescura.
- **Sí:** el hero muestra el total devuelto por el servidor. Es el único número exacto al instante; el resto del sitio puede ir hasta un minuto atrasado.
- **Sí:** solo `/read/` incrementa. `/videos/` comparte la misma fila de `stories`; contarlo también mezclaría dos tipos de visita en un solo número.
- **Sí:** sin filtro de bots ni rate limiting. Se acepta que rastreadores y recargas inflen la cifra; por eso el inventario la describe como señal de popularidad, no como métrica de tráfico.
- **Sí:** guardar el último `storyId` incrementado en un `useRef` en vez de una bandera booleana. Cubre el doble efecto de React en desarrollo y la navegación cliente entre fichas.
- **Sí:** fallo silencioso en el cliente. Si el endpoint no responde, la ficha se lee igual y conserva el valor del build.
- **Sí:** desempate `views DESC, id DESC` y filtrado de duplicados en `StoryGrid`. El contador vivo vuelve inestables los empates que hoy son invisibles; el desempate y el filtro evitan claves duplicadas sin cambiar el contrato de las APIs.
- **Sí:** aceptar el cache del router (hasta 300 s) en navegación cliente. Ajustar `staleTimes` afectaría a todo el sitio y multiplicaría las peticiones RSC para un dato secundario; la frescura se garantiza en carga completa y recarga.
- **Sí:** actualizar `docs/estrategia/01-seo.md` además del inventario. `docs/` manda sobre `specs/` y declara el SSG como fundamento cerrado; dejarlo desactualizado rompería esa precedencia.
- **Sí:** verificar end-to-end contra la base de producción. No hay staging y `main` autodespliega; las pruebas suman unas pocas visitas reales, algo aceptable para una señal de popularidad. El trabajo va en rama y sin merge ni push sin autorización.
- **No:** convertir la ficha a `force-dynamic`. Cada visita consultaría todo el contenido y se perdería el cache estático.
- **No:** pedir el total a una API desde cada tarjeta. Decenas de peticiones por página para un dato secundario.
