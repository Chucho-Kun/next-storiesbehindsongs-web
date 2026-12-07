# SPEC 22 — Velocidad en las fichas, CMP intacto y señal SEO ordenada

> **Estado:** Implementado en código (2026-12-07, rama
> `feature/spec-22-rendimiento-seo`). Los pasos que dependen de consolas
> externas quedan registrados como pendientes manuales: verificar la propagación
> de Auto Ads (ya desactivados el 2026-12-07), enviar `/sitemap.xml`, retirar los
> sitemaps legacy, aplicar el filtro
> de tráfico interno en GA4 y medir la mediana de 3 en producción. Verificación
> en `CLAUDE.md` y en `docs/estrategia/01-seo.md`.
> **Depende de:** SPEC 09 (medición y MCPs), SPEC 17 (plataforma SEO), SPEC 18
> (contenido editorial), SPEC 21 (PWA)
> **Fecha:** 2026-12-07
> **Objetivo:** Bajar el LCP y el TBT de las fichas sacando YouTube y la
> inicialización de anuncios del camino crítico, sin tocar el CMP ni la
> medición; ordenar la señal SEO (sitemaps) y dejar medida la posición de las
> fichas con más impresiones para decidir su contenido en la SPEC 18.
>
> **Actualización 2026-12-07 (post-grilling):** el usuario aportó cuatro
> unidades de AdSense (display, in-article, in-feed y multiplex). Se activan las
> cuatro con `AdSlot` (`layout`/`layoutKey` + `IntersectionObserver`): display en
> home, in-article tras Quick facts, in-feed dentro de «Recent Articles» y
> multiplex al cierre de la ficha. Esto reemplaza la decisión previa de no
> añadir placements.
>
> **Cierre de implementación (2026-12-07):**
>
> - **Fachada de YouTube:** aplica al video del hero, al álbum y a
>   `/videos/`. 23 de las 75 fichas conservan un `<iframe>` de YouTube dentro de
>   `body_html`, heredado del sitio anterior. Reescribir cuerpos está fuera de
>   alcance, así que el criterio «el HTML inicial de una ficha no contiene
>   `youtube.com/embed`» se cumple en las 52 fichas sin ese iframe heredado y
>   queda pendiente en las 23 restantes (SPEC 18).
> - **AdSense:** el criterio «exactamente un `<ins>` por página» queda superado
>   por la actualización del 2026-12-07: el sitio renderiza cuatro unidades, dos
>   en home (display e in-feed) y dos en ficha (in-article y multiplex).
>   `/about/` no renderiza ninguna.
> - **Imágenes de cuerpo:** 367 de 368 con `alt`, `width`, `height` y
>   `loading`; queda un `<img />` vacío en `pearl-jam/daughter`.
> - **Pendiente manual:** verificar la propagación de Auto Ads/anclas (ya
>   desactivados), enviar `/sitemap.xml`,
>   retirar los sitemaps legacy, filtrar tráfico interno y medir la mediana de 3
>   en producción.

## Por qué existe esta spec

El 2026-12-07 el dominio ya sirve el sitio Next (`server: railway-hikari`,
`x-nextjs-cache: HIT`) y las URLs inspeccionadas están indexadas con canónica
propia. El problema ya no es de indexación: es de rendimiento en la página que
recibe la búsqueda.

Lighthouse 12 en móvil simulado (Moto G Power, `throttling simulate`) sobre
`/read/guns-n-roses/patience/`, una corrida:

| Métrica | Valor | Lectura |
| --- | --- | --- |
| Performance | **26 / 100** | El peor dato del sitio |
| FCP | 9,4 s | La primera pintura tarda más que un LCP sano |
| LCP | **14,2 s** | 95 % es *render delay*, no red ni servidor |
| TBT | 2.700 ms | Terceros bloquean el hilo principal |
| CLS | 0,08 | En el límite |
| Peso total | 2.259 KiB · 76 peticiones · 22 scripts | |

El TTFB simulado es de 659 ms y el servidor responde en 80 ms: Next no es el
problema. El reparto medido:

| Tercero | Peso | Coste medido |
| --- | --- | --- |
| AdSense (`adsbygoogle.js` + `show_ads_impl`) | ~225 KiB | **2.642 ms** de *blocking time* |
| YouTube (`youtube-nocookie.com`, iframe del hero) | ~1,0 MB en 5 recursos | Descarga; su CPU no se aisló |
| GA4 (`gtag.js`) | 180 KiB | 970 ms de *bootup* |

El coste de CPU de YouTube **no está medido**: en `bootup-time` no aparece y el
*blocking* atribuido es de Doubleclick/AdSense. La fachada se justifica por el
megabyte de red, no por un TBT que no se comprobó.

Además, la portada del álbum se sirve como **WebP de 262.658 bytes (1000×1000)**
para un hueco de 82×62 px: 98,9 % de bytes desperdiciados. No es un problema de
formato, es de tamaño. `AlbumCover` usa `unoptimized`.

El home mide mejor pero tampoco es sano: Performance 69, LCP 2,6 s, TBT
1.560 ms, 1,78 MB y 127 peticiones.

### Lo que el grilling corrigió de la primera redacción

- **El móvil no se pierde por lento.** La primera redacción dijo que el móvil
  era solo el ~8 % de las sesiones. Al separar por canal: 388 de 448 sesiones
  son directas y 26 vienen de `localhost`/`127.0.0.1`; el orgánico son **36
  sesiones, del orden de 20 móvil y 24 escritorio** (los cortes de GA4 no suman
  exacto). El 8 % es un artefacto del tráfico interno y de centro de datos, no
  una fuga de usuarios móviles. La velocidad sigue siendo un
  problema real, pero no se vende como recuperación de adquisición.
- **GA4 está contaminado y no sirve como baseline de comportamiento.** 195
  sesiones vienen de Singapur y 42 de China, todas directas (53 % del total):
  patrón de crawler, no de lectores. Sumadas a las 26 de `localhost`, la
  propiedad no puede sostener conclusiones de engagement ni de dispositivo. La
  adquisición limpia es GSC; el comportamiento se mide en laboratorio.
- **Las 5 fichas “a tratar” ya tienen título optimizado** (aplicado el
  2026-12-04): 43–51 caracteres y descripciones de 130–142, dentro del límite
  que proponía la spec. Reescribirlas otra vez no es una palanca: están en
  posición 14–35, donde el CTR estructural es <1 %.
- **El CMP invalida diferir el tag de AdSense.** La CMP de Google se configura
  en AdSense y la entrega el propio `adsbygoogle.js`; `__tcfapi` no existe
  hasta que ese script carga. El guard propuesto era circular.
- **El tag pide anuncio sin bloques.** `/about/` no tiene ningún
  `<ins class="adsbygoogle">` y aun así descarga `show_ads_impl` (167 KB) y hace
  una petición a DoubleClick. La causa más probable es Auto Ads o anclas
  activas: mientras estén, el `push` diferido de bloques no ahorra el coste.
- **Los bloques manuales no existen en producción.** Home y ficha tienen
  `ins_count = 0`; `NEXT_PUBLIC_ADSENSE_SLOT_*` está vacío en `.env`. Las 23
  impresiones de AdSense vienen de Auto Ads, no de nuestros bloques. Apagar Auto
  Ads sin crear los bloques deja el sitio con cero anuncios.
- **AdSense sí se puede leer desde GA4.** La propiedad tiene el vínculo con
  AdSense y expone `publisherAdImpressions`, `publisherAdClicks` y
  `totalAdRevenue`. No hace falta un MCP de AdSense ni una lectura manual
  obligatoria.
- **`content-visibility` rompe `#lyrics`.** Ese ancla existe en
  `StoryLyrics`; saltar secciones con altura estimada puede descolocar el
  scroll. Se descarta.
- **“2 fuentes precargadas” era imposible.** Montserrat 700 normal + italic y
  Open Sans 400 + 700 son 4 archivos, y quitar Open Sans 600 cambia el peso de
  los `font-semibold`. No se toca la tipografía en esta spec.

