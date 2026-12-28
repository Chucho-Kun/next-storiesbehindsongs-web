# AdSense desde GA4 y filtro de tráfico interno

> **Estado:** Vigente
> **Última actualización:** 2026-12-28
> **Responsable:** analítica / desarrollo

## Contexto

Desde el 2026-12-28 existe un MCP propio de AdSense (`sbs-adsense`),
**operativo, autorizado con OAuth y validado con datos reales**, con aislamiento
obligatorio a `storiesbehindsongs.com` en `run_report`; su estado y validación
están en [10-mcp-adsense.md](10-mcp-adsense.md). El MCP de AdSense es la fuente
para `requests`, `matched`, impresiones, clics, ingreso y visibilidad por sitio
y por unidad (ver «AdSense Sites vía MCP», abajo). El **vínculo AdSense–GA4** de
la propiedad GA4 `443516093` (activo desde el 2026-12-02) sigue disponible para
la lectura rápida por sesión/consentimiento, pero no da las mismas cifras que
la API de AdSense y no se mezcla con ella.

La segunda decisión es qué tráfico se puede leer. GA4 está contaminado por
tráfico de centro de datos y de desarrollo: en la ventana 2026-11-09 →
2026-12-06, de 448 `session_start`, 388 fueron directas, 195 llegaron desde
Singapur y 42 desde China (patrón de crawler) y 26 desde `localhost` o
`127.0.0.1`. Por eso **GSC es la fuente de adquisición** y GA4 se usa para
eventos, no para sesiones ni engagement hasta que el filtro esté aplicado.

## Vínculo AdSense–GA4

| Dato | Métrica en el MCP | Unidad | Qué mide |
| --- | --- | --- | --- |
| Impresiones | `publisherAdImpressions` | conteo | Veces que un anuncio se mostró en el sitio. |
| Clics | `publisherAdClicks` | conteo | Clics registrados por AdSense. |
| Ingreso | `totalAdRevenue` | MXN | Ingreso estimado del publisher en la moneda de la cuenta. |

Consulta con el MCP de Analytics de este proyecto:

```text
sbs-google-analytics.run_report
  dimensiones: date (opcional)
  ventana: 2026-11-09 → 2026-12-06
  métricas: publisherAdImpressions, publisherAdClicks, totalAdRevenue
```

Verificación del 2026-12-09 (ventana 2026-12-02 → 2026-12-08, la única con
datos de AdSense):

| Dato | Valor |
| --- | --- |
| Páginas vistas (misma ventana) | 485 |
| Impresiones AdSense | 39 |
| Clics AdSense | 0 |
| Ingreso | MXN 0,701284 |
| Impresiones por página vista | 0,080 |
| eCPM implícito | MXN 17,98 |
| Primer día con datos | 2026-12-02 |

Las 39 impresiones coinciden con el evento `ad_impression` de GA4. La ventana es
**semanal** a propósito: cruzar 7 días de ingreso con 28 días de tráfico fue el
error de la lectura anterior (39/813 = 0,05). Con la misma semana, la razón es
0,080. El volumen es mínimo: **el RPM no es un umbral estable** con menos de
1.000 impresiones/mes. Se reporta, no se usa para decidir.

## Cobertura por ficha (SPEC 29)

La colocación cambió el 2026-12-10 (in-article dentro del cuerpo, sidebar,
multiplex en home y display en bandas/álbumes). La lectura no es de ingreso,
sino de **mecanismo**:

1. **Cobertura:** toda ficha con ≥ 5 páginas vistas en la ventana tiene ≥ 1
   impresión. Se lee con la consulta de `pagePath` + `eventName` y se compara
   contra la semana 2026-12-02 → 2026-12-08 (3 de 5 fichas).
2. **Lector profundo:** `ad_impression` ÷ `scroll` en `/read/`. Línea base 0,77
   (10 impresiones / 13 lectores al 90 %); objetivo ≥ 1,1.
3. **Volumen:** impresiones semanales en `/read/` de 10 a ≥ 30.
4. **Guardarraíles:** CLS ≤ 0,05 y LCP ≤ 2,5 s en la ficha; engagement ≥ 20,78 %
   y páginas/sesión ≥ 1,27.

Ventanas: 14 días para mecanismo (impresiones y CLS), 28 días para cobertura,
engagement y páginas/sesión. Antes de leer, activar el filtro de tráfico interno
y excluir Singapur y China al mirar sesiones. No se cruzan 7 días de ingreso con
28 días de tráfico.

## Fill medible (SPEC 31)

`publisherAdImpressions` dice cuántos anuncios se mostraron, no cuántos bloques
se pidieron. Hasta la SPEC 31 el denominador era desconocido: la ratio
impresiones/página vista mezclaba demanda, visibilidad y montaje. El evento
`ad_slot_view` (visibilidad real, ver
[01-taxonomia-eventos.md](01-taxonomia-eventos.md)) cierra esa brecha:

```text
fill (impresiones por bloque visible) = ad_impression ÷ ad_slot_view
```

`ad_impression` lo inyecta el vínculo AdSense–GA4 y solo existe cuando hay
anuncio servido. `ad_slot_view` cuenta bloques que una persona tuvo al menos al
50 % en pantalla, aunque el script esté bloqueado. La diferencia es el hueco.

| Dato | Valor (7 días, 2026-12-04 → 2026-12-10) |
| --- | ---: |
| Páginas vistas | 364 |
| Impresiones AdSense | 51 |
| `ad_impression` | 51 |
| Impresiones por página vista | **0,140** |
| Ingreso | MXN 0,959328 |
| eCPM implícito | MXN 18,81 |
| `ad_slot_view` | desde el despliegue de la SPEC 31 |

El fill **no se juzga solo con esta ratio**. En la interfaz de AdSense se leen
`requests`, `matched` e `impressions`: eso separa «no se pide» (cuenta,
política, CMP, IVT) de «se pide y no se ve» (colocación, altura reservada).
Las dos causas llevan a acciones opuestas y el gate de la SPEC 31 se parte en
dos ramas por eso.

### Correcciones del grilling (2026-12-11)

- **La ventana de «28 días» era de 29** (2026-11-12 → 2026-12-10): 562 sesiones
  y 891 páginas vistas. En 28 días (13 nov → 10 dic) son 541 y 870.
- **Las ~2.700 impresiones diarias de búsqueda son un pico, no una media.** GSC
  pasó de 9–95 impresiones diarias (posición ~19, CTR 2,03 %) a 272 / 1.376 /
  2.360 / 2.740 del 6 al 9 de diciembre (posición ~8,6, CTR 0,50 %). Media real:
  290/día en 30 días y 110/día en 90. GSC publica con ~2 días de rezago.
- **AdSense sí sirve en sesiones reales.** Del 3 al 10 de diciembre hubo 51
  impresiones en 7 días, con 0,50 imp/pv el día 6. El `unfilled` de la prueba
  automatizada describe el perfil del Chromium, no al usuario.
- **Reino Unido ya monetiza:** 17 sesiones, 22 páginas vistas, 9 impresiones y
  MXN 0,0765 en 29 días. La hipótesis de trabajo es que la CMP está publicada o
  que el tráfico recibe NPA.
