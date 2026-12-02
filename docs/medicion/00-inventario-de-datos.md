# Inventario de datos

> **Estado:** Vigente
> **Última actualización:** 2026-12-02
> **Responsable:** analítica

## Contexto

Antes de decidir con datos hay que saber qué existe, dónde vive y con qué
retraso. Este documento es el mapa. Si una fuente no está aquí, no se usa para
tomar decisiones.

## Fuentes

| Fuente | Qué responde | Dónde | Retraso | Acceso |
| --- | --- | --- | --- | --- |
| PostgreSQL (Railway) | Contenido, tags, bandas, vistas guardadas | Servicio Postgres del proyecto `stories-behind-songs` | Tiempo real | `DATABASE_URL` (endpoint público del proxy TCP) |
| Google Search Console | Clics, impresiones, CTR, posición, indexación | Propiedad `storiesbehindsongs.com` | 2–3 días | MCP `google-search-console` |
| Google Analytics 4 | Sesiones, usuarios, engagement, eventos | Propiedad GA4 del sitio | 24–48 h | MCP `google-analytics` |
| Google AdSense | Ingresos, RPM, impresiones, visibilidad | Cuenta `ca-pub-1429265610923949` | 1–2 días | Interfaz (API pendiente) |
| Railway | Despliegues, logs, uso de recursos | Proyecto `stories-behind-songs` | Tiempo real | MCP `railway` / CLI |
| Google Ads | Campañas pagadas (si existen) | Cuenta por confirmar | 1 día | MCP `google-ads` (deshabilitado) |
| Lighthouse / CrUX | Core Web Vitals de laboratorio y campo | Local y Search Console | 28 días (campo) | CLI / GSC |

## IDs verificados (2026-12-02)

| Identificador | Valor | No confundir con |
| --- | --- | --- |
| Propiedad GA4 | `443516093` | `8205413700` (ID del flujo) |
| Flujo web GA4 | `8205413700` | ID de propiedad |
| Medición GA4 | `G-G0V37QYLQG` | — |
| Propiedad GSC | `https://storiesbehindsongs.com/` | `sc-domain:...` (no existe) |
| Publisher AdSense | `pub-1429265610923949` | — |

La propiedad GA4 y el flujo se validaron contra la Admin API; la propiedad GSC,
contra `list_sites`; el publisher, contra `.env`, `ads.txt` y el script.

## Datos de contenido (PostgreSQL)

| Tabla | Filas aprox. | Uso analítico |
| --- | --- | --- |
| `stories` | 75 | Universo de URLs; `views` es un valor migrado, no un contador en vivo. |
| `bands` | 8 | Agrupación de contenido y páginas de banda. |
| `tags` | 51 | Clústeres temáticos y enlazado interno. |
| `albums` | 32 | Contexto editorial, no se mide. |
| `story_tags` | puente | Distribución de historias por tag. |

**Advertencia:** `stories.views` viene del sitio legacy y **no se incrementa**
con las visitas nuevas. No sirve como métrica de tráfico. Para tráfico se usa
GA4; para popularidad editorial se puede mantener como valor histórico.

## Eventos del sitio (GA4)

Ver la definición completa en
[01-taxonomia-eventos.md](01-taxonomia-eventos.md).

| Evento | Origen | Estado |
| --- | --- | --- |
| `page_view` | GA4 automático | Activo al definir `NEXT_PUBLIC_GA_MEASUREMENT_ID` |
| `view_more` | `StoryGrid` | Implementado |
| `youtube_banner_click` | `YoutubeBanner` (home) y `YoutubeChannelPromo` (ficha) | Implementado |
| `search` | Medición mejorada de GA4 (parámetro `q`) | Activar en GA4 |
| `scroll` (90 %) | Medición mejorada de GA4 | Activar en GA4 |
| `outbound_click` | Medición mejorada de GA4 | Activar en GA4 |
| `ad_impression` | AdSense (no GA4) | Se lee en AdSense |

## Calidad de los datos

- **GSC y GA4 no cuadran por diseño:** GSC mide clics en resultados de Google;
  GA4 mide sesiones. Las diferencias de 20–40 % son normales.
- **AdSense reporta por página y país**, no por sesión. El cruce con GA4 es
  aproximado.
- **`/search/` no se indexa**, pero sus page views sí cuentan en GA4. Excluirlo
  en los informes de contenido.
- **Tráfico de bots:** GA4 filtra parte, no todo. Picos raros se contrastan con
  logs de Railway antes de celebrar.
- **Zona horaria:** fijar todos los informes a `America/Mexico_City` o UTC, pero
  no mezclar.

## Reglas de uso

1. Toda cifra en un documento lleva fuente, rango de fechas y zona horaria.
2. No se compara un periodo de 7 días con uno de 30.
3. Los datos de menos de 28 días del sitio nuevo son línea base, no tendencia.
4. Si dos fuentes discrepan, se documenta la discrepancia; no se elige la que
   conviene.
5. Los datos personales no se exportan ni se pegan en documentos.
