# Objetivos y KPIs

> **Estado:** Vigente
> **Última actualización:** 2026-12-29
> **Responsable:** producto / SEO

## Contexto

El sitio monetiza con AdSense sobre contenido editorial (historias detrás de
canciones). El ingreso es una función directa del tráfico orgánico y de la
calidad de las sesiones, no de campañas pagadas. Por eso SEO y monetización se
gestionan como un solo sistema: cada página nueva debe poder atraer una búsqueda
real y sostener al menos un bloque de anuncio sin romper la lectura.

El sitio legacy ya generaba ingreso y tráfico. La migración a Next.js conserva
75 historias, 8 bandas y 51 tags; la base de medición del sitio nuevo empieza
desde cero con la SPEC 09.

## Objetivos

### 1. Crecer tráfico orgánico cualificado

Personas que buscan el significado, el origen o la letra de una canción concreta.
No buscamos tráfico de curiosidad general ni de noticias.

### 2. Aumentar el ingreso por sesión sin sacrificar experiencia

La métrica que manda no es el ingreso absoluto (sube solo con el tráfico) sino
**RPM de página** y **ingreso por 1.000 sesiones orgánicas**.

### 3. Convertir el contenido existente en un activo mantenible

Cada historia debe tener metadatos, enlazado interno, schema y una fecha de
actualización real. Actualizar una historia con demanda y mala posición vale más
que publicar una nueva sin demanda.

## KPIs

### Adquisición (Google Search Console)

| KPI | Definición | Fuente | Cadencia |
| --- | --- | --- | --- |
| Clics orgánicos | Clics totales de búsqueda web | GSC | Semanal |
| Impresiones | Impresiones totales de búsqueda web | GSC | Semanal |
| CTR | Clics / impresiones | GSC | Semanal |
| Posición media | Posición media ponderada | GSC | Semanal |
| Páginas con impresiones | URLs con ≥1 impresión | GSC | Mensual |
| Consultas en top 3 | Consultas con posición ≤3 | GSC | Mensual |

### Comportamiento (GA4)

| KPI | Definición | Fuente | Cadencia |
| --- | --- | --- | --- |
| Sesiones orgánicas | Sesiones con `session_default_channel_group = Organic Search` | GA4 | Semanal |
| Sesiones con interacción | `engaged_sessions` | GA4 | Semanal |
| Tasa de interacción | `engagement_rate` | GA4 | Semanal |
| Páginas por sesión | `screen_page_views / sessions` | GA4 | Mensual |
| Profundidad de scroll en artículo | % de sesiones que llegan al 75 % | GA4 (evento) | Mensual |
| Clics al canal de YouTube | `youtube_banner_click` | GA4 | Mensual |

### YouTube (dos canales)

| KPI | Definición | Fuente | Cadencia |
| --- | --- | --- | --- |
| Vistas por canal | `views` de cada canal | YouTube Analytics | Semanal |
| Minutos vistos | `estimatedMinutesWatched` | YouTube Analytics | Semanal |
| Duración media por vista | `averageViewDuration` | YouTube Analytics | Semanal |
| Suscriptores netos | `subscribersGained - subscribersLost` | YouTube Analytics | Mensual |
| Sesiones del sitio desde YouTube | sesiones con `sessionSource = youtube.com` y `utm_campaign` | GA4 | Semanal |
| Sesiones por 1.000 vistas | sesiones atribuidas / vistas × 1.000 | GA4 + YouTube | Mensual |

Línea base 2026-11-09 → 2026-12-06: `stories` 29.917 vistas / 11.247 minutos /
40 s; `what-a-show` 33.952 vistas / 53.250 minutos / 187 s. Ampliada el
2026-12-08 con la ventana de 90 días (2026-09-08 → 12-07): 133.986 y 108.294
vistas, y **11 sesiones** desde `youtube.com/referral` en 90 días (0,01 % de las
vistas de formato largo). Sigue sin atribución por canal porque no hay UTM en
las descripciones; la etiqueta llega con la SPEC 25. Los dos últimos KPI quedan
en “pendiente de UTM”.

### Monetización (AdSense)

