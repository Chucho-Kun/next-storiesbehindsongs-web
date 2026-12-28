# Auditoría de fill por página y unidad (SPEC 34)

> **Estado:** Vigente (auditoría 2026-12-18; sin cambios de anuncios; actualización de lectura 2026-12-21; dimensiones de evento validadas 2026-12-28)
> **Última actualización:** 2026-12-28
> **Responsable:** analítica / desarrollo

## Contexto y alcance

Auditoría de la Fase 1 de la
[SPEC 34](../../specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md).
Ventana de lectura: **2026-12-12 → 2026-12-17** (6 días), con el corte
**sin centro de datos** para sesiones/engagement y excluyendo `localhost`,
`127.0.0.1` y `/admin/*` cuando la fuente lo permite. El denominador del fill es
`ad_slot_view` (bloque visible al 50 % o más) y el numerador `ad_impression`
(evento del vínculo AdSense–GA4). La línea base congelada del 2026-12-18 es
**32,7 % (69/211)** con todos los hosts; esta auditoría reporta además el corte
del sitio (`storiesbehindsongs.com`: **69/200 = 34,5 %**) para no mezclar
tráfico de desarrollo.

Fuentes y consultas reproducibles:

```text
# GA4, fill por página (repetir con hostName = storiesbehindsongs.com)
run_report
  property_id: "443516093"
  date_ranges: [{ start_date: "2026-12-12", end_date: "2026-12-17" }]
  dimensions: ["pagePath", "eventName"]
  metrics: ["eventCount"]
  dimension_filter: eventName in ["ad_slot_view", "ad_impression"]

# GA4, páginas vistas y hosts
run_report  dimensions: ["pagePath"]  metrics: ["screenPageViews"]
run_report  dimensions: ["hostName", "eventName"]  metrics: ["eventCount"]

# AdSense (API vía sbs-adsense desde el 2026-12-28; antes UI Sites):
# requests, matched, impressions, clicks, revenue, visibility
# sbs-adsense.run_report (dominio aislado storiesbehindsongs.com),
# métricas AD_REQUESTS, MATCHED_AD_REQUESTS, IMPRESSIONS, CLICKS,
# ESTIMATED_EARNINGS, AD_REQUESTS_COVERAGE, ACTIVE_VIEW_VIEWABILITY
```

**Límite de la API:** `requests` y `matched` no existen en la Data API de GA4,
pero sí en la API de AdSense vía `sbs-adsense` (desde el 2026-12-28). Al
2026-12-18, fecha de esta auditoría, los parámetros `ad_slot`, `ad_format` y
`ad_layout` que ya envía `AdSlot` **no estaban registrados como dimensiones
personalizadas de evento** en GA4 (`Field customEvent:ad_slot is not a valid
dimension`); quedaron registrados y validados el 2026-12-28 con valores desde
el 2026-12-23. Por eso esta auditoría llega a **página** y a **familia/unidad
deducida del código**, no a un desglose empírico por ID de bloque o formato en
su ventana.

## Fase 0: estado de medición

- **Filtro `internal_dev_loopback`:** no verificable por API. No hay sesiones ni
  eventos de `127.0.0.1` en 2026-12-12 → 17. El usuario confirmó el 2026-12-28
  que el filtro ya estaba **Activo** (el registro del 16 dic lo daba como
  Pruebas).
- **Filtro `internal_dev_localhost`:** la ventana contiene **2 sesiones / 11
  páginas vistas / 11 `ad_slot_view` / 11 `page_view` de `localhost` el
  2026-12-14** (todo el tráfico de desarrollo del periodo). Esas 11 vistas de
  bloque están dentro de los 211 `ad_slot_view` de la línea base congelada y
  explican la diferencia 211 → 200 al limpiar el host. No hay eventos de
  `localhost` después del 14 dic en esta ventana. Las 11 vistas se reparten en
  `/top-the-beatles-songs/` (6), `/` (2), `/read/the-beatles/come-together/`
  (2) y `/videos/the-beatles/yesterday/` (1); las 6 de TOP Beatles son el
  **único** registro de esa página en la ventana (0 PV y 0 eventos en el sitio
  limpio).
