# SPEC 38 — Memoria en producción: diagnóstico de fuga, reducción y guardarraíles

> **Estado:** Implementado en código (2026-12-28), mergeado a `main`, pusheado y desplegado en Railway: deploy `7392f5f9-1ade-4bfd-9dca-6ad473f2a49c`, commit `d55189bd3785a33dd83a2b9dfbbd6fb9f93af156`, `SUCCESS` (2026-12-28 23:53:55 UTC; verificado 2026-12-29). Pendiente: guardarraíles en Railway y medición 72 h + 7 días. `viajabus-web` se trabaja en su repo/rama propios.
> **Depende de:** SPEC 09 (fuente de la verdad, medición y MCPs), SPEC 21 (PWA/Serwist), SPEC 22 (rendimiento y caché de imágenes), SPEC 36 y SPEC 37 (álbumes, playlists y tracklist). Para `viajabus-web`: repo `/Volumes/DolphinDev/Project Azuna` (sin spec de memoria previa).
> **Fecha:** 2026-12-28
> **Proyectos:** `stories-behind-songs` (servicio Railway `next-storiesbehindsongs-web`) y `Project-Azuna` (servicio Railway `viajabus-web`).
> **Fuente de datos:** Railway MCP del proyecto `6cc72bd4-5172-49ee-8722-374bc48858cf` y `1022120e-eac2-40d3-a444-81747b083d10` (métricas del 3 dic → 28 dic 2026; comparativa 3 nov → 3 dic), bill del workspace `NEXT Projects`, código local de ambos repos en `main`.
> **Objetivo:** Determinar con evidencia si el aumento de memoria de `next-storiesbehindsongs-web` y `viajabus-web` es una fuga real o memoria de trabajo, corregir la causa que corresponda y dejar observabilidad, runbook y guardarraíles para ambos servicios.

## Resumen para decidir en 30 segundos

1. **La factura sube por uso de recursos, no por almacenamiento.** Periodo 3 dic–3 ene: $25,46 acumulados al 81,5 % y proyección $31,23 frente a $23,87 pagados en noviembre (+31 % proyectado). Volúmenes de Postgres estables (150–220 MiB); object storage y agentes casi en cero.
2. **El foco principal es `stories-behind-songs`.** La memoria promedio de `next-storiesbehindsongs-web` pasó de **109,8 MiB** (3 nov–3 dic) a **452,2 MiB** (3–28 dic), **+312 % (4,1×)**, con picos de 684–713 MiB. Desde el deploy del **5 dic** (`feat: new PWA version`) se mantiene en **450–550 MiB** de forma sostenida. No hay OOM ni crashes; límite 7,6 GiB; 1 réplica. Tras cada deploy arranca baja (159 MiB) y sube rápido (311 MiB a las ~3 h del deploy del 28 dic), pero se estabiliza alrededor de 500 MiB. La revisión rápida no encontró caches/timers/listeners de módulo en el servidor; la hipótesis principal es **memoria de trabajo/caché/GC** (también subió mucho el tráfico: red 1,5 → 2.091 B/s), a demostrar con perfilado.
3. **`Project-Azuna` / `viajabus-web` es el segundo foco y tiene un candidato concreto a fuga.** Memoria promedio 227,9 → 348,9 MiB (+53 %), CPU 0,0005 → 0,0033, red 331 → 869 B/s. En su código, `src/lib/sales/destination-origin.ts` mantiene un `Map` de módulo **sin límite de tamaño ni TTL**, indexado por `destinationCode` que llega desde la URL de `/buscar` (`?destino=...`), y además cachea resultados `null`; cada código distinto único crece el mapa para siempre. `destination-client.ts` tiene otro `Map` en memoria, pero es de componente cliente (navegador), no del servidor.
4. **Propuesta:** diagnóstico medible en ambos servicios (endpoint admin de métricas, script de carga GET local y heap snapshots), correcciones concretas con evidencia (empezando por la caché no acotada de Azuna y el pool explícito de ambos) y guardarraíles operativos en Railway. La meta de éxito acordada es **demostrar ausencia de crecimiento monotónico sin aumento de tráfico** (72 h + 7 días), sin exigir un porcentaje fijo de reducción; si se confirma una fuga, corregirla y añadir prueba de regresión.
5. **Fuera de alcance:** los otros 4 proyectos del workspace (`Craftiv-web`, `next-novacad-web`, `dipemsa-next`, `ferredip-next`), que están estables o con deriva leve. El runbook queda reutilizable para ellos.