- **`adUnitExposure` no sirve como apoyo:** devuelve 0 ms en toda la ventana
  con 51 impresiones. No se usa.
- **La home concentra el ingreso:** 297 páginas vistas (34 %), 32 impresiones
  (58 %) y MXN 0,4219 (43 %) en 28 días. `/read/*` suma 336 páginas vistas y 21
  impresiones. La densidad de la home queda fuera de la SPEC 31.

## Fase 0 manual cerrada (2026-12-15)

Lectura con el MCP `sbs-google-analytics` (propiedad `443516093`, zona
`America/Mexico_City`, MXN) y con la verificación manual de la cuenta:

| Dato | Ventana cerrada 2026-12-08 → 14 | Post-despliegue 2026-12-12 → 15 |
| --- | ---: | ---: |
| Sesiones | 195 | 77 |
| Páginas vistas | 347 | 121 |
| Impresiones AdSense | 77 | 42 |
| Clics AdSense | 0 | 0 |
| Ingreso | MXN 0,711599 | MXN 0,323835 |
| Impresiones/pv | **0,222** | **0,347** |
| `ad_slot_view` | — | 140 (corte parcial 15 dic; consolidado 16 dic: 168) |
| `ad_impression` | — | 42 (corte parcial 15 dic; consolidado 16 dic: 53) |
| Fill (`ad_impression ÷ ad_slot_view`) | — | **0,30** (parcial; consolidado 16 dic: **0,315**) |

- **Cuenta:** `storiesbehindsongs.com` en **Ready**; Policy center sin
  problemas; CMP **publicada** desde antes de la migración y verificada con
  sesión del EEE (`cmpId: 300`, aceptar y rechazar); Auto Ads, ancla y sticky
  desactivados.
- **Producción:** `/` 3 `<ins>`, `/read/nirvana/polly/` 4,
  `/tags/based-on-real-events/` 1, `/videos/pearl-jam/yellow-ledbetter/` 1;
  `/about/`, `/search/` y `/favorites/` 0; sin `data-nscript` ni `<ins>` sin
  `data-ad-slot`. `ad_slot_view` ya emite en producción: 140 eventos entre el
  12 y el 15 de diciembre (41, 36, 62 y 1 por día) frente a 42 `ad_impression`,
  sin tres días seguidos con `ad_slot_view > 0` y `ad_impression = 0`.
- **Fill manual:** 20 cargas (5 URLs × 4) en teléfono real, datos móviles y
  ventana privada: `/read/nirvana/polly/` 2, `/read/guns-n-roses/patience/` 3,
  `/bands/nirvana/` 1 y `/es/` → home 2 cargas con anuncio. Reportadas 8 cargas
  con anuncio; `fill_manual = 8/20 = 0,40`. No se reportó conteo separado de
  `/` (es el mismo home); si se contó aparte con 2 cargas, sería 10/20 = 0,50.
- **Pendiente:** el MCP de GA4 expone impresiones, clics e ingreso, no
  `requests`/`matched` de AdSense; esos dos se leen en la UI. El filtro de
  tráfico interno de GA4 queda pendiente de confirmar/aplicar si no se hizo
  antes y no bloquea el gate de 7 días (ventana 2026-12-12 → 18).

## Línea base congelada de la SPEC 33 (2026-12-16)

Corte operativo con datos hasta 2026-12-15 (GSC hasta 2026-12-14 por rezago).
Las cifras consolidadas de fill **sustituyen el corte parcial del 15 dic**
(42 `ad_impression` / 140 `ad_slot_view`, fill 0,30) que quedó anotado en la
SPEC 31: la lectura completa al 16 dic es **53 / 168 = 31,5 %** para
2026-12-12 → 15 y **67 / 203 = 33,0 %** para 2026-12-11 → 15. Se adopta
**31,5 %** como línea base; no se fija un umbral de fill inventado.

### Medición y adquisición

| Dato | Valor | Fuente / ventana |
| --- | ---: | --- |
| Clics GSC | 100 | GSC, 2026-11-17 → 2026-12-14 |
| Impresiones GSC | 21.887 | GSC, 2026-11-17 → 2026-12-14 |
| CTR GSC total | 0,46 % | GSC, 2026-11-17 → 2026-12-14 |
| CTR GSC no-home | **0,30 % (63 / 21.326)** | GSC, 2026-11-17 → 2026-12-14 |
| Impresiones GSC `/albums/*` | 5.277 / 10 clics (0,19 %) | GSC, 2026-11-17 → 2026-12-14 |
| Impresiones GSC `/bands/*` | 1.578 / 3 clics (0,19 %) | GSC, 2026-11-17 → 2026-12-14 |
| Lote accionable álbumes + bandas (sin las 2 páginas SPEC 30) | **5.361 / 12 clics (0,224 %)** | GSC, 2026-11-17 → 2026-12-14 |
| Impresiones GSC `/read/*` | 14.138 / 44 clics (0,31 %) | GSC, 2026-11-17 → 2026-12-14 |
| Fichas libres del lote (4) | 392 / 2 clics (0,51 %) | GSC, 2026-11-17 → 2026-12-14 |
| Sesiones orgánicas Google | 116 (64,7 % interacción) | GA4, 2026-11-17 → 2026-12-14 |
| Sesiones y PV en crudo | 585 sesiones (37,1 %), 1.009 PV | GA4, 2026-11-17 → 2026-12-15 (29 días) |
| Sesiones y PV sin Singapur/China | 376 sesiones, 204 con interacción (54,3 %), 800 PV | GA4, 2026-11-17 → 2026-12-15 (29 días) |
| Impresiones AdSense | 122 | GA4/AdSense, 2026-12-02 → 2026-12-15 |
| Ingreso AdSense | MXN 1,537951 | GA4/AdSense, 2026-12-02 → 2026-12-15 |
| Fill (`ad_impression ÷ ad_slot_view`) | **31,5 % (53 / 168)** | GA4, 2026-12-12 → 2026-12-15 |
| eCPM implícito | MXN 8,79 | GA4, 2026-12-12 → 2026-12-15 |
| RPM por página vista | MXN 2,79 | GA4, 2026-12-12 → 2026-12-15 |
| Clics AdSense | 0 | GA4/AdSense, 2026-12-02 → 2026-12-15 |

### Confirmación con GA4 (2026-12-16)

Consultado el MCP `sbs-google-analytics` sobre la propiedad `443516093`
(«stories behind the songs»):

- La vinculación AdSense–GA4 devuelve métricas atribuidas a la propiedad, no el
  total de la cuenta AdSense (que agrupa **2 sitios**). Los totales de la UI de
  AdSense no sirven como lectura por sitio; la lectura de esta spec usa GA4 para
  impresiones, clics, ingreso y fill.
- Los datos reproducen la línea base: **2026-12-02 → 15**: 793 páginas vistas,
  122 `publisherAdImpressions`, 0 clics, MXN 1,537951; **2026-12-09 → 15**:
  308 páginas vistas, 83 impresiones, 0 clics, MXN 0,836667; **2026-12-12 →
  15**: 168 `ad_slot_view` y 53 `ad_impression` (fill **31,5 %**).