- **AdSense `requests`/`matched` (resuelto vía MCP `sbs-adsense` el
  2026-12-28):** lectura real de la API de AdSense, dominio aislado
  `storiesbehindsongs.com`, ventana 21–27 dic: **267 solicitudes, 72
  coincidentes (26,97 %), 68 impresiones, 0 clics, MXN 0,74, 74,63 % de
  visibilidad**; por unidad en
  [`04-adsense-ga4-y-trafico-interno.md`](04-adsense-ga4-y-trafico-interno.md).
  Lectura manual anterior (2026-12-16): 417 solicitudes, 98 coincidentes
  (23,50 %), 96 impresiones, 0 clics, MXN 0,87, 55,43 % visibles.
- **Base congelada:** la línea base de 2026-12-18 (GSC, GA4, AdSense y fill
  32,7 %) queda en
  [`04-adsense-ga4-y-trafico-interno.md`](04-adsense-ga4-y-trafico-interno.md)
  y en la SPEC 34; esta auditoría no la sobrescribe.

## Actualización 2026-12-21 (SPEC 35)

Lectura base de la
[SPEC 35](../../specs/35-ingresos-adsense-estrategia-enfoque-mixto.md) con
GA4/AdSense hasta el 2026-12-20. No cambia la auditoría del 2026-12-18 ni
ningún bloque:

| Ventana | `ad_slot_view` | `ad_impression` | Fill | Nota |
| --- | ---: | ---: | ---: | --- |
| 12–15 dic (base SPEC 33) | 168 | 53 | 31,5 % | Línea base histórica |
| 12–17 dic con todos los hosts (congelada SPEC 34) | 211 | 69 | 32,7 % | Incluye 11 vistas de `localhost` del 14 dic |
| 12–17 dic limpia | 200 | 69 | 34,5 % | Sitio `storiesbehindsongs.com` |
| **14–20 dic limpia** | **199** | **78** | **39,2 %** | Base operativa vigente de SPEC 35; `localhost` fuera desde el 14 dic |
| **19–20 dic** (fin de semana) | **38** | **19** | **50,0 %** | Muestra pequeña; no es umbral ni conclusión |

El fill semanal **sube de 34,5 % a 39,2 %** (78/199), mientras el ingreso cae
25,6 % (MXN 0,6908 frente a MXN 0,9288 en 7–13 dic) por mezcla geográfica/eCPM:
las impresiones dependen de pocas sesiones de países con eCPM distinto (el 19
dic una sesión de Italia produjo 9 de las 14 impresiones del día). Las 78
impresiones de la semana son el 96 % orgánico en corte limpio (63 de Organic
Search, MXN 0,6628). La lectura detallada, el corte por canal y la cadencia
semanal están en
[`04-adsense-ga4-y-trafico-interno.md`](04-adsense-ga4-y-trafico-interno.md).
El objetivo operativo de ≥45–50 % sigue **condicionado a que la auditoría/UI
confirme causa accionable**; no se fija como umbral de aceptación y las muestras
de fin de semana no se usan para cerrar el gate.

- **Pendientes manuales de UI (Carril 1):** cerrados el 2026-12-28 salvo lo
  que dependa de ventanas: dimensiones de evento `ad_slot`/`ad_format`/
  `ad_layout` registradas y validadas; `internal_dev_loopback` **Activo**
  (reportado por el usuario); lectura de `storiesbehindsongs.com` hecha con
  `sbs-adsense.run_report` (21–27 dic: 267 solicitudes / 72 coincidentes / 68
  impresiones / MXN 0,74 / 74,63 % visibilidad).
- **Carril 3 (desde 2027-01-14):** `AdSlot` ya dispone de la capacidad genérica
  de **tamaño fijo opcional** (`width`/`height`, con estilos y atributos
  probados en `src/lib/ad-slot.test.ts`), sin activar ninguna unidad ni bloque.
  El gate del 2027-01-13 decide si algún experimento la usa y con qué tamaño.