## Petición de origen

- Investigar si alguno de los 6 proyectos de Railway tiene un problema de **memory leak** porque la factura de este mes sube más que los anteriores.
- Resultado de la investigación (2026-12-28): mayor incremento de memoria/factura en `stories-behind-songs`; segundo en `Project-Azuna`/`viajabus-web` (+53 %, con más CPU y red).
- Crear una spec para atender el incremento de memoria y la búsqueda/corrección de una posible fuga, incluyendo `viajabus-web`.

## Contexto actual (verificado el 2026-12-28)

### Evidencia de Railway

Periodo actual de facturación: **3 dic 2026 → 3 ene 2027**. Comparativa de memoria promedio (`railway.memory.byte_seconds | sum by service | rate`) y tráfico (`railway.network.tx | sum by service | rate`):

| Servicio | Memoria promedio nov | Memoria promedio dic (hasta 28) | Variación | Red tx nov → dic |
| --- | ---: | ---: | ---: | ---: |
| `next-storiesbehindsongs-web` | 109,8 MiB | **452,2 MiB** | **+312 %** | 1,5 → 2.091,9 B/s |
| `Postgres` (stories) | 47,7 MiB | 58,1 MiB | +22 % | 19,8 → 1.072,4 B/s |
| `viajabus-web` (Project-Azuna) | 227,9 MiB | **348,9 MiB** | **+53 %** | 331,2 → 868,6 B/s |
| `Postgres` (Azuna) | 33,9 MiB | 45,4 MiB | +34 % | 0,02 → 0,0 B/s |
| `project-dolphin` (Craftiv-web) | 165,7 MiB | 182,3 MiB | +10 % | 111,0 → 171,3 B/s |
| `next-novacad-web` | 356,3 MiB | 397,8 MiB | +12 % | 211,9 → 178,2 B/s |
| `next-dipemsa-web` | 510,7 MiB | 491,3 MiB | −4 % | 22.904,4 → 22.449,7 B/s |
| `next-ferredip` | 296,1 MiB | 309,4 MiB | +4 % | 1.557,7 → 2.788,0 B/s |

Detalle de `next-storiesbehindsongs-web`:

- Memoria máxima observada: **684–713 MiB**; mínimos diarios de 145–246 MiB compatibles con deploys/reinicios; promedio diario estable en 411–620 MiB desde el 5 dic.
- Cambio de nivel: el 4 dic (local) / 5 dic 00:03 UTC se desplegó `e1602d4 feat: new PWA version` (Serwist + integración PWA). La memoria pasa de ~68–110 MiB a ~470–538 MiB y se mantiene ahí.
- Deploy más reciente (28 dic 19:30 UTC): 159 → 214 → 280 → 296 → 311 MiB en ~3 h. El deploy anterior (24–28 dic) se mantuvo en 455–565 MiB.
- Logs de error (27–28 dic): sin `heap`, `OOM`, `allocation` ni `killed`; solo `SIGTERM`/errores de `npm` durante redeploys.
- ~47 deployments `REMOVED` desde el 2 dic; los builds no se cobran y el solapamiento de contenedores dura minutos, pero es contexto a cuantificar.
- Configuración del servicio: 1 réplica, builder RAILPACK, runtime V2, `npm start` (`next start`), sin `NODE_OPTIONS` ni límite de memoria configurado (límite efectivo 7,6 GiB).

Detalle de `viajabus-web`:

- Memoria máxima en el periodo ~526 MiB; promedio diario en diciembre detrás de ~300–420 MiB con caídas a 135–200 MiB compatibles con deploys/reinicios.
- El deploy estable del 26 dic (`railway up · 642c6d57`) sube de 301 → 394 MiB en las primeras ~4 h y luego oscila entre 330 y 400 MiB con deriva lenta al alza (~385–390 al cierre). CPU y red subieron en paralelo, así que parte puede ser más tráfico.
- ~50 deployments desde el 11 nov (47 `REMOVED`, 2 fallidos de build); no hay errores de OOM en logs.
- El proyecto Azuna tiene 2 servicios: `viajabus-web` y `Postgres`; el modelo de datos y el stack no son idénticos a stories (Next 16.4.5, `cacheComponents: true`, `partialPrefetching: true`, `postgres` + Drizzle, tests con vitest).

### Evidencia del código — `stories-behind-songs`

- `next.config.ts`: `cacheMaxMemorySize: 0` (sin caché LRU en memoria de ISR), `experimental.imgOptOperationCache: false`, `experimental.imgOptConcurrency: 1`, `minimumCacheTTL` de 30 días; `withSerwist` añade `serverExternalPackages` para esbuild.
- Páginas con ISR (`revalidate = 60`): home, `/read/*`, `/albums/*`, `/bands/*`, `/tags/*`, `/videos/*`, `/sitemap.xml`, `/top-the-beatles-songs/`, etc. El caché de ISR queda en filesystem (`.next/server`), no en el LRU de memoria.
- `src/db/index.ts`: `new Pool({ connectionString })` sin configuración explícita (defaults de `pg`: max 10, idleTimeout 10 s).
- `src/app/serwist/[path]/route.ts`: `createSerwistRoute` con `dynamic = "force-static"`, `dynamicParams = false`, `revalidate = false`; el paquete mantiene en módulo un `Map` con la salida compilada del service worker (~decenas de KB), no por request.
- Rutas API (`/api/views`, `/api/album-views`, `/api/search`, `/api/stories`, `/api/push/subscribe`, `/api/admin/albums`) no mantienen estado en memoria entre requests; `dotenv` y Drizzle se inicializan una vez.
- No hay `setInterval`, `globalThis`, caches de módulo ni listeners de proceso en código de servidor. `src/lib/google-translate.ts` y `/api/admin/albums` usan timers acotados por request/script.
- `src/lib/album-playlists-server.ts` lee y valida `content/album-playlists.json` (60 KB) en cada llamada, sin cachearlo en memoria.

### Evidencia del código — `viajabus-web` (`/Volumes/DolphinDev/Project Azuna`)

- `src/lib/sales/destination-origin.ts`:
  - `const stationsByOrigin = new Map<string, Promise<SaleStation[]>>()` indexado por `${company.id}:${originCode}` (orígenes del catálogo, acotado en principio).
  - `const matchesByDestination = new Map<string, Promise<DestinationOriginMatch | null>>()` indexado por `${company.id}:${destinationCode}`.
  - `findOriginForDestination(company, destinationCode)` se llama desde `src/app/(es)/buscar/page.tsx` cuando la URL trae `destino` sin `origen`. `destinationCode` viene de `parseSaleQuery(params, company)` (`params.destino`), es decir, **texto arbitrario del usuario**.
  - El mapa no tiene límite de entradas, TTL ni invalidación; también guarda promesas resueltas a `null`. Cada valor único de `destino` (incluidos bots/escaneos) deja una entrada permanente; además `searchOrigin` recorre todos los orígenes y deja cargados sus destinos en `stationsByOrigin`. Es un candidato directo a fuga de memoria de servidor (H2).
  - Tests existentes con `clearDestinationOriginCache()` para limpiar entre pruebas.
- `src/lib/sales/destination-client.ts`: `const cache = new Map<string, Promise<SaleStation[]>>()`; se importa desde `src/components/sales/sale-box.tsx` (componente cliente), por lo que es memoria del navegador, no del proceso de Railway. No es objetivo principal de esta spec, aunque se puede acotar/limpiar si no añade riesgo.
- `src/lib/db/client.ts`: singleton en `globalThis` con `postgres(connectionString, { prepare: false })` (librería `postgres` + Drizzle), sin límites explícitos de pool/idle timeout. Candidato H4.
- `src/app/api/health/route.ts` es público y mínimo (`{ ok: true, service: 'viajabus' }`). No hay auth admin existente; `src/proxy.ts` solo valida rutas de landings/ciudades/oficinas. El nuevo endpoint de métricas necesita su propia protección (`RUNTIME_METRICS_TOKEN`).
- El repo usa vitest (`npm test` = `vitest run`), lint y `npm run verify` como predeploy.

