# Memoria en producción: diagnóstico de fuga y guardarraíles (SPEC 38)

> **Estado:** Vigente — instrumentación y correcciones de bajo riesgo implementadas y **desplegadas en Railway** (deploy `7392f5f9-1ade-4bfd-9dca-6ad473f2a49c`, commit `d55189b`, `SUCCESS`, 2026-12-28 23:53 UTC); pendientes guardarraíles de Railway y medición 72 h + 7 días (72 h: 2027-01-01 23:53 UTC; 7 días: 2027-01-05 23:53 UTC).
> **Última actualización:** 2026-12-29
> **Responsable:** operación técnica (stories-behind-songs)

## Contexto

El uso de memoria de `next-storiesbehindsongs-web` pasó de **109,8 MiB** de
promedio (3 nov–3 dic 2026) a **452,2 MiB** (3–28 dic), **+312 % (4,1×)**, con
picos de 684–713 MiB. No hay OOM ni crashes; el límite observado es 7,6 GiB y
hay 1 réplica. El cambio de nivel coincide con el deploy del **5 dic**
(`e1602d4 feat: new PWA version`, Serwist): tras cada deploy la memoria arranca
baja (159 MiB al deploy del 28 dic) y sube rápido a 280–311 MiB en ~3 h, para
estabilizarse alrededor de 450–550 MiB. La factura del workspace sube por uso de
recursos y el tráfico también creció (red 1,5 → 2.091,9 B/s), así que un
promedio mensual bruto no distingue tráfico de fuga.

La evidencia actual favorece **H1** (memoria de trabajo/caché/GC que se
estabiliza), pero no se cierra hasta tener perfilado y prueba de carga.

### Deploy y verificación en producción (2026-12-29)

- **Git:** `main` = `origin/main` = `d55189b` (`feat(spec-38): instrumentación
  de memoria, pool explícito y runbook`), que incluye también SPEC 36
  (`7ccfc49`, `f2d9fe4`, `9e23ab6`) y SPEC 37 (`b9ba03c`). No quedaron ramas de
  features pendientes ni merges por hacer al 2026-12-29.
- **Railway:** proyecto `stories-behind-songs`, servicio
  `next-storiesbehindsongs-web`, entorno `production`; deployment
  `7392f5f9-1ade-4bfd-9dca-6ad473f2a49c`, commit
  `d55189bd3785a33dd83a2b9dfbbd6fb9f93af156`, `SUCCESS` (creado
  2026-12-28T23:53:55Z, actualizado 23:56:07Z), 1 réplica online, 0 issues.
- **Comprobación HTTP (2026-12-29):** `/` 200 con «Albums More Popular»;
  `/albums/nirvana/nevermind/` 200 con Tracklist y `numTracks: 13`;
  `/api/album-views/` GET 405 y POST vacío 400; `/api/admin/runtime-metrics/`
  responde **503** porque `ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD` no están
  definidas en el servicio Railway (lista de variables verificada). El handler
  responde 200 con esas credenciales; la medición de Railway no depende de este
  endpoint. Si se quiere usar el endpoint en producción, definir las dos
  variables en Railway (sin versionarlas).
- **Medición:** la línea de 72 h y 7 días cuenta desde el deploy del
  2026-12-28 23:53 UTC.

## Instrumentación (ya en el repo)

- `GET /api/admin/runtime-metrics/` (`src/app/api/admin/runtime-metrics/route.ts`,
  `src/lib/runtime-metrics.ts`): `runtime = "nodejs"`, `force-dynamic`,
  `Cache-Control: no-store`. Protegido por la Basic Auth admin existente
  (`ALBUM_ADMIN_USER`/`ALBUM_ADMIN_PASSWORD` vía `src/proxy.ts` y validación
  redundante en el handler): **401** sin credenciales o incorrectas, **503** si
  faltan las variables y **200** con JSON `{ timestamp, uptimeSeconds,
  nodeVersion, commit, deploymentId, memory: { rss, heapTotal, heapUsed,
  external, arrayBuffers, heapUsedRatio }, pgPool: { totalCount, idleCount,
  waitingCount } }`. No devuelve secretos ni variables de entorno.