## Decisiones cerradas en el grilling del 2026-12-07

1. **AdSense, en este orden:** (a) crear los bloques de home y artículo en
   AdSense y definir sus IDs; (b) desactivar Auto Ads y anclas; (c) verificar
   que `/about/` ya no pide anuncio y que home/ficha renderizan un solo bloque;
   (d) recién entonces diferir el `push` de cada bloque con
   `IntersectionObserver`. El cargador se queda temprano (`afterInteractive`)
   para que el CMP funcione. No se añade `NEXT_PUBLIC_ADSENSE_STRATEGY`.
2. **GA4:** no se toca. Nada de `lazyOnload` ni de quitar el preload en esta
   spec; su coste se vuelve a medir después de AdSense y YouTube.
3. **CTR:** no se reescriben títulos. La posición de las 5 fichas se mide a 28
   días y la decisión de contenido/enlazado pasa a la SPEC 18, después del
   cierre del lote 1 (2026-12-31).
4. **Guardarraíl de ingresos:** se usan las métricas de AdSense vía GA4. Con 23
   impresiones en 28 días, el RPM no es un umbral estable; el criterio duro es
   que AdSense siga sirviendo.
5. **Sin `content-visibility`.** No compensa el riesgo del ancla `#lyrics`.
6. **Sin cambios de fuentes.** Se quedan los pesos actuales.
7. **Portada:** se quita `unoptimized` y se verifica el optimizador en preview.
   Si el *self-fetch* de Railway falla, el plan B es una miniatura de 200 px con
   `sharp` en la propia ruta (`?w=`), no volver al `unoptimized`.
8. **Baseline:** la cifra de 14,2 s es de una corrida. Antes de fijar criterios
   se mide la mediana de 3; el número de la tabla se actualiza si cambia.
9. **Velocidad y clics se miden por separado.** Esta spec no promete que
   arreglar CWV suba posiciones; CWV es un desempate, no un motor de ranking.
10. **Filtro de tráfico interno:** se documenta el filtro de `localhost` en GA4
    como paso manual; no se borra historial ni se cambia la propiedad.

## Alcance

**Dentro:**

- Fachada de YouTube (miniatura + enlace real, iframe solo al clic) en ficha,
  álbum y video.
- Crear los bloques manuales de home y artículo en AdSense, definir
  `NEXT_PUBLIC_ADSENSE_SLOT_*` y redesplegar; hoy no se renderiza ninguno.
- Desactivar Auto Ads y anclas, y verificar que `/about/` deja de pedir anuncio.
- `AdSlot` con inicialización por `IntersectionObserver`, altura reservada y
  política de *no fill*. El cargador de AdSense y el CMP no cambian.
- Portada de álbum optimizada por `next/image`; auditoría de dimensiones y
  `alt` de las imágenes de cuerpo.
- `scripts/perf-audit.mjs` y `npm run perf:audit` con el presupuesto de esta
  spec.
- Envío de `/sitemap.xml` a Search Console y retiro de los cuatro sitemaps
  legacy (paso manual; el MCP de GSC es de solo lectura).
- Línea base de posición de las 5 fichas con más impresiones y criterio de
  lectura a 28 días.
- Validación de `BlogPosting` y revisión de `FAQPage`.
- Documentar el vínculo AdSense–GA4, sus métricas y el filtro de tráfico
  interno en `docs/medicion/`.
- Actualizar `docs/estrategia/01-seo.md`, `docs/estrategia/00-objetivos-y-kpis.md`,
  `docs/README.md` y `CLAUDE.md`.

**Fuera de alcance:**

- Cambiar el cargador de AdSense, el CMP, GA4 o GTM.
- Reescribir títulos, descripciones o cuerpos de las fichas.
- Añadir páginas, componentes de diseño o bloques de anuncio distintos de home
  y artículo.
- `content-visibility`, cambios de fuentes o rediseño.
- Migrar las portadas fuera de PostgreSQL.
- Traducciones, `hreflang` o rutas en español.
- Prometer datos de campo de CrUX: con ~450 sesiones/mes puede no haberlos.
- Comprar tráfico o inflar impresiones.