- `requests` y `matched` **no existen en la Data API de GA4** (solo están
  `publisherAdImpressions`, `publisherAdClicks` y `totalAdRevenue`; la propiedad
  no tiene métricas personalizadas). Siguen pendientes de la UI de AdSense
  filtrada por sitio/URL; si no se puede aislar el sitio, se documenta la
  limitación y no se inventan valores para el gate.

### Regla de lectura sin centro de datos

Toda lectura de sesiones, engagement y conversión de la SPEC 33:

1. Excluye `hostName` `localhost` y `127.0.0.1`.
2. Excluye `pagePath` `/admin/*` en consultas y reportes.
3. Excluye los países **Singapur** y **China** (patrón de crawler; ver
   «Tráfico no humano identificado»).
4. Se etiqueta como **«sin centro de datos»** cuando aplica el corte anterior.

**Limitación de GA4:** no existe filtro de datos por `pagePath`; solo interno,
desarrollador y referidos no deseados. La exclusión de `/admin/*` es de análisis
y no corrige el historial (`/admin/albums/` ya es `noindex`). GSC sigue siendo
la fuente de adquisición; GA4 es la fuente de eventos y comportamiento.

**Estado del filtro interno (2026-12-28):** el usuario creó dos filtros de datos
de tipo **Tráfico de nombre de host web** para excluir el tráfico de desarrollo
en este flujo: `internal_dev_localhost` (host `localhost`) e
`internal_dev_loopback` (host `127.0.0.1`) están **Activo**. El usuario
confirmó el 2026-12-28 que `internal_dev_loopback` ya estaba Activo (el registro
del 16 dic lo daba como Pruebas). El estado no es verificable por API/MCP; la
regla de lectura sin centro de datos se sigue aplicando en cualquier caso.

### Gate de fill de la SPEC 31 (lectura 2026-12-16)

La UI de AdSense es la única fuente de `requests`, `matched` e `impressions`
de los últimos 7 días. La cuenta agrupa dos sitios; la lectura válida es la
fila **`storiesbehindsongs.com`** del informe **Sites** (no la fila «Todo» ni
`viajabus.com.mx` ni `gtm-msr.appspot.com`).

| Dato | `storiesbehindsongs.com`, Últimos 7 días (2026-12-16) |
| --- | ---: |
| Solicitudes (`requests`) | 417 |
| Solicitudes de anuncios coincidentes (`matched`) | 98 |
| Cobertura (`matched ÷ requests`) | 23,50 % |
| Impresiones | 96 |
| Clics | 0 |
| Ingresos estimados | MXN 0,87 |
| Vistas de página | 154 |
| RPM de página | MXN 5,66 |
| RPM de impresiones | MXN 9,09 |
| Visibles según Active View | 55,43 % |

Cruce con GA4 (2026-12-09 → 15): 83 impresiones, 0 clics y MXN 0,836667; la
diferencia de ventana/atribución de páginas explica la brecha de 83 frente a
96. La vista de página de AdSense (154) no es la misma métrica que
`screenPageViews` de GA4.

**Lectura del gate:** hay peticiones (417) y anuncios coincidentes (98) con
impresiones (96), así que no es «no se pide». La cuenta sigue Ready y Policy
center sin problemas (verificado el 2026-12-15); CMP publicada. El fill por
bloque visible es 53/168 = **31,5 %** y el bloque de cierre de álbumes/bandas
tiene `ad_slot_view` casi nulo: en 2026-12-12 → 15 solo **10 de 168** eventos
`ad_slot_view` del sitio están en páginas de detalle de álbum o banda
(`/albums/*` 5, `/bands/*` 5; más 1 en el TOP 20). Rama **B** (se pide, pero
colocación/visibilidad y fill marginal); no aplica la rama A. Se cumple la
condición de la Fase 2 de la SPEC 33 para reubicar el único `AdSlot` de
álbumes y bandas a in-content, pendiente de autorización y despliegue.

## Filtros de tráfico interno (aplicados el 2026-12-16)

No se borra historial ni se cambia de propiedad. En **esta** propiedad, GA4
actualizó la etiqueta de Google a un contenedor de Tag Manager: el enlace
**Configurar ajustes de etiquetas** del flujo web abre Tag Manager, no la
pantalla de tráfico interno. En la versión actual de GA4 las reglas de
**tráfico interno** se definen por dirección IP; para excluir `localhost` y
`127.0.0.1` se usan filtros de datos de tipo **Tráfico de nombre de host web**.

### Estado actual

- `internal_dev_localhost`: tipo **Tráfico de nombre de host web**, operación
  **Excluir**, concordancia **coincide exactamente con**, nombre de host
  `localhost`. Estado: **Activo** (creado el 2026-12-16).
- `internal_dev_loopback`: misma configuración con nombre de host `127.0.0.1`.
  Estado: **Activo** (creado el 2026-12-16; confirmado por el usuario el
  2026-12-28, no verificable por API).

### Cómo se crean o revisan

1. **Administrador → Recogida y modificación de datos → Filtros de datos.**
2. **Crear filtro → Tráfico de nombre de host web.**
3. Nombre, operación `Excluir`, concordancia `coincide exactamente con`,
   nombre de host `localhost` o `127.0.0.1`, estado `Pruebas` primero.
4. **Crear.** Se pueden tener hasta 10 filtros de datos por propiedad.
5. **Validar** en **Explorar → Formato libre**: filas
   `Nombre de filtro de datos de prueba` y `Nombre del evento`, valores
   `Número de eventos`, filtro por `Nombre de filtro de datos de prueba`
   `contiene` `internal_dev`; cuando aparezca el tráfico marcado, pasar el
   filtro a **Activo** en **Filtros de datos**.

Los filtros no se aplican al historial ni corrigen las cifras anteriores: las
26 sesiones de `localhost` y el tráfico de Singapur/China siguen dentro de los
periodos viejos. Para el periodo anterior se documenta el sesgo en lugar de
corregirlo. La exclusión de `/admin/*` y de Singapur/China sigue siendo de
lectura, porque GA4 no ofrece filtros de datos por `pagePath` ni por país.

### Tráfico no humano identificado (2026-12-09)

Al leer la semana 2026-12-02 → 2026-12-08 por país y dispositivo, dos bolsas
explican la mayor parte de las vistas:

| Origen | Sesiones | Páginas vistas | Engagement | Impresiones |
| --- | --- | --- | --- | --- |
| Singapur / desktop | 207 | 206 | 1,9 % | 0 |
| China / desktop | 35 | 34 | 16 % | 0 |
| México / desktop | 54 | 290 | 57,8 % en sesiones de 10 min | 1 |

El patrón de Singapur y China es de crawler (una vista por sesión, engagement
casi nulo). México desktop es navegación interna o de desarrollo. **Al leer
sesiones o engagement, excluir Singapur y China**; el tráfico humano de la
semana ronda las 100–150 páginas vistas, no 485.

## Lectura 2026-12-18 (SPEC 34)