- **Guardarraíl de LCP desde 2027-01-14 (SPEC 35):** relativo al mismo entorno
  (`npm run perf:audit` antes/después, mediana de 3, contra línea base local de
  la misma plantilla; tolerancia máxima del mayor entre +10 % o +100 ms) más
  CLS ≤0,05 absoluto. El umbral absoluto de LCP ≤2,5 s se evalúa con
  campo/CrUX cuando exista y se incorpora la decisión de SPEC 33 cuando se
  cierre.

## Mapa de bloques en código (2026-12-18)

`AdSlot` mantiene `minHeight` reservada, `push` diferido por
`IntersectionObserver` (200 px) y `ad_slot_view` al 50 % de visibilidad. Todas
las variables de bloques están definidas en producción (Railway, entorno
`production`: `NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `_IN_ARTICLE`, `_IN_FEED`,
`_MULTIPLEX`, `_SIDEBAR` e `NEXT_PUBLIC_ADSENSE_IN_FEED_LAYOUT_KEY`; valores
redactados por Railway).

| Familia / ruta | Bloque(s) | Formato / layout | `minHeight` | Bloques por página | Nota |
| --- | --- | --- | ---: | ---: | --- |
| Home `/` | `SLOT_HOME` (display) | `auto` | 280 px | 1 | Entre «Bands More Popular» y «Recent Articles» |
| Home `/` | `SLOT_IN_FEED` | `fluid` + `layoutKey` | 320 px | 1 | Dentro de «Recent Articles», tras la tarjeta 10; `layoutKey` en producción |
| Home `/` | `SLOT_MULTIPLEX` | `autorelaxed` | 360 px | 1 | Entre las dos cuadrículas; **mismo ID** que el cierre de `/read/*` |
| `/read/*` | `SLOT_IN_ARTICLE` | `fluid` + `layout: in-article` | 250 px | 1 o 2 | Tras el 2.º párrafo; segundo tras el 6.º si el cuerpo tiene ≥ 9 párrafos |
| `/read/*` | `SLOT_MULTIPLEX` | `autorelaxed` | 360 px | 1 | Tras el FAQ |
| `/read/*` | `SLOT_SIDEBAR` | `auto` | 250 px | 1 | `md+`, tras la 2.ª tarjeta de «Most Popular Stories» |
| `/albums/*`, `/bands/*` | `SLOT_HOME` (reutilizado como display) | `auto` | 250 px | 1 | Reubicado in-content el 2026-12-16 19:38 UTC (SPEC 33 Fase 2) |
| `/tags/*`, `/videos/*`, `/bands/[band]/top-20/` | `SLOT_HOME` (display) | `auto` | 250 px | 1 | Un bloque |
| `/top-the-beatles-songs/` | `SLOT_HOME`, `SLOT_IN_FEED` (+ `layoutKey`), `SLOT_MULTIPLEX` | `auto`, `fluid`, `autorelaxed` | 250/320/360 px | 3 | Tras el vídeo 6, tras el 18 y al cierre |
| `/about/`, `/search/`, `/favorites/`, `/admin/*` | — | — | — | 0 | Sin anuncio por diseño |

Validación de `layoutKey`: el valor de `NEXT_PUBLIC_ADSENSE_IN_FEED_LAYOUT_KEY`
está presente en producción y se pasa a `data-ad-layout-key` en home,
`/top-the-beatles-songs/` y en `StoryGrid` (posición 10). El componente emite
`ad_format="fluid"` y `ad_layout="none"` en ese bloque; **la clave de layout no
viaja en el evento** (solo en el `<ins>`), así que su rendimiento por bloque no
es medible en GA4 ni siquiera con las dimensiones de evento registradas el
2026-12-28, salvo separar la unidad. No se ha cambiado `AdSlot` ni ningún
`layoutKey` en esta auditoría.

## Resultado por sección (sitio limpio, 2026-12-12 → 17)

| Sección | Páginas con actividad | `ad_slot_view` | `ad_impression` | Fill | PV (`screenPageViews`) | Vistas/PV |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home `/` | 1 | 49 | 23 | **46,9 %** | 68 | 0,72 |
| `/read/*` | 39 | 134 | 41 | **30,6 %** | 85 | 1,58 |
| `/albums/*` | 12 | 7 | 3 | 42,9 % | 19 | 0,37 |
| `/bands/*` | 8 | 8 | 2 | 25,0 % | 26 | 0,31 |
| `/tags/*` | 7 | 2 | 0 | 0 % | 9 | 0,22 |
| `/videos/*` | 1 | 0 | 0 | — | 1 | 0 |
| Resto (sin anuncio o URL basura) | 3 | 0 | 0 | — | 10 | 0 |
| **Sitio limpio** | — | **200** | **69** | **34,5 %** | **218** | **0,92** |
| Todos los hosts (incluye `localhost`) | — | 211 | 69 | **32,7 %** | 229 | 0,92 |

- El fill limpio sube a **34,5 %** al quitar las 11 vistas de bloque de
  `localhost`; la línea base congelada (32,7 %) se conserva como referencia
  histórica.
- La home concentra 49 de las 200 vistas de bloque y el 47 % de fill; `/read/*`
  concentra 134 vistas (67 %) y el 30,6 % de fill. Álbumes y bandas siguen con
  muestras diminutas (19 y 26 PV) y su bloque reubicado solo lleva horas de la
  ventana mixta: **no es atribuible todavía** (lectura 14/28 días:
  2026-12-30 / 2027-01-13).
- Por día (todos los hosts): 12 dic 41/12 = 29,3 %; 13 dic 36/10 = 27,8 %;
  14 dic 62/19 = 30,6 %; 15 dic 29/12 = 41,4 %; 16 dic 26/6 = 23,1 %;
  17 dic 17/10 = 58,8 %. La ventana mixta 16–17 dic suma 43/16 = 37,2 %.

## Páginas con impresión (16 páginas = 69 impresiones)

| Página | `ad_slot_view` | `ad_impression` | Fill | PV |
| --- | ---: | ---: | ---: | ---: |
| `/` | 49 | 23 | 46,9 % | 68 |
| `/read/guns-n-roses/patience/` | 17 | 5 | 29,4 % | 8 |
| `/read/guns-n-roses/dont-cry/` | 15 | 6 | 40,0 % | 7 |
| `/read/michael-jackson/we-are-the-world/` | 11 | 4 | 36,4 % | 11 |
| `/read/michael-jackson/billie-jean/` | 9 | 2 | 22,2 % | 3 |
| `/read/nirvana/territorial-pissings/` | 7 | 5 | 71,4 % | 3 |
| `/read/queen/bohemian-rhapsody/` | 7 | 4 | 57,1 % | 3 |
| `/read/nirvana/rape-me/` | 7 | 3 | 42,9 % | 2 |
| `/read/queen/somebody-to-love/` | 6 | 2 | 33,3 % | 3 |
| `/read/queen/killer-queen/` | 5 | 4 | 80,0 % | 3 |
| `/read/nirvana/drain-you/` | 4 | 5 | 125,0 %* | 3 |
| `/bands/nirvana/top-20/` | 2 | 2 | 100,0 % | 3 |
| `/read/michael-jackson/i-just-cant-stop-loving-you/` | 2 | 1 | 50,0 % | 1 |
| `/albums/guns-n-roses/gnr-lies/` | 1 | 1 | 100,0 % | 1 |
| `/albums/pearl-jam/vs/` | 1 | 1 | 100,0 % | 1 |
| `/albums/the-rolling-stones/let-it-bleed/` | 1 | 1 | 100,0 % | 2 |

\* `drain-you` supera 100 % porque un bloque puede devolver varios anuncios
(multiplex/in-feed) o por atribución entre página/evento; no se acota como
umbral ni se usa para decidir.

## Páginas visibles sin impresión (34 páginas)

Todas tienen `ad_slot_view` > 0 y `ad_impression` = 0 en la ventana limpia.
Muestras de 1 vista no permiten concluir; se señalan las de ≥ 2:

| Página | `ad_slot_view` | PV |
| --- | ---: | ---: |
| `/read/nirvana/polly/` | 9 | 4 |
| `/read/the-beatles/yesterday/` | 7 | 2 |
| `/read/queen/dont-stop-me-now/` | 4 | 3 |
| `/albums/guns-n-roses/appetite-for-destruction/` | 2 | 5 |
| `/bands/the-beatles/` | 2 | 5 |
| `/read/guns-n-roses/estranged/` | 2 | 2 |
| `/read/michael-jackson/smooth-criminal/` | 2 | 2 |
| `/read/queen/we-are-the-champions/` | 2 | 2 |
| `/albums/led-zeppelin/led-zeppelin-iv/` | 1 | 1 |
| `/albums/led-zeppelin/physical-graffiti/` | 1 | 1 |
| `/bands/guns-n-roses/` | 1 | 6 |
| `/bands/michael-jackson/` | 1 | 2 |
| `/bands/nirvana/` | 1 | 4 |
| `/bands/the-rolling-stones/` | 1 | 1 |
| `/read/guns-n-roses/paradise-city/` | 1 | 1 |
| `/read/guns-n-roses/sweet-child-o-mine/` | 1 | 1 |
| `/read/michael-jackson/man-in-the-mirror/` | 1 | 1 |
| `/read/michael-jackson/thriller/` | 1 | 1 |
| `/read/nirvana/aneurysm/` | 1 | 1 |
| `/read/nirvana/serve-the-servants/` | 1 | 1 |
| `/read/nirvana/something-in-the-way/` | 1 | 1 |
| `/read/nirvana/the-man-who-sold-the-world/` | 1 | 1 |
| `/read/pearl-jam/alive/` | 1 | 1 |
| `/read/pearl-jam/better-man/` | 1 | 2 |
| `/read/pearl-jam/daughter/` | 1 | 1 |
| `/read/queen/crazy-little-thing-called-love/` | 1 | 1 |
| `/read/the-beatles/all-you-need-is-love/` | 1 | 1 |
| `/read/the-beatles/hey-jude/` | 1 | 1 |
| `/read/the-beatles/i-want-to-hold-your-hand/` | 1 | 1 |
| `/read/the-beatles/let-it-be/` | 1 | 1 |
| `/read/the-rolling-stones/brown-sugar/` | 1 | 1 |
| `/read/the-rolling-stones/paint-it-black/` | 1 | 1 |
| `/tags/played-until-hated/` | 1 | 1 |
| `/tags/versions-in-other-languages/` | 1 | 1 |

## Páginas con vistas pero bloque no visto (16 páginas con `AdSlot`)

PV > 0 y `ad_slot_view` = 0 en el sitio limpio: el bloque no llegó a estar al
50 % en pantalla (o la sesión no hizo scroll). Se excluyen `/search/` (8 PV),
`/about/` (1) y `/bands/` (4), que no montan anuncio por diseño, y dos URLs
basura (`/typo3/...` y un `.mp4` servido como página).

- Álbumes: `dangerous` 2 PV, `bleach` 2, `bad` 1, `ten` 1,
  `a-day-at-the-races` 1, `beggars-banquet` 1.
- Bandas: `/bands/led-zeppelin/` 1 PV.
- Fichas: `black-dog` 1, `breed` 1, `another-one-bites-the-dust` 1.
- Tags: `based-on-real-events` 3, `composed-in-record-time` 1, `curious-fact`
  1, `dark-song` 1, `release-emotions` 1.
- Vídeos: `/videos/pearl-jam/even-flow/` 1.

## Clasificación de causa (provisional)

Criterio de la SPEC 34: «no se pide» (demanda/CMP/política) vs. «se pide y no
llena» vs. «no se ve». Las dimensiones de evento y la lectura de AdSense por
unidad ya están disponibles (2026-12-28), pero la ventana de la auditoría es
anterior y la clasificación por bloque es **provisional**; se marca qué falta
para cerrarla:

| Familia | Clasificación provisional | Evidencia | Qué falta para cerrar |
| --- | --- | --- | --- |
| Home `/` | Se pide y llena parcialmente; 49 vistas → 23 impresiones; hay 26 vistas sin impresión que pueden ser demanda, consentimiento o bloqueo | 3 bloques; 46,9 % de fill; 0,72 vistas/PV | `requests`/`matched` por bloque y dimensiones `ad_slot`/`ad_format`/`ad_layout` |
| `/read/*` | Igual que home, con fill menor (30,6 %); 24 de 34 páginas visibles sin impresión son casi todas muestras de 1 vista; destacan `polly` 0/9 y `yesterday` 0/7 | 39 páginas; 134 vistas / 41 imp; 1,58 vistas/PV | UI por URL/unidad en ventana completa (no tocar hasta 7 ene/13 ene) |
| `/albums/*` | Mixto: 7 vistas / 3 impresiones; 6 páginas con PV y 0 vista = **no se ve** (bloque in-content no alcanzado o página corta); 3 visibles sin impresión | 12 páginas, 19 PV; ventana mixta tras reubicación 16 dic | Lectura 14/28 días desde 16 dic; UI por unidad |
| `/bands/*` | Mixto: 8 vistas / 2 impresiones; `/bands/led-zeppelin/` con PV y 0 vista = **no se ve**; 5 páginas visibles sin impresión | 8 páginas, 26 PV; bloque reubicado el 16 dic | Igual que álbumes; además `/bands/nirvana/` tiene override SPEC 30 |
| `/tags/*`, `/videos/*` | **No se ve** en las páginas con 1–3 PV (bloque al cierre); muestra insuficiente | 2 vistas / 0 impresiones en tags; 0 vistas en vídeos limpios | Lectura mayor; no accionable con esta muestra |
| `/top-the-beatles-songs/` | No interpretable: sus 6 `ad_slot_view` fueron de `localhost` el 14 dic; 0 PV reales en la ventana | Todo el evento es de desarrollo | Lectura real tras el despliegue de SPEC 32 |
| `/about/`, `/search/`, `/favorites/`, `/admin/*` | **No aplica**: sin anuncio por diseño | 0 bloques en HTML | Ninguno |

- **No hay evidencia de «no se pide» a nivel cuenta:** la cuenta está Ready,
  Policy center sin problemas y CMP publicada (última verificación 2026-12-15);
  el sitio ya genera 69 impresiones en la ventana. Que una página concreta no
  imprima sí puede ser consentimiento, bloqueador, demanda o formato: se separa
  con `requests`/`matched` por unidad (ya disponibles vía `sbs-adsense` desde el
  2026-12-28, fuera de esta ventana).
- **No se afirma zero-click ni AI Overviews** para explicar el CTR; sigue siendo
  hipótesis hasta la verificación SERP (ver
  [`../estrategia/08-triage-consultas-ctr-2026-12-18.md`](../estrategia/08-triage-consultas-ctr-2026-12-18.md)).

## Plan de cambios propuestos (sin aplicar)

Ninguna unidad ni página se toca el 2026-12-18. Los cambios de anuncios esperan
a cerrar las ventanas activas (lectura 28 días de SPEC 33 y Fase 2:
**2027-01-13**; o dispensa explícita con ventana propia), uno por ventana, con
causa escrita y lectura 14/28 días.

| # | Cambio propuesto | Causa / dato que lo justifica | Ventana / requisito | Estado |
| ---: | --- | --- | --- | --- |
| 1 | Registrar en GA4 las dimensiones personalizadas de evento `ad_slot`, `ad_format` y `ad_layout` | `AdSlot` ya las envía; sin ellas no hay desglose por unidad/formato | Manual en GA4; no toca anuncios ni páginas | **Hecho (2026-12-28):** registradas y validadas vía Data API; valores desde el 2026-12-23; 211/211 `ad_slot_view` en 23–28 dic |
| 2 | Leer en AdSense, fila `storiesbehindsongs.com`, `requests`/`matched`/impresiones/clics/ingreso/visibles de 7 días, y por unidad si la vista lo permite | Única fuente para separar «no se pide» de «se pide y no llena»; última lectura 16 dic | Vía `sbs-adsense.run_report`; documentar en `04-adsense-ga4-y-trafico-interno.md` | **Hecho (2026-12-28, MCP):** 21–27 dic 267 solicitudes / 72 coincidentes / 68 impresiones / MXN 0,74 / 74,63 % visibilidad; por `AD_UNIT_NAME` (4 unidades con filas) |
| 3 | Revisar por bloque el sidebar de escritorio (hoy `auto`, 250 px, `md+`) y su demanda | `SLOT_SIDEBAR` existe en producción; sin desglose por bloque no se sabe si se ve, se pide o llena. Un tamaño fijo exige extender `AdSlot` (hoy solo `auto\|fluid\|autorelaxed`) con pruebas | Auditoría con UI/dimensiones (ya disponibles desde 2026-12-23); cambio desde 14 ene, un cambio por ventana | **Capacidad de tamaño fijo lista en `AdSlot` (2026-12-21, con tests); experimento pendiente de gate 13 ene** |
| 4 | Confirmar en AdSense que el `layoutKey` in-feed configurado en producción es válido para el bloque y revisar su fill | El código y la variable existen, pero el layout no se mide por evento; un `layoutKey` inválido o sin demanda solo se ve en UI | Manual; cambio solo con causa y tras 13 ene | Propuesto |
| 5 | Separar la unidad display `SLOT_HOME` reutilizada en home, álbumes, bandas, tags, vídeos, TOP 20 y TOP Beatles, o asumir que se lee por `page_path` + dimensión de bloque | El mismo `data-ad-slot` aparece en 6 familias; el informe por unidad de AdSense las agrega y el evento no lleva `layoutKey` | Evaluar con #1/#2; si se cambia, una unidad por ventana desde 14 ene | Propuesto |
| 6 | Colapsar huecos `unfilled` tras pintar | Hipótesis de que el hueco vacío perjudica el scroll; un colapso puede desplazar contenido y provocar CLS; `minHeight` reservada es el guardarraíl actual | Solo si los datos de engagement lo justifican, con predicado testeado en `AdSlot`, sin tocar el `push` diferido y con `perf:audit` previo | **Descartado por ahora** |
| 7 | Cambiar formato/tamaño del in-article, multiplex o in-feed de home/`/read/*` | No hay causa documentada por bloque todavía; las ventanas SPEC 30/33 están abiertas | Después de 2027-01-13 o dispensa explícita | **No se toca** |
| 8 | Revisar páginas con 0 impresiones y más de una vista (`polly` 0/9, `yesterday` 0/7, `dont-stop-me-now` 0/4) | Son las únicas con muestra mínima; `polly` está en SPEC 30 (hasta 7 ene) y las demás comparten ventana de fill de SPEC 33 | Leer UI/downloads por URL en cada ventana; no cambiar unidad antes | **En espera de ventana** |

Reglas de aceptación para cualquier cambio futuro: `npm run perf:audit` antes y
después (mediana de 3), CLS ≤ 0,05 absoluto y, para los experimentos de unidad
desde el **2027-01-14**, LCP **relativo al mismo entorno** contra una línea base
local de la misma plantilla con tolerancia máxima del mayor entre **+10 % o
+100 ms** (SPEC 35; el umbral absoluto de LCP ≤ 2,5 s se evalúa con campo/CrUX
cuando exista y se incorpora la decisión de SPEC 33 cuando se cierre). Sin tres
días seguidos con `ad_slot_view > 0` y `ad_impression = 0`, engagement sin
centro de datos ≥ 20 % y reversión inmediata si empeora. La medición de retorno
se hace a 14 y 28 días.