## Diseño

### 1. Medición acotada al proyecto

Los MCP viven en el `opencode.jsonc` de la raíz, no en la configuración global:

| Servidor | Propiedades visibles | Credencial |
| --- | --- | --- |
| `sbs-google-analytics` | 1 cuenta, 1 propiedad (`443516093`) | `~/.config/gcloud/sbs-ga-mcp.json` |
| `sbs-search-console` | 1 propiedad (`https://storiesbehindsongs.com/`) | `~/.config/gcloud/sbs-gsc-mcp.json` |

La misma propiedad GA4 tiene el **vínculo con AdSense** y responde a
`publisherAdImpressions`, `publisherAdClicks` y `totalAdRevenue` (MXN). Es la
fuente canónica de ingresos para los agentes; no se necesita un MCP de AdSense.

Verificación del 2026-12-07 con la ventana 2026-11-09 → 2026-12-06:

| Dato | Valor |
| --- | --- |
| Impresiones AdSense | 23 (coinciden con el evento `ad_impression`) |
| Clics AdSense | 0 |
| Ingreso | MXN 0,410949 |
| Primer día con datos | 2026-12-02 |

El vínculo es reciente y el volumen es mínimo: no hay base para un umbral de
RPM. El guardarraíl se define en la sección 7.

**Calidad de la propiedad:** en la misma ventana, 195 sesiones vienen de
Singapur y 42 de China, todas directas; 26 son de `localhost`/`127.0.0.1`. Es
tráfico de centro de datos o desarrollo, no lectores. GSC es la fuente limpia
de adquisición; GA4 se usa para eventos, no para sesiones ni engagement hasta
que se filtren esos orígenes.

### 2. Presupuesto de rendimiento

Se mide en producción, móvil simulado, mediana de 3 corridas por ruta.

| Ruta | Performance | LCP | TBT | CLS | Peso | Peticiones |
| --- | --- | --- | --- | --- | --- | --- |
| `/read/guns-n-roses/patience/` | ≥ 75 | ≤ 2,5 s | ≤ 300 ms | ≤ 0,05 | ≤ 1,2 MB | ≤ 45 |
| `/` | ≥ 85 | ≤ 2,0 s | ≤ 400 ms | ≤ 0,05 | ≤ 1,2 MB | ≤ 80 |

Reglas:

- Ningún JS de YouTube ni petición de anuncio (`show_ads_impl`,
  `googleads.g.doubleclick.net`) antes de que el bloque entre en el margen de
  viewport.
- GA4 puede cargar cuando lo hace hoy; no entra en el presupuesto de esta spec.
- AdSense y su CMP pueden cargar temprano: el presupuesto mide ejecución de
  anuncio, no la presencia del tag.
- Campo: si CrUX no tiene datos para el origen, se reporta “sin datos” y se usa
  PSI de laboratorio + GA4. No se inventa un p75.

### 3. Fachada de YouTube

`VideoEmbed` deja de renderizar el iframe en el HTML inicial. `VideoFacade`:

- Miniatura `i.ytimg.com/vi/{id}/maxresdefault.jpg` con `width`/`height`
  explícitos, `loading="lazy"`, `decoding="async"` y 16:9 reservado. Si la
  máxima no existe (`onError`), cae a `hqdefault.jpg`.
- Enlace real a `https://www.youtube.com/watch?v={id}` con
  `aria-label="Play video: {title}"` y estilo de botón. Sin JS sigue siendo un
  enlace; con JS el clic se intercepta, se inserta el iframe
  `youtube-nocookie.com/embed/{id}?autoplay=1` y el foco pasa al reproductor.
- Emite `video_play` con `{ youtube_id, location }`; se añade a
  `docs/medicion/01-taxonomia-eventos.md`.
- Se usa en `/read/`, `/albums/` y `/videos/`. El reproductor de favoritos se
  mantiene: ya se abre por acción explícita.