Consulta con `sbs-google-analytics` (propiedad `443516093`, MXN) y
`sbs-search-console` (GSC hasta **2026-12-16**; GA4/AdSense hasta
**2026-12-17**). Corte de sesiones y engagement **sin Singapur/China**; se
excluyen `localhost`/`127.0.0.1` y `/admin/*`. Esta lectura añade la ventana
del 7–17 dic y el fill del 12–17 dic; **no sobrescribe** la línea base histórica
de la SPEC 33 (31,5 % = 53/168, 12–15 dic).

### GA4 28 días (20 nov → 17 dic)

> Ventana de 28 días reales: 20 nov–17 dic. La lectura previa «19 nov → 17 dic»
> era de 29 días y se corrigió en el grilling del 2026-12-18.

| Dato | Bruto | Sin Singapur/China |
| --- | ---: | ---: |
| Sesiones | 608 | **404** |
| Páginas vistas | 1.035 | **832** |
| Sesiones con interacción | 241 (39,6 %) | **229 (56,7 %)** |
| Impresiones AdSense | 138 | 136 |
| Ingreso AdSense | MXN 1,8186 | **MXN 1,8107** |

### GA4 post-migración (7 → 17 dic)

| Canal | Sesiones | PV | Con interacción | Impresiones ads | Ingreso |
| --- | ---: | ---: | ---: | ---: | ---: |
| Direct | 111 | 184 | 64 | 2 | MXN 0,008 |
| Organic Search | **106** | **222** | **73 (68,9 %)** | **103** | **MXN 1,378** |
| Unassigned | 10 | 33 | 8 | 8 | MXN 0,014 |
| Push / social / vídeo | 5 | 19 | 3 | 0 | MXN 0 |
| **Total limpio** | **232** | **458** | **148 (63,8 %)** | **113** | **MXN 1,400** |

- Bruto de la misma ventana: 325 sesiones, 551 PV, 152 con interacción
  (46,8 %), 115 impresiones, 0 clics y MXN 1,4077. Singapur/China siguen
  aportando ~29 % de las sesiones brutas (85 + 8 de 325) y ~17 % de las PV
  brutas (93 de 551).
- **AdSense 7–17 dic:** 115 impresiones, 0 clics, MXN 1,4077 bruto (MXN 1,3997
  limpio); eCPM implícito MXN 12,24 bruto (MXN 12,39 limpio); RPM por 1.000 PV
  bruto MXN 2,55 (MXN 3,06 limpio). **28 días:** 138 impresiones, 0 clics,
  MXN 1,8186. Run-rate ≈ **MXN 3,8–3,9/mes**.
- **Geografía (limpia):** EE. UU. orgánico 32 sesiones / 54 PV / 53 impresiones
  / **MXN 1,059 (76 % del ingreso limpio)**; Reino Unido orgánico 11 / 21 / 13 /
  MXN 0,126 (~9 %). El directo limpio casi no monetiza (2 impresiones).
- **Páginas:** home 197 PV brutos (36 %) y 43 impresiones; `/read/*` es la mayor
  sección por impresiones e ingreso. Álbumes y bandas casi no generan PV ni
  impresiones todavía (el `AdSlot` in-content se desplegó el 16 dic).

### Fill visible (12 → 17 dic)

| Ventana | `ad_slot_view` | `ad_impression` | Fill |
| --- | ---: | ---: | ---: |
| 12–15 dic (base SPEC 33) | 168 | 53 | 31,5 % |
| **12–17 dic (SPEC 34)** | **211** | **69** | **32,7 %** |
| 16–17 dic (primera ventana mixta tras la reubicación del 16 dic 19:38 UTC) | 43 | 16 | 37,2 % |

- Home: 23/51 = 45 %. `/read/*` ronda el 35 %.
- Páginas con `ad_slot_view` > 0 y 0 impresiones (12–17 dic): `polly` 0/9,
  `yesterday` 0/7, `smooth-criminal` 0/2, `dont-stop-me-now` 0/4,
  `top-the-beatles-songs` 0/6, `estranged` 0/2, `we-are-the-champions` 0/2,
  `come-together` 0/2, `appetite-for-destruction` (álbum) 0/2 y
  `/bands/the-beatles/` 0/2.
- Muestras pequeñas: ratios > 100 % (`drain-you` 5/4) o elevados
  (`killer-queen` 80 %) no se usan como umbral.
- `requests`, `matched` y visibles siguen fuera de la API de GA4: última lectura
  manual del 2026-12-16 (417 solicitudes, 98 coincidentes = 23,50 %, 96
  impresiones, 0 clics, MXN 0,87, 55,43 % visibles). SPEC 34 Fase 0 actualizará
  esa lectura con la fila `storiesbehindsongs.com` del informe Sites.
- Filtros de hostname: `internal_dev_localhost` e `internal_dev_loopback` están
  **Activo** (el segundo confirmado por el usuario el 2026-12-28). El estado no
  es verificable por API/MCP. La regla de lectura sin centro de datos se sigue
  aplicando.

### Fase 0 y auditoría de fill (2026-12-18)

- **Filtro loopback:** sin sesiones ni eventos de `127.0.0.1` en 12–17 dic. El
  usuario confirmó el 2026-12-28 que el filtro ya estaba **Activo**; el estado
  no es verificable por API/MCP.
- **Contaminación de `localhost` en la línea base:** la ventana 12–17 dic
  contiene 2 sesiones / 11 páginas vistas / **11 `ad_slot_view`** de
  `localhost` el 14 dic (`/top-the-beatles-songs/` 6, `/` 2,
  `/read/the-beatles/come-together/` 2, `/videos/the-beatles/yesterday/` 1).
  Esas 11 vistas están dentro de los 211 de la línea base congelada (32,7 %) y
  no tienen impresiones. El corte del sitio `storiesbehindsongs.com` da
  **69/200 = 34,5 %** (home 49/23 = 46,9 %, `/read/*` 134/41 = 30,6 %,
  `/albums/*` 7/3 = 42,9 %, `/bands/*` 8/2 = 25,0 %; 16 páginas generan las 69
  impresiones y 34 tienen `ad_slot_view` sin impresión).
- **Unidad/formato:** `ad_slot`, `ad_format` y `ad_layout` se envían en
  `ad_slot_view`; al 2026-12-18 no estaban registrados como dimensiones
  personalizadas de evento en GA4 y `customEvent:ad_slot` devolvía 400. El
  desglose por bloque/formato quedó pendiente de registrarlas en la UI (no
  corrige el historial) y de leer `requests`/`matched` en AdSense Sites.
  **Resuelto el 2026-12-28** (ver «Dimensiones de evento», abajo).
- **Lectura manual pendiente:** `requests`/`matched`/impresiones/clics/ingreso/
  visibles de la fila `storiesbehindsongs.com` a 7 días no es accesible por
  API; última lectura documentada 2026-12-16. No se inventan valores.
- **Sin cambios de anuncios:** detalle por página, clasificación provisional y
  plan de cambios en
  [`06-auditoria-fill-unidad-2026-12-18.md`](06-auditoria-fill-unidad-2026-12-18.md).

### Contexto de adquisición (GSC, 7 → 16 dic)

