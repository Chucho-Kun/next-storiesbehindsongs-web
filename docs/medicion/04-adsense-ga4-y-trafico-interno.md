# AdSense desde GA4 y filtro de tráfico interno

> **Estado:** Vigente
> **Última actualización:** 2026-12-15
> **Responsable:** analítica / desarrollo

## Contexto

AdSense no tiene un MCP propio y no hace falta: la propiedad GA4 `443516093`
tiene el **vínculo con AdSense** activo desde el 2026-12-02, así que el mismo
MCP de Analytics (`sbs-google-analytics`) devuelve las métricas del publisher.
La interfaz de AdSense sigue siendo la vía para el desglose por bloque y la
visibilidad, que GA4 no expone.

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
| `ad_slot_view` | — | 140 |
| `ad_impression` | — | 42 |
| Fill (`ad_impression ÷ ad_slot_view`) | — | **0,30** |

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

## Filtro de tráfico interno (paso manual)

No se borra historial ni se cambia de propiedad. En GA4:

1. **Administrador → Flujos de datos →** flujo web
   `storiesbehindsongs.com` **→ Configurar ajustes de etiquetas → Definir el
   tráfico interno.**
2. **Crear** una regla llamada `internal_dev`:
   - **Tipo de coincidencia:** `Hostname`
   - **Operador:** `coincide con la expresión regular`
   - **Valor:** `^(localhost|127\.0\.0\.1)$`
3. Guardar. La regla marca los eventos con el parámetro `Traffic_Type` =
   `internal_dev`; no filtra por sí sola.
4. **Administrador → Configuración de datos → Filtros de datos → Crear filtro
   → Tráfico interno.** Seleccionar la regla `internal_dev` y empezar en estado
   **Testing** durante una semana; después pasarla a **Active**.
5. Verificar que funciona: el filtro **no** se aplica a Tiempo real (GA4 lo
   ignora). Abrir el sitio desde `localhost`, esperar 24 h y comprobar en
   **Informes → Adquisición** o **Explorar** que la sesión no aparece; también
   se puede crear un segmento temporal con `Traffic_Type` para ver el tráfico
   marcado antes de activar el filtro.

El filtro no se aplica al historial. Para el periodo anterior se documenta el
sesgo en lugar de corregirlo: 26 sesiones de `localhost` y el tráfico de
Singapur/China siguen dentro de las cifras viejas.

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