### Hipótesis a validar o descartar

| Id | Hipótesis | Señal que la confirma | Señal que la descarta |
| --- | --- | --- | --- |
| H1 | **Memoria de trabajo/caché normal** (módulos cargados, RSC, buffers de Sharp, JIT y GC) que sube con el tráfico y se estabiliza | Meseta estable durante días; memoria por request estable o decreciente; heap snapshot dominado por módulos/cachés de framework; al bajar el tráfico baja la presión | Crecimiento monotónico sin tráfico nuevo; objetos retenidos que crecen indefinidamente |
| H2 | **Fuga en código de aplicación** (caché/lista/timer/listener no acotado) | Crecimiento con carga constante; heap snapshot muestra estructuras propias creciendo; retenido tras GC forzado. En Azuna: `matchesByDestination` crece con cada `?destino=` único | `heapUsed` se estabiliza tras GC; snapshot sin acumulación de objetos de la app; mapa de Azuna acotado y estable |
| H3 | **Retención del runtime Next/Serwist** (módulos de ruta, caché RSC, mapa compilado de Serwist) | Diferencia de crecimiento al golpear `/serwist/sw.js` o ciertas rutas; snapshot con estructuras de Next/Serwist | Memoria igual con/sin esas rutas y sin acumulación en snapshots comparados |
| H4 | **Pool/conexiones Postgres** | Pool/conexiones crecen o no se liberan; conexiones abiertas en la BD | Pool estable (≤ max, idle → 0 en reposo) |
| H5 | **Solapamiento/churn de deploys** | Diferencia de promedio al normalizar por tiempo de vida de cada deployment; solapamientos largos en logs | Memoria estable en periodos largos sin deploys (9–11 dic, 25–27 dic) |

> En `stories-behind-songs` la evidencia actual favorece **H1** (meseta de ~500 MiB durante 23 días, deploy nuevo subiendo rápido y luego estabilizándose, sin OOM, tráfico mucho mayor que en noviembre), pero no se cierra hasta tener perfilado y prueba de carga. En `viajabus-web` hay que probar **H2** (caché no acotada de `destination-origin.ts`) y **H4** (pool de `postgres`).

## Decisiones cerradas en el grilling (2026-12-28)

1. **Enfoque: diagnóstico primero.** Se miden ambos servicios con instrumentación, prueba de carga local y heap snapshots; se aplican primero las piezas de bajo riesgo (endpoint de métricas, pool explícito, caché acotada de Azuna) y cualquier corrección adicional solo si la evidencia la respalda. No se fuerza un límite de memoria ni un cambio de runtime a ciegas.
2. **Endpoint de métricas autorizado en ambos proyectos.** `GET /api/admin/runtime-metrics/` en cada repo:
   - `stories-behind-songs`: protegido por la auth básica admin existente (`ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD` vía `src/proxy.ts`; 401 sin auth, 503 si faltan credenciales).
   - `viajabus-web`: protegido con token Bearer `RUNTIME_METRICS_TOKEN` (variable de entorno en Railway, mínimo 32 caracteres, comparación en tiempo constante; 401/404 sin token válido y 404/503 si la variable falta, fallando cerrado). Sin secretos en la respuesta.
   - Ambos: `runtime = "nodejs"`, `dynamic = "force-dynamic"`, `Cache-Control: no-store`; devuelven `timestamp`, `uptimeSeconds`, `nodeVersion`, `commit`/`deploymentId` si existen (`RAILWAY_GIT_COMMIT_SHA`/`RAILWAY_DEPLOYMENT_ID`, o `local`), `memory` (`rss`, `heapTotal`, `heapUsed`, `external`, `arrayBuffers`, `heapUsedRatio`) y, donde aplique, stats del pool (`pgPool.totalCount`/`idleCount`/`waitingCount` en stories; en Azuna, lo que exponga `postgres` o `null` documentado).