95 clics / 24.079 impresiones / CTR 0,395 % / posición media 8,96; no-home
68 / 23.676 = **0,287 %**; home 27 / 403 = 6,70 %. El detalle por sección,
página y consulta está en
[../estrategia/01-seo.md](../estrategia/01-seo.md) y en la
[SPEC 34](../../specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md).

## Lectura 2026-12-21 (SPEC 35)

Lectura base del enfoque mixto (C) de la
[SPEC 35](../../specs/35-ingresos-adsense-estrategia-enfoque-mixto.md), con
`GA4/AdSense` hasta el **2026-12-20**, GSC hasta el **2026-12-19** y YouTube
hasta el **2026-12-18** (rezagos de fuente sin extrapolar). El corte limpio de
sesiones, engagement y canales excluye Singapur/China, `localhost`/`127.0.0.1`
y `/admin/*`; el bruto solo se muestra en tablas etiquetadas. **No sobrescribe**
la línea base de la SPEC 33 (31,5 %) ni la de la SPEC 34 (32,7 % congelada /
34,5 % limpia); añade la ventana 14–20 dic y el fin de semana 19–20.

### Fin de semana 19–20 dic

| Dato | 19 dic | 20 dic | Fin de semana 19–20 | Fin de semana previo 12–13 (bruto) |
| --- | ---: | ---: | ---: | ---: |
| Sesiones brutas | 19 | 26 | **45** | 52 |
| Sesiones limpias (sin Singapur/China) | 13 | 22 | **35** | — |
| Sesiones con interacción | 6 | 11 | **17 (48,6 % limpio)** | 19 |
| Páginas vistas brutas / limpias | 29 / 23 | 28 / 24 | **57 / 47** | 70 |
| Impresiones AdSense | 14 | 5 | **19** | 22 |
| Clics AdSense | 0 | 0 | **0** | 0 |
| Ingreso | MXN 0,04549 | MXN 0,02186 | **MXN 0,06735** | MXN 0,26766 |
| eCPM implícito | MXN 3,25 | MXN 4,37 | **MXN 3,55** | MXN 12,17 |
| `ad_slot_view` / fill | 26 / 53,8 % | 12 / 41,7 % | **38 / 50,0 %** | 77 / 28,6 % |

El fin de semana previo (12–13 dic) se reporta en bruto porque no se consultó
su corte limpio.

### Semana 14–20 dic frente a 7–13 dic

| Dato | 14–20 dic | 7–13 dic | Variación |
| --- | ---: | ---: | ---: |
| Sesiones brutas | 182 | 229 | −20,5 % |
| Páginas vistas brutas | 279 | 392 | −28,8 % |
| Sesiones limpias (sin Singapur/China) | **144** | — | — |
| Sesiones limpias con interacción | **82** | — | — |
| Páginas vistas limpias | **241** | — | — |
| Impresiones AdSense | **78** | 68 | **+14,7 %** |
| Clics AdSense | 0 | 0 | — |
| Ingreso | **MXN 0,6908** | MXN 0,9288 | **−25,6 %** |
| eCPM implícito | MXN 8,86 | MXN 13,66 | −35,1 % |
| Fill limpio (`ad_impression ÷ ad_slot_view`) | **39,2 % (78/199)** | — | Base limpia 34,5 % / congelada 32,7 % |

- **El fill mejora, el ingreso no.** Con `localhost` fuera desde el 14 dic
  (11 `ad_slot_view`), quedan 199 vistas y 78 impresiones = **39,2 %** frente a
  34,5 % (12–17 dic limpio) y 32,7 % (línea base congelada con todos los
  hosts). Las impresiones semanales suben 14,7 %, pero el ingreso cae 25,6 %
  por mezcla geográfica/eCPM.
- **El eCPM depende de pocos países y sesiones.** El 19 dic una sola sesión de
  Italia produjo 9 de las 14 impresiones del día con eCPM ~MXN 1,6; EE. UU. y
  Reino Unido aportaron impresiones a ~MXN 13,6–15,9. En el fin de semana,
  Organic Search generó 9 impresiones y MXN 0,0522 (eCPM MXN 5,80); Direct
  generó 10 impresiones y MXN 0,0151 (eCPM MXN 1,51).
- **Reparto limpio por canal (14–20 dic):** Organic Search **47 sesiones / 30
  con interacción / 106 PV / 63 impresiones / MXN 0,6628 (96 % del ingreso
  semanal)**; Direct **93 / 49 / 120 PV / 11 impresiones / MXN 0,0187**;
  Unassigned 3 / 3 / 14 PV / 4 impresiones / MXN 0,0094; Organic Video 1
  sesión / 0 con interacción / 1 PV. El corte bruto de la tabla (182 sesiones /
  279 PV) incluye 36 sesiones y 36 PV de bot en Direct y 2/2 en Organic Search;
  no se usa para leer canales.
- **Cero clics no es concluyente:** 0 clics sobre 19 impresiones del fin de
  semana, 78 de la semana y 169 en 28 días (23 nov–20 dic: MXN 2,0305). Con un
  CTR display típico de 0,1–0,5 %, el valor esperado sigue siendo 0–1 clics.
  La ventana de 28 días 23 nov–20 dic es nueva y no sobrescribe la base de la
  SPEC 34 (20 nov–17 dic: 138 imp / MXN 1,8186).
- **GSC (hasta 19 dic):** el 19 dic hubo 4 clics / 1.025 impresiones / CTR
  0,39 % / posición 10,78; la semana 14–19 (6 días) suma 41 clics / 9.336
  impresiones / posición ponderada ≈9,64, frente a 68 clics / 17.834
  impresiones / posición ~8,86 en 7–13. Impresiones/día ~2.548 → ~1.556
  (−39 %); clics/día 9,7 → 6,8. La posición diaria pasa de 9,22 (14 dic) y
  9,20 (15) a 9,35 (16), 9,73 (17), 10,85 (18) y 10,78 (19). El triage del
  Carril 0 está en
  [`07-triage-gsc-2026-12-21.md`](07-triage-gsc-2026-12-21.md): no hay
  evidencia de problema técnico ni del lote de metadatos del 16 dic; no se
  revierte nada y se vigila.
- **YouTube (12–18 dic):** `stories` 9.247 vistas / 3.031 minutos;
  `what-a-show` 7.132 vistas / 10.087 minutos; 16.379 vistas combinadas y ~1
  sesión orgánica de vídeo en GA4 en la semana 14–20, con 0 impresiones/ingreso
  atribuibles. El piloto UTM de 5 vídeos (SPEC 25) sigue pendiente.

### Cierre de medición — Carril 1 (estado 2026-12-21)