| KPI | Definición | Fuente | Cadencia |
| --- | --- | --- | --- |
| RPM de página | Ingresos / páginas vistas × 1.000 | AdSense | Semanal |
| RPM de impresiones | Ingresos / impresiones × 1.000 | AdSense | Semanal |
| Ingreso por 1.000 sesiones orgánicas | Ingresos / sesiones orgánicas × 1.000 | AdSense + GA4 | Mensual |
| Visibilidad de anuncios | % de impresiones visibles | AdSense | Mensual |
| CTR de anuncios | Clics / impresiones | AdSense | Mensual |

### Calidad técnica (Lighthouse / field data)

| KPI | Umbral | Fuente |
| --- | --- | --- |
| LCP (móvil, p75) | ≤ 2,5 s | CrUX / Search Console |
| CLS (móvil, p75) | ≤ 0,1 | CrUX / Search Console |
| INP (móvil, p75) | ≤ 200 ms | CrUX / Search Console |
| Performance móvil en ficha | ≥ 75 | Lighthouse (`npm run perf:audit`) |
| TBT móvil en ficha | ≤ 300 ms | Lighthouse (`npm run perf:audit`) |
| Peso/peticiones de ficha | ≤ 1,2 MB / ≤ 45 | Lighthouse (`npm run perf:audit`) |
| SEO Lighthouse | 100 | Lighthouse local |
| Accesibilidad Lighthouse | 100 | Lighthouse local |

El presupuesto completo (ficha y home) vive en la SPEC 22 y lo verifica
`npm run perf:audit` con mediana de 3 corridas. Si CrUX no tiene datos para el
origen, se reporta «sin datos» y se usa laboratorio + GA4; no se inventa un p75.

## Línea base y metas

La línea base se toma con **28 días completos** de datos del sitio nuevo. Hasta
que exista, las metas son provisionales y se marcan como hipótesis.

| Horizonte | Meta | Estado |
| --- | --- | --- |
| 28 días | Línea base documentada de GSC, GA4 y AdSense | Lectura operativa al 2026-12-18 (GSC hasta 16 dic; GA4/AdSense hasta 17 dic); línea base histórica en `medicion/04`; cierre formal de 28 días post-DNS el 2027-01-04 |
| 90 días (revisada 2026-12-18) | **CTR de páginas no-home ≥ 0,80–1,00 % y ~600–800 clics GSC/mes** (meta intermedia a 60 días: CTR ≥ 0,50 %, ~430–460 clics/mes) | Vigente; run-rate 7–16 dic: 95 clics en 10 días (~285/mes, ~204 no-home) y CTR no-home 0,287 % |
| 90 días | RPM de página ≥ línea base (sin caída); fill visible ≥ 45–50 % si la auditoría encuentra causa accionable | Vigente; con <1.000 impresiones/mes el ingreso se reporta como observación (SPEC 34) |
| 180 días | 150 historias publicadas o actualizadas | Hipótesis |
| 180 días | Top 10 en ≥ 30 consultas objetivo | Hipótesis |

El objetivo anterior de «+25 % clics a 90 días» se sustituyó el 2026-12-08: se
fijó antes de tener línea base y con 25 clics de referencia. La meta del
2026-12-08 de **≥55 clics/mes y CTR no-home ≥1,5 %** queda también superada por
el salto del 6 de diciembre: el run-rate ya es de ~285 clics/mes y el problema
real es el CTR no-home (0,287 %). La revisión y las metas vigentes están en la
SPEC 34 (`specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md`); el
plan de adquisición se mantiene en
[`07-adquisicion-youtube-y-search.md`](07-adquisicion-youtube-y-search.md).
La preparación del 2026-12-18 (auditoría de fill y triage de consultas) está en
[`../medicion/06-auditoria-fill-unidad-2026-12-18.md`](../medicion/06-auditoria-fill-unidad-2026-12-18.md)
y
[`08-triage-consultas-ctr-2026-12-18.md`](08-triage-consultas-ctr-2026-12-18.md).

**Regla de decisión:** ningún cambio de monetización se evalúa solo por ingreso.
Si sube el RPM pero cae la tasa de interacción o empeora CLS/LCP, se revierte.

### Lecturas registradas