Se espera eliminar ~1 MB de descarga y el trabajo de arranque del reproductor.
El TBT exacto se mide después; no se atribuye de antemano.

### 4. AdSense: cargador temprano, bloques lazy

**Paso 0 — bloques y Auto Ads.** Verificado el 2026-12-07: home y ficha
renderizan `ins_count = 0` (los IDs están vacíos) y `/about/`, que no tiene
bloques, descarga `show_ads_impl` (167 KB) y pide un anuncio a DoubleClick. Es
decir: los anuncios actuales son de Auto Ads, no de los bloques manuales. El
orden obligatorio es:

1. Crear los bloques de home y artículo en AdSense y definir
   `NEXT_PUBLIC_ADSENSE_SLOT_HOME` y `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE` en
   Railway. Son `NEXT_PUBLIC_*`: hay que redesplegar para que entren en el
   build.
2. Verificar que home y ficha renderizan un `<ins class="adsbygoogle">` y que
   `/about/` no.
3. Desactivar Auto Ads y anclas; verificar que `/about/` deja de pedir anuncio.
4. Implementar el `push` diferido.

Si se apaga Auto Ads antes del paso 1, el sitio queda sin anuncios. Si tras el
paso 3 la petición automática persiste, no se implementa el lazy: se decide
entre diferir el tag o pausar AdSense.

El tag `adsbygoogle.js` se queda como está (`afterInteractive`) porque entrega
el CMP. Lo que cambia es `AdSlot`:

- No hace `push({})` al montar. Observa con `IntersectionObserver`
  (`rootMargin: 200px`) y hace el `push` una sola vez, cuando el bloque se
  acerca al viewport.
- Reserva altura mientras espera: `280px` para `auto` en móvil y `90px` para
  formatos horizontales. Si AdSense no llena, el hueco se conserva para no
  provocar CLS; se revisa en diseño si el hueco vacío es aceptable.
- Si el bloque ya está en el viewport al cargar (home en escritorio), se
  inicializa igual, sin esperar scroll.
- No se añaden bloques ni se mueven los existentes: home y dentro del artículo.

Con Auto Ads y anclas desactivados, este cambio ataca el `show_ads_impl` + la
petición de anuncio, que es donde está el *blocking* medido, sin tocar
consentimiento ni política. Si el paso 0 no elimina la petición automática, el
lazy no se implementa.

### 5. Imágenes

- `AlbumCover`: se quita `unoptimized`; la portada pasa por `/_next/image` con
  el ancho real (`82px`, `164px` en 2x). Objetivo ≤ 20 KiB en la ficha.
  Verificación obligatoria en preview: el optimizador hace *self-fetch* a
  `/media/albums/{id}/cover/`; si Railway no lo resuelve, el plan B es servir
  una miniatura de 200 px desde la misma ruta con `?w=` y `sharp` (ya es
  dependencia), con caché inmutable. No se vuelve a `unoptimized`.
- `next.config.ts`: `images.minimumCacheTTL` de 30 días. `formats` ya tiene el
  valor por defecto (AVIF/WebP); no se declara si no cambia nada.
- Imágenes de cuerpo: se auditan `alt`, `width`, `height` y `loading` en las
  75 fichas; las que no tengan dimensiones se corrigen en el HTML de origen.
  Sin dimensiones, `height: auto` no reserva el hueco y el CLS aparece al hacer
  scroll.

### 6. SEO: sitemaps y posiciones

1. **Sitemaps (acción principal).** En Search Console: enviar
   `https://storiesbehindsongs.com/sitemap.xml` y eliminar
   `/sitemaps/stories.xml`, `sitemapImg.xml`, `sitemapNews.xml` y
   `sitemapVideo.xml`. Hoy la inspección de `patience` sigue mostrando los
   sitemaps legacy. Se documenta con captura en
   `docs/operacion/05-indices-y-capa-ia.md`.