3. **Alcance ampliado a `viajabus-web` con tratamiento completo.** Se toca también el repo `/Volumes/DolphinDev/Project Azuna` (rama y commit propios) con endpoint de métricas, pool explícito de `postgres`, script de carga local, diagnóstico con heap snapshots, correcciones concretas y documentación operativa. La spec 38 sigue siendo el documento maestro en el repo de stories.
4. **Prueba local solo lectura.** `mem:probe` hace únicamente GET/SELECT contra la build local y la `DATABASE_URL` ya configurada en `.env` de cada repo; nunca llama a endpoints POST (vistas, push, altas) ni ejecuta migraciones/escrituras. Se documenta esta condición en el runbook.
5. **Meta de éxito: sin crecimiento monotónico.** En Railway, a 72 h y 7 días tras el deploy, la memoria de cada servicio debe estabilizarse o decrecer con tráfico comparable: sin crecimiento sostenido de `heapUsed`/RSS sin aumento de tráfico tras el warm-up. No se exige un porcentaje fijo de reducción. Si se confirma una fuga (H2/H3/H4), la corrección debe llevar prueba de regresión y evidencia antes/después.
6. **Guardarraíles tras la línea base.** Configurar alerta de uso del workspace `NEXT Projects` en Railway (~$35–40/mes, antes del salto proyectado actual) y, después de medir, evaluar un límite de memoria del servicio a ~2× el pico estable observado (propuesta inicial para `next-storiesbehindsongs-web`: 1,5 GiB; para `viajabus-web`: fijar tras medir). Documentar valor, fecha y cómo revertir si provoca reinicios/OOM.
7. **Implementar, desplegar y medir.** Se aprueban ramas, deploy a producción y lectura de Railway a 72 h y 7 días para ambos servicios, con el protocolo del runbook.
8. **Corrección concreta esperada en Azuna (`destination-origin.ts`).** Acotar `matchesByDestination` con un límite de entradas + TTL (p. ej. LRU/TTL de 200 entradas y 5–10 min), no cachear indefinidamente resultados `null` y eliminar promesas rechazadas; acotar/validar también `stationsByOrigin` (solo cargas exitosas, sin promesas rechazadas retenidas). Mantener el comportamiento funcional de `/buscar` y cubrirlo con tests de vitest (evicción, expiración, `null`, rechazo, búsqueda válida). `destination-client.ts` (cliente) queda fuera salvo limpieza simple sin riesgo.
9. **Pool explícito en ambos.** En stories: `buildPoolConfig` puro para `pg` con `max: 5`, `idleTimeoutMillis: 10_000`, `connectionTimeoutMillis: 10_000`, overrides por env validados y tests. En Azuna: configuración explícita de `postgres` (`max` acotado, `idle_timeout`, `connect_timeout`; mantener `prepare: false`) mediante helper puro con tests y overrides por env.
10. **Runbook permanente en ambos repos.** `docs/operacion/13-memoria-y-fugas.md` en stories y un documento equivalente en `docs/technical/` de Project Azuna, con consultas RailQL de referencia, cómo ejecutar `mem:probe`, cómo capturar/leer heap snapshots, umbral de “fuga” (crecimiento sostenido de `heapUsed`/RSS > 10 %/h sin aumento de tráfico tras warm-up, o retención tras GC), acciones y cómo replicar el método en los otros proyectos.

## Alcance

**Dentro:**

- Servicio `next-storiesbehindsongs-web` (repo actual).
- Servicio `viajabus-web` (repo `/Volumes/DolphinDev/Project Azuna`).
- Endpoint admin de métricas de runtime en ambos, configuración explícita de pools, script de carga local (`mem:probe`), tests puros, diagnóstico con heap snapshots y correcciones de fuga que surjan de la evidencia (incluida la caché no acotada de Azuna).
- Runbooks operativos y guardarraíles en Railway para ambos servicios/workspace.

**Fuera de alcance:**