| Fuente | Ventana | Dato |
| --- | --- | --- |
| Search Console (provisional) | 2026-11-01 → 2026-12-01 | 22 clics, 1.708 impresiones, CTR 1,29 %, posición media ≈ 20,2 |
| GA4 (provisional) | 28 días al 2026-12-02 | 439 sesiones, 428 usuarios, 465 páginas vistas |
| **Search Console (dominio nuevo)** | **2026-11-09 → 2026-12-06** | **25 clics, 1.749 impresiones, CTR 1,43 %, posición media ≈ 18** |
| **GA4 (dominio nuevo)** | **2026-11-09 → 2026-12-06** | **448 `session_start`, 412 primeras visitas, 663 páginas vistas. 388 directas y 36 orgánicas; 26 desde `localhost`/`127.0.0.1`, 195 de Singapur y 42 de China (patrón de crawler)** |
| **AdSense vía GA4** | **2026-12-02 → 2026-12-06** | **23 impresiones, 0 clics, MXN 0,410949** |
| **Search Console (run-rate post-salto)** | **2026-12-07 → 2026-12-16** | **95 clics, 24.079 impresiones, CTR 0,39 %, posición media ≈ 8,9; no-home 68 / 23.676 = 0,287 %; home 27 / 403 = 6,70 %** |
| **GA4 (sin centro de datos)** | **2026-12-07 → 2026-12-17** | **232 sesiones, 458 páginas vistas, 148 con interacción (63,8 %), 113 impresiones AdSense y MXN 1,3997. Organic Search: 106 sesiones / 222 PV / MXN 1,378 (EE. UU. orgánico = 76 % del ingreso). 28 días (20 nov–17 dic): 404 sesiones / 832 PV / 229 con interacción (56,7 %)** |
| **AdSense vía GA4** | **2026-12-07 → 2026-12-17** | **115 impresiones, 0 clics, MXN 1,4077 bruto (1,3997 limpio); eCPM MXN 12,24; RPM/PV bruto MXN 2,55; fill 32,7 % (69/211, 12–17 dic)** |
| **AdSense vía GA4 (28 días)** | **2026-11-20 → 2026-12-17** | **138 impresiones, 0 clics, MXN 1,8186; run-rate ≈ MXN 3,8–3,9/mes** |
| **GA4/AdSense (SPEC 35)** | **2026-12-14 → 2026-12-20** | **78 impresiones, 0 clics, MXN 0,6908, eCPM MXN 8,86, fill limpio 39,2 % (78/199); fin de semana 19–20: 19 impresiones, MXN 0,06735, fill 50,0 % (19/38); 28 días 23 nov–20 dic: 169 impresiones, MXN 2,0305 (ventana nueva, no sobrescribe la base de SPEC 34)** |
| **GSC (SPEC 35)** | **2026-12-14 → 2026-12-19** | **41 clics, 9.336 impresiones, posición ponderada 9,64; frente a 7–13: 68 clics / 17.834 impresiones / 8,86. Caída de impresiones/día −39 % y deterioro de posición el 18–19; triage sin causa técnica ni de metadatos demostrada, sin reversión (ver `medicion/07`)** |
| **GSC (lectura semanal)** | **2026-12-21 → 2026-12-26 (6 días)** | **29 clics, 5.212 impresiones, CTR 0,556 %, posición 13,09; impresiones/día 868,7 (−40,2 % vs 14–20, −65,9 % vs 7–13). La caída no se detiene; 9/9 URLs inspeccionadas indexadas/canónicas; matriz página × consulta y decisión en `medicion/09`** |
| **GSC (lote metadatos 14 dic, 4 fichas)** | **2026-12-15 → 2026-12-27 (13/14 días)** | **4 clics, 1.051 impresiones, CTR 0,38 %, posición 8,7. Baseline 28 d 0/910/0,00 %/8,1; previo 14 d 2/1.249/0,16 %/7,8. Sitio −29 % imp/día vs previo; lote −9 %. Sin reversiones; mantener y no ampliar hasta lectura a 28 días (~2027-01-13). Detalle en `estrategia/04` y `estrategia/01`** |
| **GA4 limpio (lote metadatos 14 dic)** | **2026-12-15 → 2026-12-28** | **16 sesiones, 10 con interacción (62,5 %), 16 PV; baseline 28 d 16/3 (18,8 %)/16. Muestra mínima; solo apoyo descriptivo** |

