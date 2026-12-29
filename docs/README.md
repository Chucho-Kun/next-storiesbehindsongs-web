# Fuente de la verdad — Stories Behind Songs

Este directorio es el punto único de consulta para las decisiones de producto,
SEO, medición y monetización de **storiesbehindsongs.com**. Si un documento, una
spec o el código se contradicen, manda este directorio; si aquí no hay nada
escrito, la spec de implementación es la referencia; el código nunca es la
fuente de una decisión de negocio.

## Para qué existe

- Orientar cada cambio del sitio hacia dos resultados medibles: **más tráfico
  orgánico cualificado** y **más ingreso por AdSense sin degradar la experiencia**.
- Evitar que las estrategias vivan en conversaciones sueltas. Toda hipótesis,
  decisión y resultado se documenta aquí.
- Dar a los agentes y a las personas el mismo contexto antes de tocar código.

## Cómo se organiza

| Carpeta | Qué contiene | Cuándo se actualiza |
| --- | --- | --- |
| `estrategia/` | Objetivos, KPIs, SEO, monetización, roadmap. | Al cerrar un ciclo de medición o cambiar una prioridad. |
| `medicion/` | Inventario de datos, taxonomía de eventos, MCPs y credenciales. | Al añadir una fuente de datos o un evento. |
| `operacion/` | Runbooks: activar medición, publicar, verificar, revertir. | Cuando cambia un procedimiento. |

Las **specs de implementación** siguen viviendo en `specs/` (flujo `/spec`).
Al cerrarse se archivan en `specs/implementados/`; las descartadas, en
`specs/invalidados/`; las que aún no se empiezan, en `specs/pendientes/`.
Este directorio no las reemplaza: las specs dicen *cómo* se construyó algo;
aquí se decide *qué* se construye y *por qué*, y se registra *qué pasó*.

## Reglas de precedencia

1. `docs/` (este directorio): decisiones de negocio, estrategia y definiciones.
2. `specs/`: alcance y criterios de aceptación de una implementación concreta.
3. `CLAUDE.md` y comentarios del código: contexto operativo para agentes.
4. Código: evidencia de lo que está desplegado, no una decisión.

Si una spec contradice `docs/`, se actualiza la spec o se cambia `docs/` de forma
explícita. Nunca se resuelve en silencio dentro del código.

## Cómo agregar un documento

- Un tema por archivo. Nombre en kebab-case y prefijo numérico dentro de su
  carpeta (`03-nuevo-tema.md`).
- Encabezado mínimo:

  ```md
  # Título

  > **Estado:** Borrador | Vigente | Reemplazado por `archivo.md`
  > **Última actualización:** YYYY-MM-DD
  > **Responsable:** nombre o rol

  ## Contexto
  ## Decisión / estrategia
  ## Evidencia
  ## Siguientes pasos
  ```

- Toda afirmación numérica lleva fuente y fecha (`GSC`, `GA4`, `AdSense`,
  consulta a la base). Sin fuente, se marca como **hipótesis**.
- Al reemplazar un documento, no se borra: se marca `Reemplazado por` y se deja
  el enlace. El historial es parte de la fuente de la verdad.
- Los secretos no entran aquí. Solo nombres de variables y rutas; los valores
  viven en `.env` local, Railway o `~/.config/gcloud/`.

## Estado actual del proyecto (2026-12-07)

- **Contenido:** 75 historias, 8 bandas, 51 tags y 32 álbumes en PostgreSQL
  (Railway). Los **32 tienen portada WebP local y 0 placeholders**: 24 se
  mejoraron desde miniaturas de YouTube a 1000×1000 con
  [operacion/03-portadas-album.md](operacion/03-portadas-album.md), 4 se
  rellenaron y 4 se conservaron en 1000/1200. La pasada se ejecutó el
  2026-12-03 (32/32 verificado en Postgres el 2026-12-04) y la SPEC 19 quedó
  archivada en
  [`specs/implementados/19-portadas-album-automaticas.md`](../specs/implementados/19-portadas-album-automaticas.md).
- **Stack:** Next.js 16 (App Router, SSG para historias y bandas), Tailwind 4,
  Drizzle ORM.
- **Despliegue:** proyecto `stories-behind-songs` en Railway, servicio
  `next-storiesbehindsongs-web`.
