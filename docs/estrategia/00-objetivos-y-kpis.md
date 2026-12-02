# Objetivos y KPIs

> **Estado:** Vigente
> **Última actualización:** 2026-12-02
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
| SEO Lighthouse | 100 | Lighthouse local |
| Accesibilidad Lighthouse | 100 | Lighthouse local |

## Línea base y metas

La línea base se toma con **28 días completos** de datos del sitio nuevo. Hasta
que exista, las metas son provisionales y se marcan como hipótesis.

| Horizonte | Meta | Estado |
| --- | --- | --- |
| 28 días | Línea base documentada de GSC, GA4 y AdSense | Parcial: primera lectura registrada; faltan 28 días del sitio nuevo |
| 90 días | +25 % clics orgánicos vs. línea base | Hipótesis |
| 90 días | RPM de página ≥ línea base (sin caída) | Hipótesis |
| 180 días | 150 historias publicadas o actualizadas | Hipótesis |
| 180 días | Top 10 en ≥ 30 consultas objetivo | Hipótesis |

**Regla de decisión:** ningún cambio de monetización se evalúa solo por ingreso.
Si sube el RPM pero cae la tasa de interacción o empeora CLS/LCP, se revierte.

### Primera lectura (provisional, 2026-12-02)

| Fuente | Ventana | Dato |
| --- | --- | --- |
| Search Console | 2026-11-01 → 2026-12-01 (PT) | 22 clics, 1.708 impresiones, CTR 1,29 %, posición media ≈ 20,2 |
| GA4 | últimos 28 días al 2026-12-02 | 439 sesiones, 428 usuarios, 465 páginas vistas |
| AdSense | — | Pendiente: la API no está conectada; revisar en la interfaz |
| Railway | 2026-12-02 | Servicio `next-storiesbehindsongs-web` online |

**Advertencia:** estos datos provienen de la propiedad y del dominio actuales
(sitio legacy y despliegue previo). El código nuevo aún no está desplegado con
la etiqueta de GA4. La lectura sirve para fijar el punto de partida, no para
atribuir mejoras al rediseño. Las ventanas de GSC (30 días) y GA4 (28 días) no
son comparables entre sí.

La línea base definitiva se toma con 28 días completos **después** de desplegar
la medición nueva.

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