- Pool explícito de `pg` (`src/db/pool-config.ts`, usado en `src/db/index.ts` que
  exporta `pool`): defaults `max: 5`, `idleTimeoutMillis: 10000`,
  `connectionTimeoutMillis: 10000`; overrides opcionales
  `DB_POOL_MAX` (1–50), `DB_POOL_IDLE_TIMEOUT_MS` y
  `DB_POOL_CONNECTION_TIMEOUT_MS` (1000–600000 ms). Valores ausentes o
  inválidos caen al default sin impedir el arranque.
- `npm run mem:probe` (`scripts/memory-probe.mjs`): prueba local **solo lectura**
  contra la build de producción. Hace únicamente GET a rutas públicas y al
  endpoint de métricas; **nunca** llama a POST (vistas, push, altas) ni ejecuta
  migraciones/escrituras. Registra evolución de `rss`/`heapUsed`, memoria por
  1.000 requests y pendiente por hora tras warm-up, más el baseline de commit,
  deployment y stats del pool.

## Cómo ejecutar

```bash
# 1. Build y servidor local de producción (con credenciales admin para métricas)
npm run build
ALBUM_ADMIN_USER=... ALBUM_ADMIN_PASSWORD=... npm start

# 2. En otra terminal: prueba de carga (30–60 min recomendado; bucle largo = 24 h)
ALBUM_ADMIN_USER=... ALBUM_ADMIN_PASSWORD=... \
  npm run mem:probe -- --base-url=http://localhost:3000 --requests=1000 --warmup=200

# Opciones: --samples=10, --concurrency=4, --route=/ruta (repetible), --json
```

Verificación rápida del endpoint:

```bash
curl -i http://localhost:3000/api/admin/runtime-metrics/                 # 401 (o 503 sin env)
curl -i -u "$ALBUM_ADMIN_USER:$ALBUM_ADMIN_PASSWORD" \
  http://localhost:3000/api/admin/runtime-metrics/                       # 200 + no-store
```

### Heap snapshots

1. Levantar la build local con señal de snapshot:
   `NODE_OPTIONS=--heapsnapshot-signal=SIGUSR2 npm start`.
2. Capturar al menos **tres** snapshots comparativos (p. ej. tras warm-up, a
   mitad y al final de la carga o a las 0 h / 3 h / 24 h):
   `kill -USR2 <pid-del-servidor>`; Node escribe `Heap.<timestamp>.heapsnapshot`
   en el directorio de trabajo.
3. Alternativa: arrancar con `node --inspect node_modules/next/dist/bin/next start`
   y usar Chrome DevTools → Memory → Load/Compare.
4. Analizar con DevTools (Summary / Comparison / Retainers). Buscar objetos de
   la app creciendo, estructuras de Next/Serwist o buffers de Sharp. Los
   snapshots pueden contener datos sensibles: **no se commitean** (añadido
   `*.heapsnapshot` a `.gitignore`) y se borran tras el análisis.

## Cómo leer la medición (Railway)

Proyecto `6cc72bd4-5172-49ee-8722-374bc48858cf`, servicio
`next-storiesbehindsongs-web`. Consultas RailQL de referencia:

```text
railway.memory.byte_seconds | sum by service | rate
railway.memory.usage | avg by service
railway.memory.usage | max by service
railway.memory.limit | max by service
railway.network.tx | sum by service | rate
```

Comparar siempre **memoria normalizada por tráfico** (`network.tx` y requests) y
por tiempo de vida del deployment (`list-deployments`), no promedios brutos de
meses con tráfico distinto. Tras el deploy de este cambio, registrar:

- **72 h** y **7 días**: memoria promedio/máxima, tráfico, deployments
  solapados, OOM/reinicios en logs (`get-logs`/Railway logs).