- **SEO técnico:** canonicals, Open Graph, JSON-LD (`WebSite`, `Organization`,
  `Person`, `BlogPosting`, `FAQPage`, `BreadcrumbList`, `MusicGroup`,
  `MusicAlbum`, `MusicRecording` cuando hay `fact_sheet`), `sitemap.xml`,
  `robots.txt` y `ads.txt` ya existen. `/search/` es `noindex`; las páginas
  `/albums/{banda}/{album}/` son indexables y entran al sitemap.
- **Índices y enlazado:** `/bands/` y `/videos/` con `CollectionPage` +
  `ItemList`, enlaces desde footer y «Bands More Popular», migas en bandas, tags
  principales por banda y bloque **More stories from {band}** en cada ficha.
- **Shorts por canción (2026-12-08):** `/videoclip/{banda}/{canción}/` abre una
  *watch page* con `VideoObject` propio para las **8 canciones de Michael
  Jackson** que tienen short curado del canal inglés. Las canciones sin short
  siguen con `308` a `/videos/...`; las URLs de short entran en `/sitemap.xml`
  y se enlazan desde el vídeo largo y la ficha. Inventario manual en
  `content/shorts/en.json` y seed con `npm run shorts:seed`. Procedimiento en
  [operacion/08-shorts-por-cancion.md](operacion/08-shorts-por-cancion.md).
- **Agentes de IA:** `/llms.txt` (8 bandas, 32 álbumes, 75 historias; con
  alcance y última actualización calculada de la base desde la SPEC 27),
  `/feed.xml` (30 historias, solo extracto), `robots.txt` con recuperación
  permitida (`Perplexity-User`, `DuckAssistBot`, `meta-webindexer` y
  `meta-externalfetcher` desde el 2026-12-08) y entrenamiento bloqueado, y
  evento `ai_referral` sin cookies. Los pasos de consola (control de IA de GSC,
  informe de IA, dimensiones de GA4, Bing y auditoría de 20 prompts) están en
  [operacion/11-visibilidad-asistentes-ia.md](operacion/11-visibilidad-asistentes-ia.md).