2. **Posiciones, no títulos.** Se registra la posición de `patience`,
   `we-are-the-world`, `estranged`, `better-man` y `smooth-criminal` en la
   ventana 2026-11-09 → 2026-12-06 y se vuelve a leer a 28 días. No se
   reescriben sus metadatos: ya están dentro de límites y el problema es la
   posición. La decisión de contenido o enlazado se toma en la SPEC 18 después
   del 2026-12-31.
3. **Datos estructurados.** Se valida `BlogPosting` en Rich Results Test.
   `FAQPage` se conserva por semántica y para asistentes de IA, pero no se
   espera *rich result*: Google lo reserva a salud y gobierno desde 2023.
4. **Legacy.** Los 301 ya funcionan (`/bandas/`, `/banda/*.php`, `/leer/`,
   `/es/`, `/quienes-somos/`); no se tocan. Se vigila que las URLs antiguas
   salgan del índice.

### 7. Medición y guardarraíles

- **Antes:** baseline del 2026-12-07, mediana de 3 en Lighthouse y anotación en
  GA4 con la fecha del despliegue.
- **A 7 días:** que AdSense siga sirviendo (`publisherAdImpressions` > 0),
  que GA4 registre `page_view`, `scroll`, `view_more`, `youtube_banner_click` y
  `video_play`, y que el presupuesto de la sección 2 se cumpla.
- **A 28 días:** GSC por página y consulta, GA4 orgánico (sin directo ni
  localhost) y métricas de AdSense vía GA4.

Guardarraíles:

| Señal | Umbral | Acción |
| --- | --- | --- |
| Impresiones AdSense | 3 días consecutivos en 0, fuera de la transición | Revisar `AdSlot` y revertir el lazy a `push` inmediato |
| Ingresos | 7 días en 0 con impresiones > 0 | Revisar reporte; no es un problema de carga |
| RPM | Se reporta, no se usa como umbral | Con <1.000 impresiones/mes el dato no es estable |
| Sesiones GA4 | No se usa | 53 % directo desde Singapur/China y 26 de localhost; se compara GSC y páginas vistas |

La desactivación de Auto Ads cambia la línea base de impresiones: las dos
primeras semanas son transición y no cuentan para el guardarraíl. La comparación
de ingresos empieza cuando los dos bloques manuales lleven 14 días sirviendo.

Si el lazy de anuncios no mejora el presupuesto, se revierte sin tocar la
fachada ni las imágenes.

## Plan de implementación

1. Verificar y documentar el vínculo AdSense–GA4 y el filtro de tráfico
   interno; actualizar `docs/medicion/`.
2. Crear `VideoFacade` y sustituirlo en ficha, álbum y video; evento
   `video_play`; enlace sin JS.
3. Crear los bloques en AdSense, definir los IDs en Railway y redesplegar;
   verificar un `<ins>` en home y ficha. Después desactivar Auto Ads y anclas y
   verificar que `/about/` no pide anuncio.
4. Cambiar `AdSlot` a `IntersectionObserver` con altura reservada y probar
   *fill* y *no fill* en preview.
5. Quitar `unoptimized` de `AlbumCover` y verificar la portada optimizada en
   preview; definir el plan B de miniatura si falla.
6. Auditar `alt`, dimensiones y `sizes` de las imágenes de cuerpo.
7. Crear `scripts/perf-audit.mjs` y `npm run perf:audit`.
8. Enviar `/sitemap.xml` y retirar los sitemaps legacy; documentarlo.
9. Registrar la posición de las 5 fichas y validar `BlogPosting`.
10. Medir mediana de 3 antes/después; aplicar o revertir según los guardarraíles.
11. Actualizar `docs/estrategia/01-seo.md`, `docs/estrategia/00-objetivos-y-kpis.md`,
    `docs/README.md`, `CLAUDE.md` y archivar esta spec.

## Criterios de aceptación

- [ ] `opencode.jsonc` del repo declara los dos servidores y la configuración
      global ya no expone GA4 ni GSC de este sitio.
- [ ] `sbs-google-analytics` devuelve una sola cuenta y una sola propiedad;
      `sbs-search-console` devuelve una sola propiedad.