- Los otros 4 proyectos del workspace (`Craftiv-web`, `next-novacad-web`, `dipemsa-next`, `ferredip-next`); se documenta el método reutilizable.
- Memoria de cliente/navegador (incluido `destination-client.ts` salvo limpieza trivial) y rendimiento frontend.
- Cambiar de plan de Railway, de runtime, de versión de Node o de arquitectura (réplicas, serverless, migrar de `next start`).
- Reducir tráfico, SEO, anuncios o contenido para bajar el uso.
- Alterar el comportamiento funcional de la PWA, ISR, imágenes, rutas API o el flujo de venta de boletos.
- Penalizar o limitar la experiencia del usuario para ahorrar memoria.

## Plan de implementación

Cada paso deja el repo correspondiente en estado funcional y es commitable por separado.

1. **Stories — pool explícito.** Crear `src/db/pool-config.ts` + `src/db/pool-config.test.ts`; wiring en `src/db/index.ts` exportando `pool`; actualizar `.env.example`. Verificar: tests pasan y `next dev/build` arranca.
2. **Stories — endpoint de métricas.** Crear `src/app/api/admin/runtime-metrics/route.ts` con la auth admin existente y stats de `pool`; test de 401/503/200 y `no-store`. Verificar con `curl` local con credenciales.
3. **Stories — probe de memoria.** Crear `scripts/memory-probe.mjs` + script npm `mem:probe` + `scripts/memory-probe.test.mjs` puro (parseo/agregación de muestras). Ejecutar contra `npm run build && npm start` con rutas GET representativas.
4. **Stories — diagnóstico.** Correr la prueba (mín. 30–60 min; ideal bucle de 24 h equivalentes), capturar snapshots comparativos y clasificar H1–H5; documentar hallazgos preliminares en `docs/operacion/13-memoria-y-fugas.md`. Aplicar solo las correcciones que la evidencia justifique (next.config, Serwist, etc.).
5. **Azuna — auth + endpoint de métricas.** Crear helper de token `RUNTIME_METRICS_TOKEN` (comparación en tiempo constante, fallo cerrado), ruta `src/app/api/admin/runtime-metrics/route.ts` y tests vitest (401/404/503/200, sin secretos, `no-store`). Añadir la variable a `.env.example`.
6. **Azuna — pool explícito.** Extraer helper puro de configuración de `postgres` y aplicarlo en `src/lib/db/client.ts`; tests vitest de defaults/overrides.
7. **Azuna — acotar caché de `destination-origin`.** Implementar límite + TTL en `matchesByDestination` (sin cachear `null` indefinidamente y sin retener rechazos), acotar `stationsByOrigin` y añadir tests de evicción/expiración/errores; verificar `/buscar?destino=...` con casos válidos, inválidos y repetidos.
8. **Azuna — probe + diagnóstico.** Añadir `scripts/memory-probe.mjs` (mismo contrato que stories, solo GET de lectura; en Azuna las rutas representativas incluyen home, landings, `/buscar`, etc.) y script npm; ejecutar build local, medir memoria antes/después del fix con tráfico controlado y documentar en `docs/technical/13-memoria-y-fugas.md`.
9. **Ambos — guardarraíles y deploy/medición.** Pasar suites (`npm test`, `tsc --noEmit` en stories; `npm test`/lint/build/verify en Azuna; `npm run build`/lint en ambos), abrir ramas y commits por repo, desplegar, configurar alerta de uso y evaluar límite de memoria tras la línea base; leer Railway a 72 h y 7 días y registrar resultados en los runbooks/`specs/TODO.md`.

## Archivos previstos

**Stories-behind-songs (repo actual):**

- `src/app/api/admin/runtime-metrics/route.ts` — endpoint admin de métricas (nuevo).
- `src/db/index.ts` — usar configuración explícita del pool y exportar `pool`.
- `src/db/pool-config.ts` + `src/db/pool-config.test.ts` — configuración pura y tests.
- `scripts/memory-probe.mjs` (+ test puro si aplica), `package.json` — comando `mem:probe`.
- `.env.example` — variables opcionales del pool.
- `docs/operacion/13-memoria-y-fugas.md` — runbook y diagnóstico (nuevo); enlace en `docs/README.md`.
- `next.config.ts` / `src/app/serwist/[path]/route.ts` — solo si H1/H3 lo justifican con evidencia.
- `CLAUDE.md` y `specs/TODO.md` — actualizar al implementar.

