# Inventario de datos

> **Estado:** Vigente
> **Última actualización:** 2026-12-07
> **Responsable:** analítica

## Contexto

Antes de decidir con datos hay que saber qué existe, dónde vive y con qué
retraso. Este documento es el mapa. Si una fuente no está aquí, no se usa para
tomar decisiones.

## Fuentes

| Fuente | Qué responde | Dónde | Retraso | Acceso |
| --- | --- | --- | --- | --- |
| PostgreSQL (Railway) | Contenido, tags, bandas, vistas guardadas | Servicio Postgres del proyecto `stories-behind-songs` | Tiempo real | `DATABASE_URL` (endpoint público del proxy TCP) |
| Google Search Console | Clics, impresiones, CTR, posición, indexación | Propiedad `storiesbehindsongs.com` | 2–3 días | MCP `sbs-search-console` |
| Google Analytics 4 | Sesiones, usuarios, engagement, eventos | Propiedad GA4 del sitio | 24–48 h | MCP `sbs-google-analytics` |
| Google AdSense | Ingresos, impresiones y clics | Vínculo AdSense–GA4 (`publisherAdImpressions`, `publisherAdClicks`, `totalAdRevenue`) y cuenta `ca-pub-1429265610923949` | 1–2 días | MCP `sbs-google-analytics`; interfaz para visibilidad y RPM detallado |
| YouTube Analytics | Vistas, minutos vistos, retención, suscriptores y audiencia por canal | API de YouTube Analytics (OAuth de usuario) | 2–3 días | MCP `sbs-youtube-analytics` |
| Railway | Despliegues, logs, uso de recursos | Proyecto `stories-behind-songs` | Tiempo real | MCP `railway` / CLI |
| Google Ads | Campañas pagadas (si existen) | Cuenta por confirmar | 1 día | MCP `google-ads` (deshabilitado) |
| Lighthouse / CrUX | Core Web Vitals de laboratorio y campo | Local y Search Console | 28 días (campo) | CLI / GSC |

## IDs verificados (2026-12-07)

| Identificador | Valor | No confundir con |
| --- | --- | --- |
| Propiedad GA4 | `443516093` | `8205413700` (ID del flujo) |
| Flujo web GA4 | `8205413700` | ID de propiedad |
| Medición GA4 | `G-G0V37QYLQG` | — |
| Propiedad GSC | `https://storiesbehindsongs.com/` | `sc-domain:...` (no existe) |
| Publisher AdSense | `pub-1429265610923949` | — |
| Canal YouTube EN | `UCn2pVT9umoWZ8pZxUcsbwXA` (`stories`) | Otro canal de la marca |
| Canal YouTube ES | `UCAFDrhBcb7pUWpcx8rDWHDw` (`what-a-show`) | Otro canal de la marca |

La propiedad GA4 y el flujo se validaron contra la Admin API; la propiedad GSC,
contra `list_sites`; el publisher, contra `.env`, `ads.txt` y el script. El
vínculo AdSense–GA4 se validó el 2026-12-07 con las métricas
`publisherAdImpressions` (23), `publisherAdClicks` (0) y `totalAdRevenue`
(MXN 0,410949) en la ventana 2026-11-09 → 2026-12-06.

## Datos de contenido (PostgreSQL)

| Tabla | Filas aprox. | Uso analítico |
| --- | --- | --- |
| `stories` | 75 | Universo de URLs y señal de popularidad; `views` se incrementa en cada carga de `/read/`. |
| `bands` | 8 | Agrupación de contenido y páginas de banda. |
| `tags` | 51 | Clústeres temáticos y enlazado interno. |
| `albums` | 32 | Contexto editorial y señal de popularidad; `views` se incrementa en cada carga de `/albums/{banda}/{álbum}/`. |
| `story_tags` | puente | Distribución de historias por tag. |

**`stories.views` es un contador en vivo (SPEC 12):** cada carga de
`/read/{banda}/{canción}/` incrementa la cifra en 1 mediante un beacon al
endpoint interno `/api/views/`. El incremento es atómico (`UPDATE ... SET
views = views + 1 ... RETURNING views`) y el número del hero se corrige en la
misma carga con el total que devuelve el servidor.

Límites que hay que tener presentes al interpretarlo:

- **No hay deduplicación.** Un F5, el back/forward del navegador y la
  navegación cliente A→B→A cuentan como visitas. El bfcache no cuenta porque
  el componente no se remonta, y los bots que no ejecutan JavaScript tampoco.
- **Solo `/read/` incrementa.** `/videos/{banda}/{canción}/` comparte la misma
  fila de `stories` y no suma, para no mezclar dos tipos de visita.
- **Es anónimo y sin cookies.** No se guarda IP, sesión ni hash de IP. No se
  añadirá deduplicación por IP: cambiaría la naturaleza del contador y no es
  una métrica de tráfico.
- **No es comparable con GA4.** GA4 mide sesiones, filtra parte de los bots y
  aplica su propio modelo de consentimiento. `views` es una señal de
  popularidad editorial, no una fuente de tráfico.
- **El resto del sitio va por ISR.** Home, bandas, tags, sidebar y Related
  Songs se regeneran como máximo cada 60 s **por instancia**; una recarga dura
  puede mostrar el total con hasta un minuto de retraso. El hero de la ficha
  se corrige al instante.
