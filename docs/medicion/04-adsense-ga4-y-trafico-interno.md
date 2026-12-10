# AdSense desde GA4 y filtro de tráfico interno

> **Estado:** Vigente
> **Última actualización:** 2026-12-10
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
| ¿AdSense sigue sirviendo? | GA4 + AdSense | `publisherAdImpressions` > 0. |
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