**Project-Azuna / viajabus-web (`/Volumes/DolphinDev/Project Azuna`):**

- `src/app/api/admin/runtime-metrics/route.ts` + helper de auth por token y sus tests — nuevos.
- `src/lib/db/client.ts` + helper de configuración del pool y tests — modificación.
- `src/lib/sales/destination-origin.ts` + tests — acotar cachés.
- `scripts/memory-probe.mjs`, `package.json` — comando `mem:probe`.
- `.env.example` — `RUNTIME_METRICS_TOKEN` y variables opcionales del pool.
- `docs/technical/13-memoria-y-fugas.md` (o nombre equivalente en su estructura) — runbook y diagnóstico.
- `next.config.ts` y otros — solo si la evidencia lo justifica.

## Criterios de aceptación

- [x] Stories: `GET /api/admin/runtime-metrics/` responde 401 sin credenciales, 503 si no hay credenciales admin configuradas y 200 con JSON (`memory`, `pgPool`, `uptimeSeconds`, `nodeVersion`, `timestamp`) con credenciales válidas; `Cache-Control: no-store` y sin secretos. (Verificado con tests y `curl` local.)
- [ ] Azuna: `GET /api/admin/runtime-metrics/` falla cerrado sin `RUNTIME_METRICS_TOKEN` configurado, responde 401/404 con token ausente/incorrecto y 200 con JSON de métricas con token válido; sin secretos ni `no-store` incumplido.
- [x] Stories: `pool-config.ts` define `max: 5`, `idleTimeoutMillis: 10000`, `connectionTimeoutMillis: 10000` por defecto, admite overrides validados por env y tiene tests que pasan; `src/db/index.ts` lo usa y expone `pool`.
- [ ] Azuna: `src/lib/db/client.ts` configura el pool de `postgres` de forma explícita y acotada (max/idle/connect timeout, mantiene `prepare: false`), con helper puro y tests de defaults/overrides.
- [ ] Azuna: `matchesByDestination` está acotado por tamaño y TTL, no retiene `null` indefinidamente ni promesas rechazadas; `stationsByOrigin` evita retener rechazos; tests de vitest cubren evicción/expiración/`null`/rechazo y la búsqueda válida de origen sigue devolviendo el mismo resultado.
- [ ] Ambos: `npm run mem:probe` ejecuta una prueba local contra build de producción con rutas GET de solo lectura, registra resumen con evolución de `rss`/`heapUsed`, memoria por 1.000 requests y pendiente tras warm-up, y no llama a endpoints POST ni escribe en BD. (Stories implementado y ejecutado en local; `viajabus-web` en su rama.)
- [ ] Existe diagnóstico documentado para stories y para Azuna con: línea base Railway, resultado de la prueba local, hallazgos de heap snapshots, clasificación razonada de H1–H5 y decisión de correcciones aplicadas (o por qué no aplicaron). (Stories documentado en `docs/operacion/13-memoria-y-fugas.md`: probe local, 3 snapshots y clasificación H1; Azuna en su repo.)
- [ ] Si se confirma una causa corregible (H2/H3/H4), queda corregida en código/config con prueba de regresión o verificación reproducible; si la evidencia concluye H1, queda documentado con datos y guardarraíl activo. (Stories: evidencia local H1 documentada; guardarraíl de Railway pendiente de configurar tras el deploy.)
- [ ] Medición post-deploy de Railway a 72 h y 7 días para ambos servicios: sin crecimiento monotónico de memoria sin aumento de tráfico; sin OOM ni crashes nuevos; resultados registrados.
- [ ] Guardarraíles aplicados y documentados: alerta de uso del workspace configurada y decisión explícita sobre el límite de memoria de cada servicio (valor, fecha y reversión).
- [x] En stories: `npm test`, `tsc --noEmit`, `npm run lint` y `npm run build` pasan. En Azuna: `npm test`, `lint`, `build`/`verify` pasan sin regresiones. (Stories: 260/260, `tsc --noEmit`, lint 0 errores, build OK; Azuna en su rama.)
- [x] Runbooks actualizados con consultas RailQL, comandos, umbral de actuación y enlace correspondiente en la documentación de cada repo. (Stories: `docs/operacion/13-memoria-y-fugas.md` enlazado en `docs/README.md`; Azuna en su rama.)