| Tarea manual de UI | Estado | Nota |
| --- | --- | --- |
| Registrar en GA4 dimensiones de evento `ad_slot`, `ad_format` y `ad_layout` | **Hecho (2026-12-28)** | Las tres existen en GA4 con ámbito evento y la Data API responde 200 con valores desde el 2026-12-23; no rellenan historial |
| Validar/activar `internal_dev_loopback` (`127.0.0.1`) en GA4 | **Hecho (2026-12-28)** | Reportado por el usuario: ya estaba **Activo**; no verificable por API. La regla sin centro de datos se sigue aplicando en la lectura |
| Leer fila `storiesbehindsongs.com` en AdSense (Sites, 7 días) | **Hecho (2026-12-28) vía `sbs-adsense`** | Lectura real por API: 21–27 dic, 267 solicitudes / 72 coincidentes (26,97 %) / 68 impresiones / 0 clics / MXN 0,74 / 74,63 % visibilidad; también por unidad (ver «AdSense Sites vía MCP») |
| Actualizar `docs/medicion/04` y `06` con la lectura del fin de semana/semana | **Hecho** | Esta sección y la actualización de `06` (2026-12-21) |

Los pendientes manuales no bloquean la lectura limpia: el ingreso se reporta
como observación y las decisiones de unidades siguen condicionadas al gate del
2027-01-13. Checklist accionable de estas tareas (GA4, AdSense, SERP, GSC,
YouTube y LCP):
[`08-checklist-manual-2026-12-22.md`](08-checklist-manual-2026-12-22.md).

### Dimensiones de evento: validación 2026-12-28

Verificado vía `sbs-google-analytics` (propiedad `443516093`):

- `get_custom_dimensions_and_metrics` devuelve las tres dimensiones de evento
  personalizadas: `customEvent:ad_slot`, `customEvent:ad_format` y
  `customEvent:ad_layout` (ámbito **Evento**, parámetros `ad_slot`,
  `ad_format` y `ad_layout`, los mismos que emite `AdSlot`).
- `run_report` con esas dimensiones responde **200** (ya no 400) y devuelve
  valores desde el **2026-12-23**, primer día con valores. No hay relleno
  histórico: los eventos anteriores aparecen como `(not set)`.
- Ventana **2026-12-23 → 2026-12-28**: **211 de 211** eventos `ad_slot_view`
  tienen las tres dimensiones informadas (0 `(not set)`):

  | `ad_slot` | `ad_format` | `ad_layout` | `ad_slot_view` |
  | --- | --- | --- | ---: |
  | `9211855669` | `fluid` | `in-article` | 64 |
  | `7533649128` | `autorelaxed` | `none` | 47 |
  | `8318758587` | `auto` | `none` | 43 |
  | `1528336569` | `auto` | `none` | 39 |
  | `6343236479` | `fluid` | `none` | 18 |

- **Límite:** los eventos `ad_impression` (los del vínculo AdSense–GA4) no
  llevan parámetros del sitio y aparecen vacíos o `(not set)` en estas
  dimensiones. El desglose por bloque/formato se lee en `ad_slot_view`; un
  fill por bloque cruzando `ad_impression` desglosado no es posible con estos
  datos.
- Con esto queda cerrada la tarea 1.1 de
  [`08-checklist-manual-2026-12-22.md`](08-checklist-manual-2026-12-22.md).

### Filtro `internal_dev_loopback`: estado 2026-12-28

El usuario confirmó el 2026-12-28 que `internal_dev_loopback` **ya estaba
Activo** (el registro del 16 dic lo daba como Pruebas). El estado de los
filtros de datos no es verificable por API/MCP, así que queda como reportado
por el usuario. El hit de prueba desde
`http://127.0.0.1:3000/read/pearl-jam/alive/` del 2026-12-28 (204 de GA4,
`tid=G-G0V37QYLQG`, hostname `127.0.0.1`) queda cubierto por el filtro activo y
no debe aparecer en los reportes estándar una vez procesado. Con esto queda
cerrada la tarea 1.2 de
[`08-checklist-manual-2026-12-22.md`](08-checklist-manual-2026-12-22.md).

### AdSense Sites vía MCP (`sbs-adsense`): lectura 2026-12-28

Lectura real con `sbs-adsense.run_report` (cuenta `pub-1429265610923949`,
dominio aislado `storiesbehindsongs.com`, zona `America/Mexico_City`, MXN).
Ventana de 7 días: **2026-12-21 → 2026-12-27**.

| Métrica | 21–27 dic | 14–20 dic | 16 dic (última UI) |
| --- | ---: | ---: | ---: |
| Páginas vistas | 121 | 130 | — |
| Solicitudes (`AD_REQUESTS`) | **267** | 269 | 417 |
| Coincidentes (`MATCHED_AD_REQUESTS`) | **72** | 97 | 98 |
| Cobertura (`AD_REQUESTS_COVERAGE`) | **26,97 %** | 36,06 % | 23,50 % |
| Impresiones | **68** | 94 | 96 |
| Clics | **0** | 0 | 0 |
| Ingreso estimado | **MXN 0,74** | MXN 0,82 | MXN 0,87 |
| Visibilidad (`ACTIVE_VIEW_VIEWABILITY`) | **74,63 %** | 50,00 % | 55,43 % |

Serie diaria (solicitudes / coincidentes / impresiones / ingreso / cobertura):

| Fecha | Solicitudes | Coincidentes | Impresiones | Ingreso | Cobertura |
| --- | ---: | ---: | ---: | ---: | ---: |
| 21 dic | 27 | 8 | 8 | MXN 0,09 | 29,63 % |
| 22 dic | 20 | 9 | 9 | MXN 0,05 | 45,00 % |
| 23 dic | 40 | 14 | 14 | MXN 0,16 | 35,00 % |
| 24 dic | 52 | 6 | 6 | MXN 0,03 | 11,54 % |
| 25 dic | 27 | 8 | 8 | MXN 0,05 | 29,63 % |
| 26 dic | 40 | 3 | 3 | MXN 0,05 | 7,50 % |
| 27 dic | 61 | 24 | 20 | MXN 0,33 | 39,34 % |

Por unidad (21–27 dic):

| `AD_UNIT_NAME` | Slot / ID | Solicitudes | Coincidentes | Impresiones | Clics | Ingreso | Cobertura | Visibilidad |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `in-article-sbs` | in-article / `9211855669` | 66 | 34 | 30 | 0 | MXN 0,31 | 51,52 % | 82,76 % |
| `Display Vertical` | home / `8318758587` | 49 | 20 | 20 | 0 | MXN 0,27 | 40,82 % | 70,00 % |
| `multiplex-sbs` | multiplex / `7533649128` | 145 | 17 | 17 | 0 | MXN 0,17 | 11,72 % | 64,71 % |
| `in-feed-sbs` | in-feed / `6343236479` | 7 | 1 | 1 | 0 | MXN 0,00 | 14,29 % | 100,00 % |
| `Multiplex Vertical` | sidebar / `1528336569` | — | — | — | — | — | — | — |

- **`Multiplex Vertical` (`1528336569`, slot sidebar) no devolvió filas** en
  la ventana (sin solicitudes registradas en el informe de AdSense).
- **Mapa real de unidades** (validado con `list_ad_units`): los nombres de
  AdSense no coinciden con los alias internos de slot; el detalle está en
  [`10-mcp-adsense.md`](10-mcp-adsense.md).