- **Criterio de fuga:** crecimiento sostenido de `heapUsed` o RSS **> 10 %/h
  sin aumento de tráfico tras el warm-up**, o retención de objetos de la app
  tras GC forzado en heap snapshot. La meta de éxito es ausencia de crecimiento
  monotónico, sin exigir un porcentaje fijo de reducción.
- Si la memoria baja al bajar el tráfico y se mantiene en meseta con tráfico
  comparable, es H1 y no se toca el runtime.

## Hipótesis y estado

| Id | Hipótesis | Señal | Estado inicial (2026-12-28) |
| --- | --- | --- | --- |
| H1 | Memoria de trabajo/caché normal que sube con tráfico y se estabiliza | Meseta estable; memoria por request estable; snapshots dominados por framework | **Favorecida**: meseta ~450–550 MiB durante 23 días, sin OOM, tráfico 1.400× en red; deploy nuevo sube y se estabiliza. Pendiente probe + snapshots |
| H2 | Fuga en código de aplicación | Crecimiento con carga constante; estructuras propias en snapshot | Sin caches/timers/listeners de módulo en servidor (revisión de código). Se vigila con snapshots |
| H3 | Retención del runtime Next/Serwist | Diferencia al golpear `/serwist/sw.js`; estructuras de Next/Serwist | `cacheMaxMemorySize: 0`; mapa de Serwist estático de decenas de KB; sin evidencia. Pendiente comparar snapshots |
| H4 | Pool/conexiones Postgres | Pool o conexiones crecen | Pool explícito ahora max 5, idle 10 s; se mide `pgPool` |
| H5 | Solapamiento/churn de deploys | Diferencia al normalizar por vida del deployment | ~47 deployments `REMOVED` desde el 2 dic, solapamiento de minutos; ruido acotado. Pendiente ventanas sin deploy (9–11, 25–27 dic) |

## Diagnóstico local y decisión de correcciones

**Prueba local (2026-12-28, `next build` + `next start` en local, Node
v24.22.1, `mem:probe` solo GET, credenciales admin de prueba):**

| Tanda | Warm-up | Medición | RSS inicio → fin | `heapUsed` inicio → fin | Pendiente RSS / heapUsed | `pgPool` |
| --- | ---: | ---: | --- | --- | --- | --- |
| 1 | 60 req | 160 req en 8 muestras (concurrencia 4) | 211,77 → 227,27 MiB (+15,50 MiB) | 61,35 → 62,27 MiB (+0,92 MiB) | +3.701 MiB/h / −2.430 MiB/h | 0/0/0 |
| 2 | 60 req | 160 req en 8 muestras (concurrencia 4) | 230,17 → 235,25 MiB (+5,08 MiB) | 60,87 → 53,62 MiB (−7,25 MiB) | −395 MiB/h / −4.769 MiB/h | 0/0/0 |

Dentro de cada tanda `heapUsed` osciló entre ~50 y ~78 MiB con caídas de GC
(el RSS sube/baja en dientes de sierra) y la segunda tanda con la misma carga
terminó con menos heap que al inicio: no hay crecimiento monotónico ni memoria
por request sostenida. El pool de `pg` permaneció en 0 conexiones en reposo
(las páginas medidas son ISR estáticas o consultas puntuales).

**Heap snapshots comparativos (3 capturas con `--heapsnapshot-signal=SIGUSR2`
en la misma sesión local, tras warm-up, tras la tanda 1 y tras la tanda 2):**

| Snapshot | Nodos | Tamaño de archivo | `self_size` total |
| --- | ---: | ---: | ---: |
| 1 (baseline tras warm-up) | 471.455 | 41 MB | 55,5 MiB |
| 2 (tras tanda 1) | 451.432 | 39 MB | 54,2 MiB |
| 3 (tras tanda 2) | 448.406 | 39 MB | 54,5 MiB |

Entre el snapshot 1 y el 3 cayeron ~23.000 nodos y el `self_size` total no
creció (55,5 → 54,5 MiB). Las mayores variaciones fueron code objects de JIT y
metadatos de runtime (`code:` +0,59 MiB, `FeedbackVector` +0,16 MiB) y hubo
menos bytecode/constant pools (−0,97 MiB `BytecodeArray`); no aparecen mapas,
arrays ni caches de la aplicación creciendo, ni estructuras atribuibles a
Serwist más allá del bundle compilado ya cargado al inicio. Los snapshots se
borraron tras el análisis.