## Riesgos y mitigaciones

- **Confundir tráfico con fuga:** normalizar memoria por tráfico/requests y usar carga controlada con y sin tráfico; no comparar promedios brutos de meses con tráfico muy distinto.
- **Cambio de caché en Azuna altera la búsqueda de origen:** mantener el contrato de `findOriginForDestination` (mismos resultados para códigos válidos/inválidos); cubrir con tests y prueba manual de `/buscar?destino=...`; si un código nuevo tarda más al no cachearse, el TTL/LRU lo acota.
- **Exponer información interna:** endpoint bajo auth/admin o token Bearer, solo métricas agregadas, `no-store`, sin variables de entorno ni datos de negocio; sin credenciales/token responde cerrado.
- **Token de métricas en Azuna:** se configura en Railway como variable secreta, no se commitea ni se registra en logs; rotación documentada.
- **Heap snapshots con secretos:** se generan y analizan fuera del repo; no se commitean; revisar antes de compartir.
- **Prueba local contra la BD configurada:** el script es solo GET/SELECT y se documenta que no ejecuta POST ni migraciones; no usar endpoints de vistas/push/admin en el probe.
- **Bajar el `max` del pool afecta concurrencia:** defaults acotados con overrides por entorno; medir latencia/errores en local antes de fijar valores.
- **Límite de memoria demasiado bajo:** no se configura antes de la línea base; usar ~2× el pico observado, verificar que no hay OOM/reinicios en 7 días y documentar reversión.
- **Dos repos independientes:** ramas, commits, tests y deploys separados por repo; coordinar la medición de Railway por servicio; no mezclar cambios de Azuna en el commit de stories.
- **Falso negativo por snapshot incompleto:** comparar al menos tres snapshots y repetir la prueba; documentar límites del método.

## Referencias

**Stories-behind-songs:**

- `next.config.ts` — caché LRU desactivado, optimizador de imágenes y `withSerwist`.
- `src/app/serwist/[path]/route.ts` — ruta estática de Serwist.
- `src/db/index.ts`, `src/db/queries.ts`, `src/app/api/views/route.ts`, `src/app/api/album-views/route.ts`, `src/app/api/search/route.ts`, `src/app/api/stories/route.ts`, `src/app/api/push/subscribe/route.ts`, `src/app/api/admin/albums/route.ts`.
- `src/lib/admin-auth.ts`, `src/proxy.ts` — protección admin.
- `src/lib/album-playlists-server.ts` — lectura de snapshot por request.
- `docs/operacion/07-pwa.md`, `docs/operacion/12-auditoria-videos-albumes.md`.
- Commits relevantes: `e1602d4` (`feat: new PWA version`, 2026-12-04), `32730a5` (`feat(perf): youtube facade, lazy ad blocks and perf audit`, 2026-12-07), `d5226e8` (`fix(perf): allow /covers in the image optimizer...`), `d9ac676` y siguientes.

**Project-Azuna / viajabus-web:**

- `/Volumes/DolphinDev/Project Azuna/src/lib/sales/destination-origin.ts`, `src/lib/sales/destination-client.ts`, `src/app/(es)/buscar/page.tsx`, `src/lib/sales/sale-link.ts`.
- `/Volumes/DolphinDev/Project Azuna/src/lib/db/client.ts`, `src/app/api/health/route.ts`, `src/proxy.ts`, `next.config.ts`, `package.json`.

**Especificaciones y datos:**

- SPEC 09 (medición y MCPs), SPEC 21 (PWA), SPEC 22 (rendimiento), SPEC 36/37 (álbumes y playlists).
- Railway MCP: `get-bill` del workspace `NEXT Projects` (`4f8cb0e1-6068-4cb1-9a20-72af5c3c5610`), `railql-schema`, `railql-query` con `railway.memory.usage`, `railway.memory.limit`, `railway.memory.byte_seconds`, `railway.network.tx`, `list-deployments`, `describe-service`.