- **Coste de escritura:** `views` está indexado (`stories_views_idx`) y cada
  incremento es un update no-HOT (reescribe heap e índice). A esta escala es
  aceptable; el esquema no se toca.

**`albums.views` es un contador en vivo (SPEC 36):** cada carga de
`/albums/{banda}/{álbum}/` incrementa la cifra del álbum en 1 mediante un beacon
al endpoint interno `/api/album-views/`. El incremento es atómico (`UPDATE ...
SET views = views + 1 ... RETURNING views`) y el número de la ficha se corrige
en la misma carga con el total devuelto por el servidor. El contador no toca
`updated_at`, de modo que la URL versionada de la portada (`?v=`) no cambia con
las visitas.

Límites y uso:

- **Misma configuración que `stories.views`:** cada carga cuenta sin
  deduplicación, anónimo y sin cookies; no hay filtro de bots ni rate limit. Un
  F5, back/forward y la navegación cliente A→B→A cuentan; el bfcache no, y los
  bots que no ejecutan JavaScript tampoco.
- **Solo `/albums/{banda}/{álbum}/` incrementa.** La portada, `/bands/{banda}/`,
  el `AlbumShelf`, la búsqueda y la sección «Albums More Popular» solo enlazan.
- **La portada ordena con `albums.views`** («Albums More Popular», top 10 con
  `views > 0` y desempate `id DESC`, oculta si no hay ninguno). Es una señal de
  popularidad editorial, no una métrica comparable con GA4.
- **El resto del sitio va por ISR** de 60 s por instancia (la sección de la
  portada puede mostrar el orden con hasta un minuto de retraso en recarga
  dura; la ficha del álbum se corrige al instante).
- **Coste de escritura:** `views` está indexado (`albums_views_idx`) y cada
  incremento es un update no-HOT. A 32 filas y el volumen actual es
  despreciable; se acepta sin tocar el esquema de escritura.

## Eventos del sitio (GA4)

Ver la definición completa en
[01-taxonomia-eventos.md](01-taxonomia-eventos.md). La medición de los dos
canales de YouTube está en [03-youtube.md](03-youtube.md).

| Evento | Origen | Estado |
| --- | --- | --- |
| `page_view` | GA4 automático | Activo al definir `NEXT_PUBLIC_GA_MEASUREMENT_ID` |
| `view_more` | `StoryGrid` | Implementado |
| `youtube_banner_click` | `YoutubeBanner` (home) y `YoutubeChannelPromo` (ficha) | Implementado |
| `search` | Medición mejorada de GA4 (parámetro `q`) | Activar en GA4 |
| `scroll` (90 %) | Medición mejorada de GA4 | Activar en GA4 |
| `outbound_click` | Medición mejorada de GA4 | Activar en GA4 |
| `ad_impression` | AdSense, reenviado a GA4 | Activo (23 en 28 días al 2026-12-07) |
| `video_play` | `VideoFacade` (SPEC 22) | Pendiente de implementar |

## Calidad de los datos

- **GSC y GA4 no cuadran por diseño:** GSC mide clics en resultados de Google;
  GA4 mide sesiones. Las diferencias de 20–40 % son normales.
- **AdSense reporta por página y país**, no por sesión. El cruce con GA4 es
  aproximado.
- **`/search/` no se indexa**, pero sus page views sí cuentan en GA4. Excluirlo
  en los informes de contenido.
- **Tráfico de bots:** GA4 filtra parte, no todo. Picos raros se contrastan con
  logs de Railway antes de celebrar.
- **Tráfico interno y de centro de datos:** al 2026-12-07 había 26 sesiones de
  `localhost`/`127.0.0.1`, 195 de Singapur y 42 de China, todas directas. Es
  patrón de crawler o desarrollo, no de lectores. Se activa una regla de
  tráfico interno en GA4, se revisa el tráfico de centros de datos y se lee el
  orgánico por separado; no se borra historial ni se cambia la propiedad.
- **AdSense:** las métricas del vínculo (`publisherAdImpressions`,
  `publisherAdClicks`, `totalAdRevenue`) son la fuente canónica para agentes.
  El ingreso empieza el 2026-12-02 y el volumen es bajo: el RPM se reporta,
  todavía no se usa como umbral. Consulta y filtro de tráfico interno en
  [04-adsense-ga4-y-trafico-interno.md](04-adsense-ga4-y-trafico-interno.md).
- **YouTube vs sitio:** YouTube Analytics no reporta clics salientes y el
  referrer llega como `https://www.youtube.com/` sin ID de video. La atribución
  por canal exige UTM en las descripciones; sin UTM, las sesiones de GA4 no se
  pueden asignar a `stories` ni a `what-a-show`.
- **Zona horaria:** fijar todos los informes a `America/Mexico_City` o UTC, pero
  no mezclar.

## Reglas de uso

1. Toda cifra en un documento lleva fuente, rango de fechas y zona horaria.
2. No se compara un periodo de 7 días con uno de 30.
3. Los datos de menos de 28 días del sitio nuevo son línea base, no tendencia.
4. Si dos fuentes discrepan, se documenta la discrepancia; no se elige la que
   conviene.
5. Los datos personales no se exportan ni se pegan en documentos.