**Clasificación razonada (local):**

- **H1 (memoria de trabajo/GC):** **respaldada**. Con carga GET constante el
  heap se estabiliza/oscila con GC, RSS se mueve en dientes de sierra y el
  total retenido en snapshots no crece; encaja con la meseta de ~450–550 MiB y
  el mayor tráfico en Railway.
- **H2 (fuga de aplicación):** **descartada en el código revisado y en la
  prueba local**; sin estructuras propias creciendo en snapshots.
- **H3 (runtime Next/Serwist):** **sin evidencia**; el total de nodos y
  `self_size` decrece con carga repetida incluyendo `/albums/` y `/videos/`
  (no se golpeó `/serwist/sw.js` en esta tanda; se recomienda incluirlo si se
  repite el diagnóstico en producción).
- **H4 (pool Postgres):** **sin evidencia**; `pgPool` en 0/0/0 en reposo y el
  pool queda acotado a `max: 5`.
- **H5 (churn de deploys):** **no medible en local**; queda para la lectura de
  Railway por ventanas sin deploy (72 h / 7 días).

**Decisión de correcciones:** se aplican solo las piezas de bajo riesgo
(endpoint de métricas, pool explícito, `mem:probe` y este runbook).
**No se cambian `next.config.ts` ni la ruta de Serwist** porque la evidencia
local apunta a H1 y no hay señal de fuga. Si la medición de Railway a 72 h / 7
días mostrara crecimiento sostenido > 10 %/h sin aumento de tráfico, reabrir
H3/H5 con snapshots y prueba específica sobre `/serwist/` antes de tocar
configuración; cualquier corrección debe documentar evidencia antes/después y
prueba reproducible.

## Guardarraíles

1. **Alerta de uso del workspace `NEXT Projects`** (`4f8cb0e1-6068-4cb1-9a20-72af5c3c5610`):
   configurar alerta de presupuesto mensual en Railway en **~$35–40/mes**
   (el gasto proyectado actual era $31,23 frente a $23,87 de noviembre; la
   alerta debe avisar antes de un salto mayor). Anotar fecha de creación en
   `specs/TODO.md`. Si no existe el umbral en la interfaz, documentarlo.
2. **Límite de memoria del servicio:** no aplicar antes de la línea base. Tras
   medir 72 h, evaluar un límite de **~1,5 GiB** para
   `next-storiesbehindsongs-web` (~2× el pico estable de ~713–750 MiB). Valor,
   fecha y responsable se registran aquí; si provoca OOM o reinicios frecuentes,
   revertir quitando el límite del servicio en Railway (no requiere cambio de
   código) y volver a medir. No se fuerza un `--max-old-space-size` a ciegas.

## Replicar el método en los otros proyectos

El mismo procedimiento sirve para `Craftiv-web` (`project-dolphin`),
`next-novacad-web`, `next-dipemsa-next` y `next-ferredip` (fuera de alcance de
esta spec): añadir un endpoint admin protegido equivalente o leer las métricas
de Railway, ejecutar un probe GET local contra su build, capturar snapshots
comparativos y aplicar el umbral > 10 %/h sin aumento de tráfico tras warm-up.

## Referencias

- `src/app/api/admin/runtime-metrics/route.ts`, `src/lib/runtime-metrics.ts`
- `src/db/pool-config.ts`, `src/db/index.ts`
- `scripts/memory-probe.mjs`, `scripts/memory-probe.test.mjs`
- [specs/38-memoria-produccion-diagnostico-fuga.md](../../specs/38-memoria-produccion-diagnostico-fuga.md)
- [docs/operacion/07-pwa.md](07-pwa.md),
  [docs/operacion/12-auditoria-videos-albumes.md](12-auditoria-videos-albumes.md)
