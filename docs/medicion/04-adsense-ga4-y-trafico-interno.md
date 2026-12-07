# AdSense desde GA4 y filtro de tráfico interno

> **Estado:** Vigente
> **Última actualización:** 2026-12-07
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

Verificación del 2026-12-07:

| Dato | Valor |
| --- | --- |
| Impresiones AdSense | 23 |
| Clics AdSense | 0 |
| Ingreso | MXN 0,410949 |
| Primer día con datos | 2026-12-02 |

Las 23 impresiones coinciden con el evento `ad_impression` de GA4. El volumen
es mínimo: **el RPM no es un umbral estable** con menos de 1.000
impresiones/mes. Se reporta, no se usa para decidir.

## Filtro de tráfico interno (paso manual)

No se borra historial ni se cambia de propiedad. En GA4:

1. **Administrador → Flujos de datos →** flujo web
   `storiesbehindsongs.com` **→ Configurar ajustes de etiquetas → Definir el
   tráfico interno.**
2. Crear una regla `internal_dev` con condición
   `Traffic_Type` coincide con la expresión regular
   `^(localhost|127\.0\.0\.1)$` (el campo `Traffic_Type` existe tras crear la
   definición; si no aparece, usar `Hostname`).
3. **Administrador → Configuración de datos → Filtros de datos →** crear el
   filtro **Tráfico interno** con estado *Testing* durante una semana y luego
   *Active*.
4. Confirmar en **Tiempo real** que una visita a `http://localhost:3000` queda
   excluida.

El filtro no se aplica al historial. Para el periodo anterior se documenta el
sesgo en lugar de corregirlo: 26 sesiones de `localhost` y el tráfico de
Singapur/China siguen dentro de las cifras viejas.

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