**Enfoque vigente desde 2026-12-21 (SPEC 35 — mixto C):** carril inmediato de
triage GSC y cierre de medición; carril principal de tráfico cualificado y
distribución (continuar Fase 2 de CTR de SPEC 34 y piloto UTM de SPEC 25);
carril de unidades desde 2027-01-14 (un cambio por ventana, tras la lectura del
13 ene); cadencia semanal documentada en
[`../medicion/04-adsense-ga4-y-trafico-interno.md`](../medicion/04-adsense-ga4-y-trafico-interno.md).
Se mantienen las metas de CTR de SPEC 34 y el ingreso como observación. Para
experimentos de unidad desde el 2027-01-14 el guardarraíl de LCP es relativo
local (+10 % o +100 ms, el mayor, contra línea base del mismo entorno) con CLS
≤0,05 absoluto; el umbral absoluto LCP ≤2,5 s se evalúa con campo/CrUX cuando
exista. Para la Fase 2 de SPEC 33 se registró el 2026-12-28 la decisión de
**mantener con waiver** del umbral absoluto (sin datos de campo; el control no
tocado también incumple en producción). SPEC 33 y SPEC 34 siguen abiertas con
sus propias fechas.

Desglose de adquisición del 2026-12-07:

- Home: 20 clics, 289 impresiones, CTR 6,9 %, posición 7,1 (búsqueda de marca).
- Fichas con más impresiones y casi sin clics: `patience` 501/1 (posición 16,1),
  `we-are-the-world` 314/1 (17,8), `estranged` 101/0 (35,3), `better-man` 78/0
  (20,5), `smooth-criminal` 68/0 (26,1).
- Móvil: 564 impresiones, CTR 2,66 %, posición 12,8. Escritorio: 1.175
  impresiones, CTR 0,85 %, posición 20,7. En orgánico de GA4 son del orden de 20
  sesiones móvil y 24 escritorio (los cortes no suman exacto): el móvil no está
  infrarrepresentado. El “~8 % móvil”
  del total es un artefacto de 388 sesiones directas, 26 de `localhost` y 237 de
  Singapur/China; hay que filtrar tráfico interno y de centro de datos antes de
  leer dispositivos. GA4 sirve para eventos, no para sesiones.
- Calidad técnica (Lighthouse 12 móvil, 2026-12-07, una corrida): ficha
  `patience` Performance 26, LCP 14,2 s, TBT 2.700 ms; home Performance 69,
  LCP 2,6 s. La SPEC 22 ya aplicó la fachada de YouTube, el `push` diferido de
  anuncios y la portada optimizada; la mediana de 3 corridas se toma con
  `npm run perf:audit` después del despliegue.

**Advertencia:** la ventana de GSC y la de GA4 no son comparables entre sí y la
lectura del 2026-12-02 incluye tráfico del sitio legacy. A partir del
2026-12-07 el dominio ya sirve el sitio Next; la línea base definitiva se toma
con 28 días completos después de ese cambio y sirve para la SPEC 22, no para
atribuir el rediseño. Antes de leer dispositivos hay que activar el filtro de
tráfico interno (`localhost`/`127.0.0.1`). AdSense se lee desde el vínculo con
GA4 (`publisherAdImpressions`, `publisherAdClicks`, `totalAdRevenue`) desde el
2026-12-02; el volumen todavía no permite un umbral de RPM.

## Anti-objetivos

- Comprar tráfico para inflar impresiones de AdSense.
- Meter anuncios en páginas sin contenido sustantivo (búsqueda, 404, legales).
- Publicar historias generadas en serie sin revisión editorial.
- Cambiar títulos para CTR aunque el contenido no responda a la consulta.

## Siguientes pasos

1. Completar los IDs de GA4, AdSense y bloques de anuncio.
2. Otorgar acceso a Search Console y GA4 a las cuentas de servicio del proyecto.
3. Fijar la fecha de corte de la línea base (primer lunes con 28 días completos).
4. Revisar esta tabla cada mes y sustituir las hipótesis por metas con evidencia.