- **Contenido editorial:** pipeline `content/seo/` con backup, hash y `--apply`.
  El lote 1 de la SPEC 18 está aplicado en 5 fichas (Patience, Estranged,
  Don't Cry, We Are the World y Better Man) con `fact_sheet`, Quick facts y
  enlaces contextuales. Las 53 restantes conservan su texto heredado. El
  procedimiento y el estado por lote viven en
  [operacion/04-contenido-editorial-lotes.md](operacion/04-contenido-editorial-lotes.md).
- **Álbumes y fuentes:** `albums.sources` editable en el admin con validación
  `https` y aviso de contexto/fuentes; las páginas muestran **Stories from this
  album** (30/32) o el fallback a la banda. Los 32 álbumes tienen contexto
  (≥ 150 palabras) desde el 2026-12-04 y al menos una entrada de **Wikipedia en
  español** en `albums.sources`; la SPEC 18 acepta esa fuente terciaria como
  mínimo. La ficha con las 64 entradas primaria/secundaria sigue en
  [operacion/06-fuentes-albumes.md](operacion/06-fuentes-albumes.md) como
  mejora opcional.
- **Idioma:** el sitio se mantiene solo en inglés y `/es/` responde 301 a `/`,
  sin `hreflang`. La decisión, la evidencia y el umbral para reabrirla están en
  [estrategia/03-idioma-espanol.md](estrategia/03-idioma-espanol.md).
- **Autoría:** `/author/jesus-peralta/` con bio, avatar de iniciales, `Person` +
  `ProfilePage` y `sameAs` vacío hasta tener perfiles personales reales (los 9
  perfiles del footer viven en `Organization.sameAs`); firma **By Jesus Peralta**
  en cada ficha. Sin foto ni credenciales por decisión de la SPEC 17.
- **Páginas y portadas de álbum:** ISR de 60 s en
  `/albums/{banda}/{album}/`, portadas servidas desde
  `/media/albums/{id}/cover/?v=…` y formulario administrativo
  `noindex, nofollow` en `/admin/albums/` con Basic Auth. Ver
  [operacion/02-formulario-albumes.md](operacion/02-formulario-albumes.md).
  Las portadas se rellenaron o mejoraron automáticamente desde Deezer con
  `npm run covers:fetch` (sin credenciales); el procedimiento, los modos,
  el backup/restore y los overrides están en
  [operacion/03-portadas-album.md](operacion/03-portadas-album.md). Hoy
  `--replace-below=640` ya no selecciona ninguna fila; para auditar una
  re-descarga se usa `--force --dry-run`.
- **Medición:** GA4, GTM opcional y AdSense se cargan solo si sus variables de
  entorno están definidas. La instrumentación se estrenó con la SPEC 09.
- **PWA:** manifest en `/manifest.webmanifest`, iconos en `/icons/`, service worker
  en `/serwist/sw.js`, página `/offline/` y banner de conexión. Cachea solo
  páginas visitadas y RSC; nunca AdSense, GA4, GTM, CMP, Translate, YouTube,
  `/api/`, `/admin/` ni `/search/`. Procedimiento en
  [operacion/07-pwa.md](operacion/07-pwa.md).
- **Notificaciones push (2026-12-08, SPEC 26):** Web Push estándar con VAPID y
  `web-push@4.0.0`. Alta en el footer (**Get alerts**), en la campana flotante y
  en una tarjeta descartable después de cada historia; el permiso solo se pide
  tras un clic.
  El envío es **manual** desde `npm run push:send`: dry-run por defecto,
  previsualización, confirmación humana y `--send` con `PUSH_SEND_ENABLED=true`.
  Destinos limitados al sitio y YouTube, UTM automático, historial en
  `push_notifications` y limpieza de endpoints muertos (`404`/`410`). iOS queda
  implementado pero **sin verificar** por falta de dispositivo. Procedimiento en
  [operacion/10-notificaciones-push.md](operacion/10-notificaciones-push.md).
- **Acciones flotantes (2026-12-09, SPEC 28):** una sola columna en la esquina
  inferior derecha, de arriba hacia abajo favoritos → idioma → campana → volver
  arriba. La campana instala la PWA mientras no esté instalada y, cuando ya lo
  está, abre **Get alerts** o **Alerts on · Turn off**. Ver
  [operacion/07-pwa.md](operacion/07-pwa.md).
- **Monetización:** cinco bloques manuales montados (display e in-feed/multiplex
  en home, in-article y sidebar en ficha, display en bandas y álbumes) con
  `push` diferido por `IntersectionObserver` y altura reservada; el cargador y
  el CMP no cambian. El in-article vive dentro del cuerpo (tras el 2.º párrafo
  y, con ≥ 9 párrafos, tras el 6.º) y el sidebar va tras la 2.ª tarjeta de
  «Most Popular Stories» solo en `md+`. Auto Ads y anclas se desactivaron el
  2026-12-07; queda esperar la propagación y verificar que `/about/` deja de
  pedir anuncio. El vínculo AdSense–GA4 está activo desde el 2026-12-02: la
  semana 2026-12-02 → 2026-12-08 suma 39 impresiones, 0 clics y MXN 0,70, con
  **0,08 impresiones por página vista** (39 sobre 485 vistas de esa misma
  semana). El KPI de la SPEC 29 es cobertura por ficha, no ingreso; la lectura
  a 14 y 28 días queda pendiente. Detalle en
  [medicion/04-adsense-ga4-y-trafico-interno.md](medicion/04-adsense-ga4-y-trafico-interno.md)
  y [`specs/29-ingresos-adsense.md`](../specs/29-ingresos-adsense.md).
  La política de privacidad está en `/notice-of-privacy/` y los videos usan
  `youtube-nocookie.com`.
- **CTR y TOP 20 (SPEC 30):** la ventana 7–9 de diciembre sumó 3.776
  impresiones y 15 clics (CTR 0,40 %) en GSC; el problema es el clic, no la
  visibilidad. Se congelan un sprint de 5 fichas con metadatos + **Quick
  answer** (`smooth-criminal`, `polly`, `we-are-the-world`, `patience`,
  `killer-queen`), un control de 7 fichas y un único **TOP 20 de Nirvana** en
  `/bands/nirvana/top-20/` (20 entradas, 17 con ficha, `ItemList` +
  `BreadcrumbList`, un display tras la 10.ª). Dos overrides de metadata
  (`/bands/nirvana/` y Physical Graffiti) y ninguna playlist nueva. Umbral a 28
  días: ≥ 25 clics continúa, ≥ 100 expande. **Ampliación del 14 dic** (4 fichas
  libres; baseline 910 imp / 0 clics): lectura a 14 días el **2026-12-29**
  (GSC 15–27 dic, 13/14 días por rezago; 28 aún no publicado): 4 clics / 1.051
  impresiones / CTR 0,38 % / posición 8,7; GA4 limpio 16 sesiones / 10 con
  interacción / 16 PV. Sin reversiones; mantener las 4 fichas y no ampliar
  hasta la lectura a 28 días (~2027-01-13). Detalle en
  [estrategia/04-experimentos-contenido.md](estrategia/04-experimentos-contenido.md),
  [estrategia/01-seo.md](estrategia/01-seo.md) y
  [`specs/30-ctr-y-top-20-nirvana.md`](../specs/30-ctr-y-top-20-nirvana.md).
- **Crecimiento orgánico y fill (SPEC 33, 2026-12-16):** GSC 2026-11-17 →
  2026-12-14 deja 100 clics / 21.887 impresiones; el no-home marca **0,30 %**
  (63/21.326) y álbumes/bandas 0,19 %. Se prepara un lote de metadatos en
  `src/lib/seo-batch-overrides.ts` (17 álbumes y 4 bandas con ≥ 100 impresiones)
  más 4 fichas libres en `content/seo/meta/`, con 14 páginas de álbum/banda de
  20–99 impresiones como control; `seo-overrides.ts` de la SPEC 30 no se toca.
  La línea base de fill queda en **31,5 %** (53/168, 2026-12-12 → 15) y la
  reubicación del `AdSlot` de cierre en álbumes/bandas queda condicionada al
  gate de la SPEC 31 (2026-12-18). Aplicado y desplegado el 2026-12-16:
  `meta:apply -- --apply` escribió 4 `update` (backup
  `content/seo/meta/backup/2026-12-16T16-35-03-512Z/meta.json`, manifiesto y
  segunda pasada 13 `noop`); la verificación SERP de EE. UU. quedó pendiente
  por decisión del usuario (limitación documentada; **dispensa explícita
  concedida el 2026-12-29**). GA4 confirma 122
  impresiones, MXN 1,537951 y fill 31,5 % para el sitio; `requests`/`matched`
  no están en la Data API de GA4 y la UI de AdSense mezcla 2 sitios; desde el
  2026-12-28 se leen con `sbs-adsense` (dominio aislado). Filtros GA4 de
  hostname creados el 2026-12-16 (`localhost` en Activo, `127.0.0.1` en
  Pruebas). Gate SPEC 31 leído el 2026-12-16: 417 solicitudes, 98 coincidentes,
  96 impresiones, 0 clics y MXN 0,87 en `storiesbehindsongs.com`; rama B y
  condición cumplida para la Fase 2 (`ad_slot_view` del cierre de
  álbumes/bandas casi nulo: 10/168). Fase 2 desplegada el 2026-12-16 (commit
  `7007983`): `AdSlot` in-content en álbumes/bandas, 1 `<ins>` por página;
  CLS 0,003 pero LCP local > 2,5 s también en la ficha no tocada; PSI móvil sin
  datos de campo y `perf:audit` de producción (2026-12-28) con el control
  `patience` incumpliendo (LCP 5.890 ms, CLS 0,095, TBT 3.575 ms, 59
  peticiones, Performance 46; home sin dato por timeout de DevTools).
  Decisión de LCP (2026-12-28): **mantener la Fase 2 con waiver** del umbral
  absoluto LCP ≤ 2,5 s (guardarraíl relativo local + CLS ≤ 0,05 desde el
  2027-01-14; revisión con CrUX o el 2027-03-18). Pendientes: lecturas a 14/28
  días. Detalle en
  [estrategia/01-seo.md](estrategia/01-seo.md),
  [medicion/04-adsense-ga4-y-trafico-interno.md](medicion/04-adsense-ga4-y-trafico-interno.md)
  y [`specs/33-crecimiento-organico-ctr-fill-medicion.md`](../specs/33-crecimiento-organico-ctr-fill-medicion.md).
- **Rentabilidad AdSense y CTR cualificado (SPEC 34, aprobada tras grilling el
  2026-12-18; Fase 0/1 y preparación de Fase 2 ejecutadas el 2026-12-18):**
  lectura con MCP (GSC hasta 16 dic; GA4/AdSense
  hasta 17 dic): GSC 7–16 dic = 95 clics y 24.079 impresiones (CTR 0,395 %,
  posición 8,96; run-rate ~285 clics/mes); no-home 0,287 % (68/23.676). GA4 sin
  Singapur/China 7–17 dic = 232 sesiones, 458 PV, 148 con interacción (63,8 %);
  Organic Search 106 sesiones / 222 PV / MXN 1,378 (EE. UU. orgánico = 76 % del
  ingreso); 28 días (20 nov–17 dic) = 404 sesiones / 832 PV / 229 con
  interacción (56,7 %). AdSense 7–17 dic = 115 impresiones, 0 clics, MXN 1,408
  bruto (1,400 limpio); eCPM MXN 12,24; RPM/PV bruto MXN 2,55; fill 32,7 %
  (69/211, 12–17 dic); 28 días = 138 impresiones, 0 clics, MXN 1,8186;
  run-rate ~MXN 3,8–3,9/mes. Estrategia en cuatro carriles: cierre de medición,
  auditoría de fill por unidad sin añadir densidad, CTR cualificado por
  intención (preparación 18–30 dic; aplicación por ventanas) y distribución
  (YouTube SPEC 25, push SPEC 26 con ≥3 suscripciones, TOP según gate SPEC 30).
  Metas actualizadas en `estrategia/00` y `estrategia/07`: CTR no-home ≥0,50 %
  a 60 días y ≥0,80–1,00 % a 90 días (~600–800 clics/mes). Implementado el
  2026-12-18 en la rama `spec-34-ingresos-adsense-ctr-cualificado-fill-distribucion`:
  auditoría de fill por página sin tocar anuncios (sitio limpio 12–17 dic:
  **69/200 = 34,5 %**; la línea base congelada 69/211 = 32,7 % incluye 11
  `ad_slot_view` de `localhost` del 14 dic; home 49/23 = 46,9 %, `/read/*`
  134/41 = 30,6 %; 16 páginas generan las 69 impresiones y 34 tienen
  `ad_slot_view` sin impresión; `customEvent:ad_slot` devolvía 400 al
  2026-12-18, pero las dimensiones de evento `ad_slot`/`ad_format`/`ad_layout`
  quedaron registradas y validadas el **2026-12-28**; `requests`/`matched` se
  leyeron el 2026-12-28 con `sbs-adsense`: 21–27 dic, 267 solicitudes / 72
  coincidentes / 68 impresiones / MXN 0,74 / 74,63 % visibilidad). Triage GSC 14 días (3–16 dic:
  2.286 consultas, 11.511 impresiones, 31 clics; 23 con clic): se prioriza
  significado/historia/autoría y se dejan de perseguir ad-libs, letras y
  nombres de álbum sin clic; todas las páginas del top 60 están en ventanas
  activas (29/30 dic, 31 dic, 7 ene, 30 dic/13 ene); el lote del 14 dic ya se
  leyó el 2026-12-29 (sin reversiones, 28 días ~2027-01-13). SERP EE. UU. con
  `gl=us&hl=en` intentado y bloqueado por anti-bot; **dispensa explícita
  concedida por el usuario el 2026-12-29** (la verificación no se presenta como
  hecha; limitación documentada). Sin cambios de código ni de
  anuncios; candidatos de unidades/sidebar/colapso documentados para después
  del 13 ene. Pendientes: lecturas de ventanas. Dimensiones de evento de GA4
  cerradas, `internal_dev_loopback` confirmado **Activo** y `requests`/`matched`
  leídos con `sbs-adsense` el 2026-12-28 (21–27 dic: 267/72/68 imp/MXN 0,74/
  74,63 % visibilidad). Detalle en la
  [auditoría de fill](medicion/06-auditoria-fill-unidad-2026-12-18.md), el
  [triage de consultas](estrategia/08-triage-consultas-ctr-2026-12-18.md) y
  [`specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md`](../specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md).
- **Ingresos AdSense — enfoque mixto (SPEC 35, 2026-12-21):** lectura base con
  GA4/AdSense hasta el 20 dic, GSC hasta el 19 dic y YouTube hasta el 18 dic.
  Semana 14–20: **78 impresiones, 0 clics, MXN 0,6908, eCPM MXN 8,86 y fill
  limpio 39,2 % (78/199)** frente a 34,5 % limpio (12–17 dic) y 32,7 % congelada;
  el fin de semana 19–20 suma 19 impresiones, MXN 0,06735 y fill 50,0 % (19/38).
  El ingreso baja 25,6 % frente a 7–13 (MXN 0,9288) por mezcla geográfica/eCPM:
  Organic Search limpio aporta 63 impresiones y MXN 0,6628 (96 % del ingreso
  semanal). 28 días (23 nov–20 dic): 169 impresiones, MXN 2,0305 (ventana nueva,
  no sobrescribe la base de SPEC 34). **Triage GSC:** la caída del 17–19
  (14–19: 41 clics / 9.336 impresiones / posición 9,64 frente a 7–13: 68 /
  17.834 / 8,86) es amplia por país, dispositivo e intención y se concentra en
  `/read/*`; las 6 URLs inspeccionadas están indexadas con canónica propia y el
  lote de metadatos del 16 dic no explica la caída (lote −26,4 % vs control
  −29,1 %; `/read/*` sin lote −58,8 %). No se revierte ni se tocan páginas en
  ventana activa; se vigila el 20 dic. **Estrategia (enfoque C):** triage y
  cierre de medición ahora; tráfico cualificado/distribución como carril
  principal (CTR de SPEC 34 por ventanas y piloto UTM de SPEC 25); cambios de
  unidades desde 2027-01-14, uno por ventana; cadencia semanal documentada en
  `medicion/04`. `AdSlot` incorpora la capacidad genérica de tamaño fijo
  (`width`/`height`) con tests, sin activar unidades ni bloques nuevos. Guardarraíl
  de LCP desde el 14 ene: relativo local (+10 % o +100 ms, el mayor) + CLS ≤0,05;
  2,5 s absoluto solo con campo/CrUX. Lectura de AdSense vía `sbs-adsense`
  hecha el **2026-12-28** (21–27 dic: 267 solicitudes / 72 coincidentes / 68
  impresiones / 0 clics / MXN 0,74 / 74,63 % visibilidad; dimensiones de evento
  `ad_slot`/`ad_format`/`ad_layout` registradas y validadas el 2026-12-28;
  `internal_dev_loopback` confirmado **Activo** el 2026-12-28). SPEC 33 y
  SPEC 34 siguen abiertas. Detalle en
  [medicion/04](medicion/04-adsense-ga4-y-trafico-interno.md),
  [medicion/06](medicion/06-auditoria-fill-unidad-2026-12-18.md),
  [medicion/07](medicion/07-triage-gsc-2026-12-21.md) y
  [`specs/35-ingresos-adsense-estrategia-enfoque-mixto.md`](../specs/35-ingresos-adsense-estrategia-enfoque-mixto.md).
- **MCPs:** Railway, Search Console, GA4 y YouTube Analytics operativos;
  Google Ads pausado. Se cargan **solo en este proyecto** desde
  `opencode.jsonc` (`sbs-google-analytics`, `sbs-search-console`,
  `sbs-youtube-analytics`) y cada uno ve su propia cuenta. Propiedad GA4
  `443516093`, flujo `8205413700`, medición `G-G0V37QYLQG`; GSC
  `https://storiesbehindsongs.com/`; canales de YouTube `stories` (EN) y
  `what-a-show` (ES).
- **YouTube `what-a-show` (2026-12-16):** token OAuth renovado y verificado;
  procedimiento de renovación periódica en Testing cada 6–7 días documentado en
  [medicion/03-youtube.md](medicion/03-youtube.md). El etiquetado UTM de los 30
  videos sigue en la SPEC 25 y no se mezcla con la medición de la SPEC 33.
- **YouTube (2026-12-07):** canales `stories` (EN, 10.800 subs) y
  `what-a-show` (ES, 15.600 subs) conectados por OAuth. En 28 días generaron
  63.869 vistas y solo 2 sesiones atribuibles al sitio; el referrer de YouTube
  llega sin ID de video y los enlaces de las descripciones no tienen UTM. El
  detalle y la propuesta están en
  [medicion/03-youtube.md](medicion/03-youtube.md).
- **Podcast de audio (2026-12-08):** el feed RSS por banda
  (`/feed/{banda}.xml`) que alimentaba el podcast en Spotify/Amazon/YouTube se
  retiró junto con su integración. Nunca formó parte del código de Next.js y no
  se restaura; el historial, la evidencia y las condiciones para reabrirlo están
  en [estrategia/06-podcast-rss-retirado.md](estrategia/06-podcast-rss-retirado.md).
  `/feed.xml` sigue siendo el feed de artículos (SPEC 17), no el de podcast.
- **Dominio y rendimiento (2026-12-07):** `storiesbehindsongs.com` ya sirve el
  sitio Next y las URLs principales están indexadas con canónica propia. La
  ficha `patience` medía Performance 26 y LCP 14,2 s en móvil antes de la
  SPEC 22. Ya están aplicados `VideoFacade` (sin iframe en el HTML inicial),
  `AdSlot` con `push` por viewport y la portada de álbum por `next/image`; el
  presupuesto se comprueba con `npm run perf:audit` (mediana de 3, móvil
  simulado). Quedan pendientes de consola la propagación de Auto Ads (ya
  desactivados el 2026-12-07) y la retirada de los sitemaps legacy, documentada
  en la SPEC 23.

## Continuar aquí (handoff 2026-12-07)

Lo inmediato, en orden:

1. **Línea base del lote 1: hecha.** El desglose por URL de la ventana
   2026-11-01 → 2026-11-30 está en
   [estrategia/04-experimentos-contenido.md](estrategia/04-experimentos-contenido.md).
   Falta la lectura a 28 días (2026-12-31) y la decisión por URL.
2. **Esperar la ventana completa:** no aplicar el lote 2 antes del 2026-12-31.
   La SPEC 22 cambió la plantilla de ficha el 2026-12-07; la medición no se
   reinicia y se decide con CTR/posición de GSC.
3. **Preparar el lote 2:** 6 fichas (las 5 más cortas del grupo B + una del
   grupo A pendiente de GSC). Los 32 álbumes ya están completos, así que el
   lote 2 no tiene trabajo de álbumes pendiente. Falta la revisión editorial y
   el baseline por URL (ventana 2026-12-04 → 2026-12-31). Procedimiento en
   [operacion/04-contenido-editorial-lotes.md](operacion/04-contenido-editorial-lotes.md).
4. **Completar `albums.sources` (opcional):** los 32 álbumes ya tienen contexto
   y su entrada de Wikipedia en español, suficiente para la SPEC 18. La
   primaria + secundaria de
   [operacion/06-fuentes-albumes.md](operacion/06-fuentes-albumes.md) queda como
   mejora.
5. **Dominio verificado (2026-12-07):** `robots.txt`, los 301 legacy y las
   canónicas responden bien; las tres URLs inspeccionadas están indexadas.
   **Sitemaps legacy (SPEC 23, documentada):** los cuatro antiguos ya están
   muertos o redirigidos (tres 404 y uno 301) y no sostienen exposición medible;
   se retiran como limpieza y se deja `/sitemap.xml` como único sitemap. No se
   construye sitemap de medios. La decisión, la línea base (Imagen 84 / Vídeo 7
   impresiones en 2026-11-09 → 2026-12-06), el criterio a 28 días (2027-01-04)
   y las condiciones de reapertura están en
   [`specs/implementados/23-retiro-sitemaps-legacy.md`](../specs/implementados/23-retiro-sitemaps-legacy.md);
   queda ejecutar el envío y la retirada en la interfaz de GSC. Guía:
   [operacion/05-indices-y-capa-ia.md](operacion/05-indices-y-capa-ia.md).
6. **Piloto UTM de 5 videos etiquetado el 2026-12-28** (3 EN, 2 ES) con el
   enlace en la descripción y como enlace clicable al final del video; lectura a
   14 días el **2027-01-13** y después, si pasa, los 25 restantes
   (`utm_campaign=stories-en|what-a-show-es`). El **2026-12-28** también quedó
   el enlace de portada con UTM en ambos canales (`utm_medium=channel`,
   `utm_content=channel-links`), que se reporta aparte de los videos. La lista de 30, los enlaces y el
   estado de las descripciones están en
   [operacion/10-lista-30-videos.md](operacion/10-lista-30-videos.md);
   el detalle de los canales, en
   [medicion/03-youtube.md](medicion/03-youtube.md). La SPEC 25 añade comentario
   fijado y CTA en el outro: ver
   [`specs/25-adquisicion-youtube-y-search.md`](../specs/implementados/25-adquisicion-youtube-y-search.md)
   y el runbook [operacion/09-adquisicion-utm.md](operacion/09-adquisicion-utm.md).
7. **SPEC 22 implementada en código (2026-12-07):** fachada de YouTube,
   `push` de AdSense por viewport, portada optimizada y `npm run perf:audit`.
   Quedan manuales: verificar la propagación de Auto Ads ya desactivados y
   `/about/`, ejecutar el retiro de sitemaps de la SPEC 23, aplicar el filtro de
   tráfico interno y medir la mediana de 3 después del despliegue.
8. **Cloudflare:** si el DNS final sigue allí, desactivar «Block AI bots» y Bot
   Fight Mode para los crawlers de recuperación y probar con user-agent real.
9. **Adquisición (2026-12-08):** la estrategia de YouTube + búsqueda y sus
   fases están en
   [estrategia/07-adquisicion-youtube-y-search.md](estrategia/07-adquisicion-youtube-y-search.md)
   y en [`specs/25-adquisicion-youtube-y-search.md`](../specs/implementados/25-adquisicion-youtube-y-search.md).
   La Fase 0 ya tiene sus artefactos de datos: **lista de 30 videos** con
   artículo, vistas, duración y enlaces UTM
   ([operacion/10-lista-30-videos.md](operacion/10-lista-30-videos.md)) y
   **línea base congelada** el 2026-12-08
   ([medicion/05-linea-base-adquisicion.md](medicion/05-linea-base-adquisicion.md)).
   La cobertura real es 26,4 % (EN 37,9 %, ES 12,1 %), no el 40 % heredado; los
   «TOP N» del canal ES son la excepción pendiente de decidir. El piloto UTM de
   5 quedó etiquetado el **2026-12-28** (descripción + enlace clicable al final)
   y se lee a 14 días el **2027-01-13**. El mismo día quedó puesto el enlace de
   portada con UTM en los dos canales (`utm_medium=channel`,
   `utm_content=channel-links`) y el comentario fijado del piloto quedó
   confirmado en ambos canales (reportado por el usuario). Quedan manuales:
   crear las dos comparaciones en GA4, retirar los sitemaps legacy, aprobar la
   lista con el lead y el CTA en el outro. No toca código.

## Documentos

- [estrategia/00-objetivos-y-kpis.md](estrategia/00-objetivos-y-kpis.md)
- [estrategia/01-seo.md](estrategia/01-seo.md)
- [estrategia/02-monetizacion-adsense.md](estrategia/02-monetizacion-adsense.md)
- [estrategia/03-idioma-espanol.md](estrategia/03-idioma-espanol.md)
- [estrategia/04-experimentos-contenido.md](estrategia/04-experimentos-contenido.md)
- [estrategia/05-linea-base-urls-clasicas.md](estrategia/05-linea-base-urls-clasicas.md)
- [estrategia/06-podcast-rss-retirado.md](estrategia/06-podcast-rss-retirado.md)
- [estrategia/07-adquisicion-youtube-y-search.md](estrategia/07-adquisicion-youtube-y-search.md)
- [estrategia/08-triage-consultas-ctr-2026-12-18.md](estrategia/08-triage-consultas-ctr-2026-12-18.md)
- [medicion/00-inventario-de-datos.md](medicion/00-inventario-de-datos.md)
- [medicion/01-taxonomia-eventos.md](medicion/01-taxonomia-eventos.md)
- [medicion/02-mcp-y-credenciales.md](medicion/02-mcp-y-credenciales.md)
- [medicion/03-youtube.md](medicion/03-youtube.md)
- [medicion/04-adsense-ga4-y-trafico-interno.md](medicion/04-adsense-ga4-y-trafico-interno.md)
- [medicion/05-linea-base-adquisicion.md](medicion/05-linea-base-adquisicion.md)
- [medicion/06-auditoria-fill-unidad-2026-12-18.md](medicion/06-auditoria-fill-unidad-2026-12-18.md)
- [medicion/07-triage-gsc-2026-12-21.md](medicion/07-triage-gsc-2026-12-21.md)
- [medicion/08-checklist-manual-2026-12-22.md](medicion/08-checklist-manual-2026-12-22.md)
- [medicion/09-triage-gsc-2026-12-28.md](medicion/09-triage-gsc-2026-12-28.md)
- [medicion/10-mcp-adsense.md](medicion/10-mcp-adsense.md)
- [operacion/00-runbook-medicion.md](operacion/00-runbook-medicion.md)
- [operacion/01-cmp-adsense.md](operacion/01-cmp-adsense.md)
- [operacion/02-formulario-albumes.md](operacion/02-formulario-albumes.md)
- [operacion/03-portadas-album.md](operacion/03-portadas-album.md)
- [operacion/04-contenido-editorial-lotes.md](operacion/04-contenido-editorial-lotes.md)
- [operacion/05-indices-y-capa-ia.md](operacion/05-indices-y-capa-ia.md)
- [operacion/06-fuentes-albumes.md](operacion/06-fuentes-albumes.md)
- [operacion/07-pwa.md](operacion/07-pwa.md)
- [operacion/08-shorts-por-cancion.md](operacion/08-shorts-por-cancion.md)
- [operacion/09-adquisicion-utm.md](operacion/09-adquisicion-utm.md)
- [operacion/10-lista-30-videos.md](operacion/10-lista-30-videos.md)
- [operacion/10-notificaciones-push.md](operacion/10-notificaciones-push.md)
- [operacion/12-auditoria-videos-albumes.md](operacion/12-auditoria-videos-albumes.md)
- [operacion/13-memoria-y-fugas.md](operacion/13-memoria-y-fugas.md)