- **Comparación:** solicitudes casi planas (269 → 267), pero coincidentes
  −25,8 % (97 → 72), impresiones −27,7 % (94 → 68) e ingreso −9,8 % (MXN 0,82 →
  0,74). La cobertura cae 9,1 puntos (36,06 % → 26,97 %) y la visibilidad sube
  24,6 puntos (50,00 % → 74,63 %).
- **Cifras del vínculo GA4–AdSense vs API de AdSense:** en 21–27 dic el vínculo
  GA4 reporta 47 impresiones y MXN 0,6044 (tráfico con consentimiento); la API
  de AdSense reporta 68 impresiones y MXN 0,74. Son fuentes distintas y no se
  mezclan ni se fuerzan a cuadrar. El ingreso estimado puede ajustarse en días
  recientes.
- Con esto queda cerrada la tarea 2 de
  [`08-checklist-manual-2026-12-22.md`](08-checklist-manual-2026-12-22.md) sin
  pasar por la UI.

### Límites de la lectura

- `requests` y `matched` no existen en la Data API de GA4; se leen con
  `sbs-adsense.run_report` (API de AdSense) desde el 2026-12-28. La columna
  «requests» del informe Sites de la UI no se ha vuelto a leer manualmente.
- Las dimensiones `ad_slot`, `ad_format` y `ad_layout` ya están registradas y
  validadas (2026-12-28), con valores desde el 2026-12-23; no rellenan
  historial y `ad_impression` no las incluye, así que el desglose por
  bloque/formato solo existe en `ad_slot_view` desde esa fecha.
- El estado **Activo** de `internal_dev_loopback` es reportado por el usuario
  (2026-12-28); la API/MCP no expone el estado de los filtros de datos.
- El volumen mensual sigue por debajo de 1.000 impresiones: el ingreso se
  reporta como observación y no se usa como umbral estadístico.
- GSC publica con ~2 días de rezago y YouTube con ~2–3 días; en la lectura del
  21 dic faltaba el 20 dic en GSC (ya publicado y leído el 22 dic; ver
  [`07-triage-gsc-2026-12-21.md`](07-triage-gsc-2026-12-21.md)) y faltaba el
  fin de semana en YouTube. No se extrapolan días ausentes.

## Lectura 2026-12-28 (SPEC 35)

Lectura semanal con `GA4/AdSense` y YouTube hasta el **2026-12-27** y GSC hasta
el **2026-12-26** (el 27 no estaba publicado). El detalle del Carril 0 está en
[`09-triage-gsc-2026-12-28.md`](09-triage-gsc-2026-12-28.md).

### Semana 21–27 dic (GA4/AdSense) y 21–26 dic (GSC)

> Las cifras de AdSense de esta tabla son del **vínculo AdSense–GA4** (tráfico
> con consentimiento). La lectura directa con `sbs-adsense.run_report` (API de
> AdSense) da 68 impresiones y MXN 0,74 en la misma ventana; ver «AdSense Sites
> vía MCP».

| Dato | 21–27 dic | 14–20 dic | Variación |
| --- | ---: | ---: | ---: |
| Sesiones brutas | 177 | 182 | −2,7 % |
| Sesiones limpias (sin Singapur/China) | **133** | 144 | −7,6 % |
| Sesiones limpias con interacción | **62 (46,6 %)** | 82 (56,9 %) | −24,4 % |
| Páginas vistas limpias | **199** | 241 | −17,4 % |
| Orgánico limpio: sesiones / PV / con interacción | 38 / 90 / 32 | 47 / 106 / 30 | −19,1 % sesiones |
| Impresiones AdSense | **47** | 78 | −39,7 % |
| Clics AdSense | 0 | 0 | — |
| Ingreso | **MXN 0,6044** | MXN 0,6908 | −12,5 % |
| eCPM implícito | MXN 12,86 | MXN 8,86 | +45,1 % |
| RPM por PV limpio | MXN 3,04 | MXN 2,87 | +5,9 % |
| `ad_slot_view` / fill limpio | 213 / **22,1 % (47/213)** | 210 / 37,1 % | −15,0 puntos |

- **28 días móviles (30 nov–27 dic):** GA4 limpio 535 sesiones / 1.048 PV / 289
  con interacción (54,0 %). AdSense 216 impresiones, 0 clics, MXN 2,6349
  (eCPM ≈ MXN 12,20; RPM/PV ≈ MXN 2,51). La ventana no sobrescribe las líneas
  base históricas.
- **GSC (21–26, 6 días):** 29 clics / 5.212 impresiones / CTR 0,556 % / posición
  13,09; frente a 14–20: 44 / 10.164 / 0,433 % / 9,74. Impresiones/día 868,7
  frente a 1.452,0 (−40,2 %) y clics/día 4,83 frente a 6,29 (−23,2 %). La
  caída no se detuvo; triage, matriz página × consulta y matriz de decisión en
  [`09-triage-gsc-2026-12-28.md`](09-triage-gsc-2026-12-28.md).
- **YouTube (21–27):** `stories` 6.274 vistas / 2.338 minutos / duración media
  35 s / +7 netos; `what-a-show` 5.671 vistas / 9.421 minutos / 204 s / +4
  netos. En 28 días: `stories` 33.282 vistas / 11.259 min / 35 s; `what-a-show`
  29.462 / 40.310 min / 160 s. Sin sesiones `Organic Video` atribuibles en la
  semana (el piloto UTM seguía pendiente al cierre de esta ventana).
- **Piloto UTM (SPEC 25), actualización 2026-12-28:** el usuario etiquetó los
  5 vídeos del piloto (3 EN, 2 ES) con el enlace UTM del artículo en la
  descripción y como **enlace clicable en la sección final del vídeo**. Fecha de
  inicio: **2026-12-28**; ventana de 14 días: **2026-12-28 → 2027-01-10**;
  lectura objetivo: **2027-01-13** (rezago de YouTube de 2–3 días). El
  **comentario fijado** quedó confirmado por el usuario el **2026-12-28** en
  los canales EN y ES; el CTA en el outro sigue pendiente. La medición se
  hará por `utm_campaign`/`utm_content` y su cadena a `ad_impression`/ingreso;
  hasta entonces no hay sesiones atribuibles que reportar. Ese mismo día quedó
  puesto en ambos canales el enlace de portada con
  `utm_medium=channel&utm_content=channel-links` (reportado por el usuario);
  sus sesiones se reportan en línea aparte y no entran en la métrica puente ni
  en la cobertura de videos.

## Cadencia semanal (SPEC 35)

Protocolo **documentado y manual** (o ejecutado por un agente con los MCP del
proyecto), sin scripts, comandos nuevos ni tareas programadas. Se ejecuta cada
**lunes o primer día hábil con datos completos**; si un MCP publica con rezago,
se registra la fecha real de cobertura y no se extrapola. La primera lectura
bajo este protocolo es la del **2026-12-21** (arriba).

### Checklist de la lectura semanal

1. **GA4/AdSense** (`sbs-google-analytics`, propiedad `443516093`, MXN,
   `America/Mexico_City`): ventana semanal (lunes–domingo) y 28 días móviles.
   Leer bruto **y** limpio (sin Singapur/China, sin `localhost`/`127.0.0.1`,
   sin `/admin/*`): sesiones, `engagedSessions`, `screenPageViews`,
   `publisherAdImpressions`, `publisherAdClicks`, `totalAdRevenue`; reparto por
   `sessionDefaultChannelGroup` en el corte limpio.