- [ ] El HTML inicial de una ficha no contiene `youtube.com/embed` ni
      `youtube-nocookie.com/embed`; el iframe aparece solo tras el clic.
- [ ] Ninguna petición a `youtube-nocookie.com` ni a
      `googlesyndication.com/pagead/managed` ocurre antes de que el bloque o el
      video entren en el margen de viewport.
- [ ] `adsbygoogle.js` sigue cargando temprano y el CMP aparece igual que hoy.
- [ ] Home y ficha renderizan exactamente un `<ins class="adsbygoogle">` cada
      una, con su `data-ad-slot`.
- [ ] `/about/` (sin bloques) no hace peticiones a
      `googleads.g.doubleclick.net` ni descarga `show_ads_impl`.
- [ ] La portada del álbum en la ficha pesa ≤ 20 KiB y se sirve optimizada.
- [ ] La ficha cumple el presupuesto con mediana de 3: Performance ≥ 75,
      LCP ≤ 2,5 s, TBT ≤ 300 ms, CLS ≤ 0,05, ≤ 1,2 MB y ≤ 45 peticiones.
- [ ] El home cumple: Performance ≥ 85, LCP ≤ 2,0 s, TBT ≤ 400 ms.
- [ ] `npm run build` y `npm test` pasan sin errores.
- [ ] `npm run perf:audit` falla si una ruta supera el presupuesto.
- [ ] GA4 registra `page_view`, `scroll`, `view_more`, `youtube_banner_click` y
      `video_play` después del cambio.
- [ ] `publisherAdImpressions` sigue por encima de 0 y no hay 3 días seguidos
      en 0.
- [ ] `/sitemap.xml` aparece como sitemap de la propiedad y los cuatro legacy
      ya no están enviados.
- [ ] `BlogPosting` se valida sin errores en Rich Results Test.
- [ ] La línea base y el resultado a 28 días quedan documentados con fuente y
      fecha; el RPM se reporta sin usarse como umbral.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El optimizador no puede hacer *self-fetch* a `/media/` | Se prueba en preview; plan B: ruta con `?w=` y `sharp`, caché inmutable. |
| Apagar Auto Ads sin bloques configurados deja 0 anuncios | El orden es: crear bloques e IDs, redesplegar y verificar; después apagar Auto Ads. |
| Auto Ads sigue pidiendo anuncio tras desactivarlo | Se verifica en `/about/`; si persiste, no se implementa el lazy y se decide entre diferir el tag o pausar AdSense. |
| El lazy de anuncios reduce el *fill* | El CMP y el tag no cambian; si hay 3 días en 0, se revisa el bloque antes de revertir. |
| El hueco reservado se ve vacío sin anuncio | Se revisa el *no fill* en preview; el hueco evita CLS y se mantiene hasta decidir el diseño. |
| Lighthouse varía entre corridas | Mediana de 3 y presupuesto con margen. |
| CrUX no tiene datos | Se reporta “sin datos” y se usan laboratorio + GA4; no se inventa campo. |
| El service worker sirve HTML viejo tras el deploy | `PwaUpdatePrompt` ya existe; se verifica una ventana de actualización. |
| La fachada baja reproducciones | Se mide `video_play`; el enlace directo a YouTube se conserva. |
| El vínculo AdSense–GA4 se rompe o cambia de métricas | Se documenta en `docs/medicion/`; si falta, se lee la interfaz y se anota la fecha. |

## Lo que **no** entra en esta spec

- Los lotes 2–4 de contenido editorial (SPEC 18).
- Reescritura de títulos, descripciones o cuerpos.
- Cambios en GA4, GTM, CMP o en el cargador de AdSense.
- `content-visibility`, cambios de fuentes o rediseño.
- Activar Auto Ads, anchor ads, viñetas o nuevos bloques de anuncio.
- Desactivar AdSense o cambiar la CMP; aquí solo se crean los bloques y se
  desactivan Auto Ads y anclas.
- Migrar portadas a un CDN.
- Push notifications, sync offline o cambios de PWA.
- Traducción al español o `hreflang`.
- Campañas de Google Ads.