2. **Fill:** `eventCount` de `ad_slot_view` y `ad_impression` por `pagePath`
   (y por `ad_slot`/`ad_format`/`ad_layout` desde el 2026-12-23); fill = `ad_impression ÷ ad_slot_view` del sitio
   limpio. Anotar `ad_slot_view` de `localhost`/`127.0.0.1` si aparece.
3. **GSC** (`sbs-search-console`, `https://storiesbehindsongs.com/`): fecha
   máxima disponible; clics, impresiones, CTR, posición media por fecha, y por
   `page`, `query`, `device` y `country`. Excluir `/admin/*` en el análisis;
   separar CTR home/no-home y no presentar consultas anonimizadas como
   ausencia de demanda.
4. **YouTube** (`sbs-youtube-analytics`, canales `stories` y `what-a-show`):
   vistas y minutos de la última semana completa disponible (con fecha real);
   `map_videos` solo si se cruzan referidos de YouTube; medir sesiones
   atribuidas por `utm_campaign` y su cadena a impresiones/ingreso, no solo
   vistas; separar `sessionMedium=channel` (portada del canal) de
   `video`/`shorts`.
5. **AdSense (`sbs-adsense`, API):** `run_report` para
   `storiesbehindsongs.com` (el filtro de dominio se inyecta), últimos 7 días:
   `AD_REQUESTS`, `MATCHED_AD_REQUESTS`, `IMPRESSIONS`, `CLICKS`,
   `ESTIMATED_EARNINGS`, `AD_REQUESTS_COVERAGE` y `ACTIVE_VIEW_VIEWABILITY`;
   repetir por `AD_UNIT_NAME`. La UI de AdSense Sites queda como respaldo
   manual; no se mezclan estas cifras con el vínculo AdSense–GA4.
6. **Cálculos:** eCPM = ingreso ÷ impresiones × 1.000; RPM/PV = ingreso ÷ PV ×
   1.000; fill = impresiones ÷ `ad_slot_view`; variaciones contra la semana
   anterior y contra la línea base histórica sin sobrescribirla.
7. **Registro:** añadir una sección `Lectura YYYY-MM-DD (SPEC 35)` a este
   documento con ventana, cortes, canales, fill, eCPM/RPM, GSC, YouTube, límites
   y decisión; actualizar los docs de estrategia afectados y las ventanas si
   corresponde.

### Plantilla de consultas reproducibles

```text
# GA4/AdSense — corte limpio semanal (ajustar fechas)
sbs-google-analytics.run_report
  property_id: "443516093"
  date_ranges: [{ start_date: "YYYY-MM-DD", end_date: "YYYY-MM-DD" }]
  dimensions: ["sessionDefaultChannelGroup"]
  metrics: ["sessions","engagedSessions","screenPageViews",
            "publisherAdImpressions","publisherAdClicks","totalAdRevenue"]
  currency_code: "MXN"
  dimension_filter: country not in ["Singapore","China"]   # + hostName not in ["localhost","127.0.0.1"]

# GA4/AdSense — fill por página (repetir con ad_impression)
run_report  dimensions: ["pagePath"]  metrics: ["eventCount"]
  dimension_filter: eventName = "ad_slot_view"

# GSC — semana (repetir por dimensión page/query/device/country)
sbs-search-console.query_search_analytics
  site_url: "https://storiesbehindsongs.com/"
  start_date: "YYYY-MM-DD"  end_date: "YYYY-MM-DD"
  dimensions: ["date"]

# YouTube — última semana completa disponible
sbs-youtube-analytics.run_report
  channel: "stories" | "what-a-show"
  start_date: "YYYY-MM-DD"  end_date: "YYYY-MM-DD"
  metrics: ["views","estimatedMinutesWatched"]

# AdSense UI (manual): Sites → fila storiesbehindsongs.com → últimos 7 días
# requests, matched, impressions, clicks, revenue, visibility
```

| Lectura | Cobertura GA4/AdSense | Cobertura GSC | Cobertura YouTube | Fill limpio | Ingreso (observación) | Nota |
| --- | --- | --- | --- | ---: | ---: | --- |
| 2026-12-21 | hasta 2026-12-20 | hasta 2026-12-19 | hasta 2026-12-18 | 39,2 % (78/199) | MXN 0,6908 | Lectura base de SPEC 35; ver sección anterior |
| 2026-12-22 | — | hasta 2026-12-20 | — | — | — | Actualización del triage GSC del Carril 0 (20 dic publicado, 14–20 vs 7–13 y matriz página × consulta en `07-triage-gsc-2026-12-21.md`); sin nueva lectura de GA4/AdSense ni YouTube |
| 2026-12-28 | hasta 2026-12-27 | hasta 2026-12-26 | hasta 2026-12-27 | 22,1 % (47/213) | MXN 0,6044 | Lectura semanal; GSC 21–26 vs 14–20 y 7–13 en `09-triage-gsc-2026-12-28.md` |

## Cómo se lee

| Pregunta | Fuente | Regla |
| --- | --- | --- |
| ¿Llega gente desde Google? | GSC | Clics, impresiones, CTR y posición por página y consulta. |
| ¿Qué hacen en el sitio? | GA4 | Eventos (`page_view`, `scroll`, `view_more`, `video_play`, `youtube_banner_click`), no sesiones. |
| ¿AdSense sigue sirviendo? | GA4 + AdSense | `publisherAdImpressions` > 0 y `requests`/`matched` en la UI. |
| ¿Se vende el inventario? | GA4 | `ad_impression ÷ ad_slot_view` (fill por bloque visible). |
| ¿Cuánto ingresa? | GA4 + AdSense | `totalAdRevenue`; el RPM se reporta sin umbral. |
| ¿La velocidad mejora? | Lighthouse + CrUX | `npm run perf:audit` y campo si CrUX tiene datos. |

Guardarraíles de la SPEC 22:

- **Impresiones en 0** durante 3 días consecutivos, fuera de la transición de
  Auto Ads: revisar `AdSlot` y revertir el `push` diferido a `push` inmediato.
- **Ingresos en 0** durante 7 días con impresiones > 0: revisar el reporte; no
  es un problema de carga.
- **Sesiones GA4:** no se usan como KPI mientras el filtro no esté activo.
- Las dos primeras semanas tras desactivar Auto Ads son transición y no cuentan
  para los guardarraíles.

## Archivos relacionados

- `opencode.jsonc`: declara `sbs-google-analytics` y `sbs-search-console` solo
  para este proyecto.
- `docs/medicion/02-mcp-y-credenciales.md`: cuentas, permisos y credenciales.
- `docs/estrategia/02-monetizacion-adsense.md`: política de bloques y Auto Ads.
- `docs/operacion/01-cmp-adsense.md`: consentimiento y CMP.
- `docs/medicion/10-mcp-adsense.md`: MCP propio de AdSense `sbs-adsense`
  (esqueleto, pendiente de autorización OAuth).
