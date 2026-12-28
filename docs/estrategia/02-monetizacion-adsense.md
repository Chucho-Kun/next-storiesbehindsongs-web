# Monetización con AdSense

> **Estado:** Vigente
> **Última actualización:** 2026-12-21
> **Responsable:** producto / monetización

## Contexto

AdSense ya genera ingreso en el sitio legacy. La migración a Next.js mantiene el
mismo ID de editor (`ca-pub-1429265610923949`) pero estrena implementación: el
script se carga una sola vez desde el layout y los bloques se insertan como
componentes, no como HTML suelto.

El objetivo no es maximizar impresiones. Es maximizar **ingreso por sesión sin
degradar la lectura**, porque la lectura es lo que sostiene el tráfico orgánico
que produce las impresiones.

## Implementación actual

| Pieza | Dónde | Variable |
| --- | --- | --- |
| Script de AdSense | `src/shared/analytics/AdSenseScript.tsx` en el layout | `NEXT_PUBLIC_ADSENSE_CLIENT` |
| Display en home | Entre «Bands More Popular» y «Recent Articles» | `NEXT_PUBLIC_ADSENSE_SLOT_HOME` |
| In-article | Dentro del cuerpo: tras el 2.º párrafo y, con ≥ 9 párrafos, tras el 6.º | `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE` |
| In-feed | Dentro de «Recent Articles», después de la tarjeta 10 | `NEXT_PUBLIC_ADSENSE_SLOT_IN_FEED` + `NEXT_PUBLIC_ADSENSE_IN_FEED_LAYOUT_KEY` |
| Sidebar | Ficha, columna de «Most Popular Stories», tras la 2.ª tarjeta y solo en `md+` | `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR` |
| Multiplex | Home, entre «Recent Articles» y «Most Popular Songs»; y cierre de la ficha después del FAQ | `NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX` |
| Display de bandas y álbumes | In-content (SPEC 33 Fase 2): tras `AlbumShelf` en `/bands/[band]/` y tras «About the album» en `/albums/[band]/[album]/` | `NEXT_PUBLIC_ADSENSE_SLOT_HOME` |
| Display de cierre del Tracklist (SPEC 37) | Solo en `/albums/[band]/[album]/` con playlist y snapshot: segundo bloque después del `Tracklist` (250 px). Excepción aprobada a 1 `<ins>` por página de álbum; el bloque de «About the album» se conserva | `NEXT_PUBLIC_ADSENSE_SLOT_HOME` |
| TOP 20 de Nirvana (SPEC 30) | `/bands/nirvana/top-20/`, un solo bloque después de la 10.ª entrada | `NEXT_PUBLIC_ADSENSE_SLOT_HOME` |
| `ads.txt` | `public/ads.txt` | valor fijo `pub-1429265610923949` |

Los bloques no se renderizan si falta su variable. Al 2026-12-10 los cinco IDs
están definidos en `.env` y en Railway, y home, ficha, bandas y álbumes
renderizan sus `<ins>` (`/about/` no). El bloque in-article ya no va después de
«Quick facts»: se inserta dentro del cuerpo con `splitBodyForAds`
(`src/lib/story-body-ads.ts`), y el sidebar dejó de estar reservado.

**Hallazgo del 2026-12-07:** el tag pide un anuncio aunque la página no tenga
bloques. `/about/` no incluye ningún `<ins class="adsbygoogle">`, pero descarga
`show_ads_impl` (167 KB) y hace una petición a `googleads.g.doubleclick.net`. La
causa más probable es **Auto Ads o formatos de ancla activos** en la cuenta. El
`push` diferido ya está implementado; se desactivan Auto Ads y anclas en AdSense
y se verifica que `/about/` deje de pedir anuncio. Si la petición persiste, se
revierte el `push` diferido.

## Fase 0 manual cerrada (2026-12-15)

- **Cuenta:** sitio `storiesbehindsongs.com` en **Ready** («Tu sitio web está listo para mostrar anuncios»); Policy center **sin problemas**.
- **CMP:** **Publicada** desde antes de la migración al sitio actual; verificada con sesión del EEE, `cmpId: 300` y las opciones aceptar/rechazar. La fecha de publicación es anterior a la ventana de fill y no la reinicia.
- **Formatos automáticos:** Auto Ads, ancla y sticky **desactivados**; solo hay bloques manuales. En producción: `/` 3 `<ins>`, `/read/nirvana/polly/` 4, `/tags/based-on-real-events/` 1, `/videos/pearl-jam/yellow-ledbetter/` 1; `/about/`, `/search/` y `/favorites/` 0; sin `data-nscript` ni `<ins>` sin `data-ad-slot`.
- **Cobertura medida con el MCP de GA4 (vínculo AdSense–GA4):** 2026-12-08 → 14: 195 sesiones, 347 páginas vistas, 77 impresiones, 0 clics, MXN 0,711599 (**0,222 imp/pv** frente a 0,140 de la semana 4–10 dic). Ventana posterior al despliegue 2026-12-12 → 15: 77 sesiones, 121 páginas vistas, 42 impresiones, 0 clics, MXN 0,323835; `ad_slot_view` 140 y `ad_impression` 42 → **fill = 0,30**. `requests` y `matched` se leen con el MCP `sbs-adsense` (2026-12-28: 21–27 dic, 267 solicitudes / 72 coincidentes / 68 impresiones / MXN 0,74 / 74,63 % visibilidad); el MCP de GA4 solo expone impresiones, clics e ingreso.
- **Fill manual real:** 20 cargas (5 URLs × 4) en teléfono real con datos móviles y ventana privada: `/read/nirvana/polly/` 2, `/read/guns-n-roses/patience/` 3, `/bands/nirvana/` 1 y `/es/` → home 2 cargas con anuncio. **`fill_manual = 8/20 = 0,40`** con lo reportado; no se reportó un conteo separado de `/` (mismo home), que si se contó aparte con 2 cargas daría 10/20 = 0,50.
- **Filtro interno de GA4:** pendiente de confirmar/aplicar si no se hizo antes; no bloquea la lectura de fill del 2026-12-12 → 18.

## Reglas de ubicación

- Nunca en `/search/`, páginas legales, 404 ni páginas sin contenido editorial.
- Nunca dos bloques consecutivos sin contenido entre ellos.
- El bloque de artículo va después de al menos dos párrafos de cuerpo. Con ≥ 9
  párrafos se admite un segundo bloque tras el 6.º, con `minGap = 4`; con 3–8,
  solo uno. Nunca se monta un bloque antes del primer párrafo ni después del
  último.
- Máximo un bloque por cada ~300 palabras visibles. En la ficha conviven como
  mucho dos in-article y el multiplex del cierre.
- El sidebar solo se monta en `md+`, tras la 2.ª tarjeta de «Most Popular
  Stories», sin `sticky`.
- El bloque no debe ser el primer elemento visible en móvil (empuja el LCP).
- Reservar altura mínima para evitar CLS; si el bloque es `auto`, usar un
  contenedor con `min-height` estable. El `AdSlot` reserva 280 px (320–360 px
  para in-feed/multiplex) y conserva el hueco si AdSense no llena.
- El `push({})` se hace con `IntersectionObserver` (200 px de margen): ningún
  bloque se inicializa hasta que se acerca al viewport.
- Máximo un bloque manual por viewport inicial; el resto, fuera de pantalla.

## Cumplimiento

- **Consentimiento (EEE, Reino Unido y Suiza):** AdSense exige una CMP
  certificada por Google. La opción recomendada es activar la CMP propia de
  AdSense (Privacidad y mensajes) desde la interfaz, sin construir una propia.
  Hasta activarla, el tráfico europeo puede recibir anuncios no personalizados o
  ninguno. El procedimiento exacto está en
  [operacion/01-cmp-adsense.md](../operacion/01-cmp-adsense.md). La política de
  privacidad y el script están en producción; el mensaje europeo está
  **publicado** desde antes de la migración y se verificó el 2026-12-15 con una
  sesión del EEE (`cmpId: 300`, aceptar y rechazar).
- **`ads.txt`:** debe servirse en `https://storiesbehindsongs.com/ads.txt` con
  HTTP 200 y sin redirecciones. Hoy es un archivo estático.
- **Contenido:** el contenido editorial es original y cita fuentes; no se
  publican letras completas sin derechos.
- **Políticas:** sin anuncios en contenido para adultos, violencia explícita ni
  contenido engañoso. Las historias de canciones pueden tocar temas sensibles;
  revisar caso por caso.

## Checklist para mostrar anuncios (2026-12-07)

| Requisito | Estado |
| --- | --- |
| Código de AdSense en el sitio nuevo | ✅ Activo; impresiones desde el 2026-12-02. |
| `ads.txt` | ✅ 200 con `pub-1429265610923949`. |
| Política de privacidad | ✅ `/notice-of-privacy/` con contenido real. |
| CMP europea | ✅ Publicada y verificada el 2026-12-15 con sesión del EEE (`cmpId: 300`, aceptar y rechazar); ya estaba publicada antes de la migración. |
| Bloques manuales | ✅ Cinco unidades montadas: display e in-feed/multiplex (home), in-article y sidebar (ficha) y display (bandas y álbumes). Renderizan con `AdSlot` y carga diferida. |
| Auto Ads / anclas | ✅ Desactivados el 2026-12-07 y confirmados el 2026-12-15; sin formatos automáticos ni `<ins>` sin slot; `/about/` sin bloques ni petición. |
| Dominio apuntando al sitio nuevo | ✅ `storiesbehindsongs.com` sirve el sitio Next desde el 2026-12-07. |

**Conclusión (2026-12-07):** el dominio ya sirve el sitio Next, los cuatro
bloques manuales están definidos en `.env`/Railway y renderizan con `AdSlot`
(`push` diferido por viewport). Home y ficha muestran sus `data-ad-slot`;
`/about/` no renderiza ninguno. **Auto Ads y anclas quedaron desactivados el
2026-12-07**; queda esperar la propagación y verificar que `/about/` deja de
pedir anuncio. Si al apagarlos la petición automática persiste, la SPEC 22
indica revertir el `push` diferido.

## Anuncios no personalizados (modo legacy)

El sitio legacy muestra anuncios sin personalizar. En el sitio nuevo hay dos
formas de replicarlo:

1. **Sin cambios de código (recomendado para empezar):** sin CMP publicada,
   Google ya sirve anuncios no personalizados (o limitados) a usuarios del EEE,
   Reino Unido y Suiza. En el resto del mundo sirve personalizados.
2. **Forzar NPA en todo el tráfico:** definir
   `NEXT_PUBLIC_ADSENSE_NPA=true` en el entorno. El layout fija
   `requestNonPersonalizedAds=1` antes de cargar AdSense, de modo que ninguna
   solicitud sale personalizada. Es útil para igualar exactamente al legacy,
   pero reduce el RPM fuera del EEE.

**Advertencia:** Google documenta que los anuncios no personalizados siguen
usando cookies para limitar frecuencia y reportes agregados, y que en países
con la Directiva ePrivacy se necesita consentimiento para esas cookies. NPA no
sustituye a la CMP; es un modo intermedio. La CMP sigue siendo el objetivo.

## Experimentos (backlog)

Cada experimento se registra aquí con hipótesis, fechas y resultado. Sin esto,
no se considera evaluado.

| # | Hipótesis | Cambio | Métrica | Estado |
| --- | --- | --- | --- | --- |
| 1 | Un bloque in-article aumenta RPM sin bajar lectura | In-article dentro del cuerpo, tras el 2.º párrafo (SPEC 22/29) | RPM, engagement rate | Montado; lectura a 14 y 28 días. |
| 2 | El sidebar monetiza sin competir con el contenido | Montar `SLOT_SIDEBAR` en `/read/` tras la 2.ª tarjeta (SPEC 29) | RPM, profundidad | Montado; lectura a 14 y 28 días. |
| 3 | Apagar Auto Ads no reduce impresiones y mejora LCP | Auto Ads off + bloques manuales lazy (SPEC 22) | Impresiones, RPM, LCP | Aprobado en la SPEC 22 (2026-12-07) |
| 4 | Un ancla inferior agrega ingreso sin dañar UX | Activar anchor ad | RPM, rebote | Pendiente de línea base |
| 5 | Un bloque dentro del cuerpo multiplica las impresiones sin bajar lectura | In-article tras el 2.º párrafo (y tras el 6.º con ≥ 9 párrafos) más multiplex entre las cuadrículas de home (SPEC 29) | Impresiones/pv, engagement, CLS | Aprobado en el grilling del 2026-12-09 |
| 6 | Desktop está submonetizado | Sidebar después de la 2.ª tarjeta en `md+` y display en bandas y álbumes (SPEC 29) | Impresiones/pv desktop | Aprobado en el grilling del 2026-12-09 |
| 7 | La playlist vertical de The Beatles lleva tráfico a fichas y monetiza una página propia | Sección TOP The Beatles Songs en `/bands/the-beatles/`, página `/top-the-beatles-songs/` con 30 vídeos y 3 bloques manuales (SPEC 32) | `video_play` y `short_to_story` con `location=top_beatles_songs`, sesiones, `ad_impression` | Montado en código (2026-12-14); lectura a 14/28 días |
| 8 | El fill bajo se debe a unidades/formato sin demanda, no a falta de bloques | Auditoría `requests`/`matched` por unidad + validar `layoutKey` in-feed y formato/tamaño del sidebar (SPEC 34) | Fill, RPM, CLS/LCP | Auditoría 18–22 dic; cambios de unidades desde 14 ene (tras ventana SPEC 33) |
| 9 | El hueco vacío de un bloque `unfilled` perjudica el scroll | Colapsar la altura reservada solo cuando AdSense marque `data-ad-status="unfilled"`, sin desplazar contenido visible (SPEC 34) | Engagement, páginas/sesión, CLS | Condicionado a la auditoría de fill; se descarta si provoca CLS |
| 10 | El piloto UTM de YouTube convierte audiencia propia en sesiones monetizables | Etiquetar 5 vídeos con UTM (SPEC 25), descripción + enlace clicable al final, y medir sesiones → impresiones → ingreso | Sesiones `utm_campaign`, `ad_impression`, ingreso | **Piloto etiquetado el 2026-12-28** (5/5, descripción + enlace final); lectura a 14 días el 2027-01-13; SPEC 34 mide el impacto |
| 11 | Una lista push activa aporta tráfico recurrente a home/fichas | Verificación manual de SPEC 26 + una campaña con UTM | Suscriptores, sesiones `push`, impresiones | Pendiente de SPEC 26 |

**Regla:** un experimento dura mínimo 14 días o 10.000 impresiones, lo que
llegue primero. Se compara contra el periodo anterior completo, no contra un día.
Mientras el sitio no llegue a 1.000 impresiones/mes, las lecturas se documentan
como observación, no como experimento con significancia.

## Métricas de decisión

- **RPM de página:** ingreso por 1.000 páginas vistas. Métrica principal.
- **Ingreso por 1.000 sesiones orgánicas:** conecta monetización con adquisición.
- **Visibilidad:** una impresión no visible no vale lo mismo; vigilar el % de
  impresiones visibles.
- **CLS/LCP:** si un bloque empeora Core Web Vitals, se retira aunque suba RPM.

## Línea base y lectura de la SPEC 29 (2026-12-10)

La única semana con datos de AdSense es **2026-12-02 → 2026-12-08**, y es la
ventana de comparación. No se cruza con las cifras de 28 días.

| Dato | Valor |
| --- | --- |
| Páginas vistas | 485 |
| Impresiones | 39 |
| Impresiones por página vista | **0,080** |
| Impresiones en `/read/` | 10 (13 eventos `scroll` al 90 %) |
| Ingreso | MXN 0,701284 |
| eCPM implícito | MXN 17,98 |
| Fichas con ≥ 5 vistas y ≥ 1 impresión | 3 de 5 |

**KPI principal:** cobertura por ficha. Toda ficha con ≥ 5 páginas vistas en la
ventana tiene ≥ 1 impresión. **Secundarios:** impresiones por lector profundo en
`/read/` (`ad_impression` ÷ `scroll`, hoy 0,77, objetivo ≥ 1,1) e impresiones
semanales en `/read/` de 10 a ≥ 30. El ingreso, el RPM y el eCPM se reportan,
no son umbral estable con < 1.000 impresiones/mes.

Guardarraíles: CLS ≤ 0,05 y LCP ≤ 2,5 s en la ficha (mediana de 3 con
`npm run perf:audit`); engagement ≥ 20,78 % y páginas/sesión ≥ 1,27 (20 % por
debajo de la línea base de 28 días). 14 días para comprobar mecanismo; 28 días
para cobertura y engagement. Antes de leer, activar el filtro de tráfico interno
y excluir Singapur y China al mirar sesiones.

## Fill y visibilidad (SPEC 31)

La SPEC 29 puso los bloques; la SPEC 31 comprueba si se venden. El KPI pasa de
cobertura a **fill por bloque visible**:

```text
fill = ad_impression ÷ ad_slot_view
```

`ad_slot_view` se emite cuando el bloque está al menos al 50 % en pantalla
(`threshold: 0.5`, sin `rootMargin`), no cuando se monta. Así el denominador no
cuenta huecos que nadie vio. El fill de peticiones (`requests` / `matched` /
`impressions`) se lee en la interfaz de AdSense y es el que distingue causa.

Línea base (2026-12-04 → 2026-12-10): 364 páginas vistas, 51 impresiones,
**0,140 imp/pv**, MXN 0,959328 y eCPM 18,81. Es la mejor semana de la historia
de la propiedad: el 6 y el 10 de diciembre concentran el 60 % del ingreso y el
total de 90 días es MXN 0,9864. El ingreso se reporta, no se usa como umbral.

Decisiones de esta entrega:

- **Un display de cierre** en `/tags/*` y `/videos/*` con `SLOT_HOME` y 250 px.
  Nada de bloques nuevos en fichas ni en la home, que ya tiene los suyos (y es
  el 43 % del ingreso).
- **Loader sin `next/script`**, para quitar el warning de `data-nscript` y dejar
  el tag donde AdSense lo espera. No se promete que suba el fill.
- **CMP:** se verifica y se publica la de AdSense; no se construye una. Reino
  Unido ya recibió 9 impresiones en 29 días, así que lo esperable es encontrarla
  publicada o con NPA.
- **Auto Ads, anclas y sticky siguen fuera.**
- **Gate por causa:** si hay `ad_slot_view` y cero impresiones tres días
  seguidos (o `matched` bajo en la UI), se escala la cuenta y no se toca
  densidad. Si hay peticiones cubiertas y el bloque no se ve, se corrige la
  colocación. El umbral numérico se congela con el primer valor medido.

La meta de cobertura 0,35 de la SPEC 29 se retira: exigía multiplicar por 2,5–5
las impresiones y el alcance de la SPEC 31 no lo produce. Se reporta la serie y
se compara contra 0,140 sin umbral.

## TOP 20 de Nirvana (SPEC 30)

Línea base de búsqueda (GSC 7–9 dic): 3.776 impresiones, 15 clics y CTR 0,40 %
en las páginas del sprint y su grupo de control. El objetivo es convertir esa
visibilidad en clics; el ingreso se reporta como observación.

`/bands/nirvana/top-20/` lleva **un solo** bloque display (`SLOT_HOME`,
`minHeight="250px"`) después de la 10.ª entrada. No hay bloque antes de la
primera entrada ni multiplex en esta entrega; el multiplex se evalúa a 28 días y
solo si hay tráfico y *fill*. La página no monetiza el listado con anuncios
intercalados: la prioridad es la lectura y el clic hacia las 17 fichas.

Lectura: 14 días para CLS y cobertura; 28 días para clics del TOP 20 (**≥ 25
continúa, ≥ 100 expande** a Queen, MJ y GNR con Top 10/15). El ingreso se reporta
como observación, sin umbral estable con < 1.000 impresiones/mes. Las playlists
de shorts y `/videoclip/` quedan fuera: no llevan anuncios y no son palanca de
AdSense.

## TOP The Beatles Songs (SPEC 32)

Línea base congelada (2026-11-16 → 2026-12-13): `/bands/the-beatles/` tuvo
2 páginas vistas y 2 sesiones en GA4, 0 impresiones y MXN 0 en AdSense; GSC
registró 17 impresiones, 0 clics, CTR 0 % y posición 12,4. Las fichas de The
Beatles sumaron 16 páginas vistas en `/read/the-beatles/*`. La página nueva parte
de 0.

La página `/top-the-beatles-songs/` lleva **3 bloques manuales** con slots
existentes y ningún bloque antes del primer vídeo:

- `SLOT_HOME` (display `auto`, 250 px) después del vídeo 6.
- `SLOT_IN_FEED` (`fluid` con `layoutKey`, 320 px) después del vídeo 18.
- `SLOT_MULTIPLEX` (`autorelaxed`, 360 px) al cierre.

`/bands/the-beatles/` conserva su único display de cierre; la sección compacta
de 5 miniaturas no añade anuncios. Se reutilizan `video_play` y
`short_to_story` con `location=top_beatles_songs`, sin eventos nuevos.

Lectura: 14 días para mecanismo y 28 días para decisión. Con 2 sesiones/28 días
en la página de banda, la lectura es observacional: mantener si hay ≥ 1 clic a
artículo y guardarraíles verdes; expandir a otras bandas solo con ≥ 10 sesiones
en la página y ≥ 3 clics a artículos. Si hay 0 sesiones, la página se mantiene
como contenido y la siguiente palanca es distribuir el enlace desde YouTube
(fuera de esta spec). El ingreso se reporta como observación.

## Crecimiento orgánico, fill y reubicación condicionada (SPEC 33)

La lectura consolidada al 2026-12-16 fija el fill en **31,5 %** (53
`ad_impression` / 168 `ad_slot_view`, 2026-12-12 → 15), por encima del corte
parcial del 15 dic (42/140 = 0,30). La línea base y la regla de lectura «sin
centro de datos» (excluir `localhost`/`127.0.0.1`, `/admin/*`, Singapur y
China) están en
[../medicion/04-adsense-ga4-y-trafico-interno.md](../medicion/04-adsense-ga4-y-trafico-interno.md).
No se fija un umbral de fill inventado. GA4 confirma la serie de este sitio
(2026-12-02 → 15: 122 impresiones, 0 clics y MXN 1,537951; fill 31,5 %), pero
`requests` y `matched` no están en la Data API de GA4 y la UI de AdSense mezcla
dos sitios de la cuenta. La lectura del 2026-12-16 (informe Sites) da 417
solicitudes, 98 coincidentes, 23,50 % de cobertura, 96 impresiones, 0 clics y
MXN 0,87; la lectura del **2026-12-28 vía `sbs-adsense`** (dominio aislado,
21–27 dic) da 267 solicitudes / 72 coincidentes (26,97 %) / 68 impresiones /
0 clics / MXN 0,74 / 74,63 % visibilidad, con desglose por unidad en
`docs/medicion/04`. Gate en **rama B** (se pide, pero fill 31,5 %
y el bloque de cierre de álbumes/bandas tiene `ad_slot_view` casi nulo,
10/168). La Fase 2 queda habilitada, pendiente de autorización y despliegue.

- **Sin densidad nueva:** no se añaden bloques en home ni `/read/*`, ni Auto
  Ads, anclas, sticky o CMP propia.
- **Fase 2 ejecutada (2026-12-16):** el gate del 2026-12-16 (Sites,
  `storiesbehindsongs.com`: 417 solicitudes, 98 coincidentes, 96 impresiones,
  0 clics, MXN 0,87; fill GA4 31,5 %) cae en **rama B**, con `ad_slot_view`
  casi nulo en el bloque de cierre de álbumes/bandas (10 de 168 eventos del
  12–15 dic). Se movió el único `AdSlot` a in-content —después de `AlbumShelf`
  en bandas y de «About the album» en álbumes—, mismo slot `SLOT_HOME`,
  `minHeight="250px"`, carga diferida y un bloque por página; desplegado en
  `main` (commit `7007983`). Verificado en producción: 1 `<ins>` en cada
  álbum/banda, 0 en `/about/` y `/search/`, sin cambios en home (3) ni ficha
  (4). Mecanismo a 14 días: `ad_slot_view`, `publisherAdImpressions`, CLS, LCP
  y engagement.
- **Medición de rendimiento (2026-12-16):** CLS 0,003 en el álbum y la banda
  (pasa ≤ 0,05). LCP medido con Lighthouse móvil simulado supera 2,5 s en el
  álbum (mediana 5.376 ms con 2 corridas válidas; una falló por error de
  Chrome) y en la banda (mediana 2.531 ms), y la ruta `/read/.../patience/`
  —no tocada por la Fase 2— también falla (LCP 5.806 ms, CLS 0,095); el fallo
  de LCP/CLS es del sitio/entorno de medición y no se atribuye a la
  reubicación, pero el guardarraíl LCP ≤ 2,5 s no queda en verde. Lectura de
  campo/CrUX (PSI móvil, 2026-12-28): «No hay datos» en álbum, banda y
  `patience`. Re-medición de producción el 2026-12-28 (`npm run perf:audit`):
  el control `patience` también incumple (Performance 46, LCP 5.890 ms, TBT
  3.575 ms, CLS 0,095, 59 peticiones; home interrumpida por timeout de
  DevTools), lo que refuerza que el fallo no es imputable a la reubicación.
  **Decisión (2026-12-28, decisión del usuario): mantener la Fase 2 con
  waiver** del umbral absoluto LCP ≤ 2,5 s, con guardarraíl relativo local +
  CLS ≤ 0,05 desde el 2027-01-14, reversión si empeora o si CrUX muestra
  LCP > 2,5 s atribuible, y revisión cuando haya CrUX o el 2027-03-18.
- **Ingreso como observación:** el run-rate es ~MXN 3,3–3,6/mes en la ventana
  de la SPEC 33 (lectura 2026-12-18: ~MXN 3,8–3,9/mes); la palanca es el CTR
  no-home (SPEC 33), no exprimir el layout.

## Lectura y estrategia 2026-12-18 (SPEC 34)

Lectura con los MCP de GA4/GSC (GA4 y vínculo AdSense hasta 2026-12-17; GSC
hasta 2026-12-16). El detalle, las consultas reproducibles y los cortes brutos
están en
[../medicion/04-adsense-ga4-y-trafico-interno.md](../medicion/04-adsense-ga4-y-trafico-interno.md)
y en [`specs/34-ingresos-adsense-ctr-fill-distribucion.md`](../../specs/34-ingresos-adsense-ctr-fill-distribucion.md).

| Dato | Valor (7–17 dic; fill 12–17 dic) |
| --- | ---: |
| Sesiones limpias (sin Singapur/China) | 232 |
| Páginas vistas limpias | 458 |
| Sesiones con interacción | 148 (63,8 %) |
| Organic Search limpio | 106 sesiones / 222 PV / MXN 1,378 |
| Direct limpio | 111 sesiones / 184 PV / 2 impresiones / MXN 0,008 |
| Impresiones AdSense | **115** |
| Clics AdSense | 0 |
| Ingreso AdSense | **MXN 1,408** bruto (MXN 1,400 limpio) |
| eCPM implícito / RPM por 1.000 PV (bruto) | MXN 12,24 / MXN 2,55 (limpio: 12,39 / 3,06) |
| 28 días GA4/AdSense (20 nov–17 dic) | 138 impresiones / 0 clics / MXN 1,8186 |
| Fill visible (`ad_impression ÷ ad_slot_view`) | **32,7 % (69/211)**; base SPEC 33: 31,5 % (53/168, 12–15 dic) |
| Run-rate mensual | ~MXN 3,8–3,9/mes |

- **Geografía:** EE. UU. orgánico concentra **76 % del ingreso** (53 impresiones,
  MXN 1,059, eCPM ~MXN 20); Reino Unido ~9 % (13 impresiones, MXN 0,126). El
  directo limpio casi no monetiza (2 impresiones en 11 días).
- **Secciones:** la home suma 197 PV brutos (36 %) y 43 impresiones (fill 45 %);
  `/read/*` sigue siendo la mayor sección por impresiones e ingreso por página.
  Álbumes y bandas reciben 8.539 impresiones GSC en 28 días pero apenas generan
  PV, clics ni impresiones; el `AdSlot` in-content del 16 dic no tiene lectura.
- **Páginas con fill 0 y `ad_slot_view` > 0 (12–17 dic):** `polly` 0/9,
  `yesterday` 0/7, `smooth-criminal` 0/2, `dont-stop-me-now` 0/4,
  `top-the-beatles-songs` 0/6, `appetite-for-destruction` 0/2,
  `/bands/the-beatles/` 0/2.
- **Ecuación de ingreso:** `Ingreso = PV × (impresiones / PV) × eCPM / 1000`.
  Con el RPM bruto actual (~MXN 2,55/1.000 PV), MXN 1.000/mes exige ~390.000
  PV/mes; incluso con RPM 6×, ~65.000 PV/mes. Hoy hay ~1.500 PV brutos/mes
  (~1.250 limpios). Por eso la palanca primaria es el **CTR no-home (0,287 %)**,
  la segunda el **fill/RPM sin más densidad** y la tercera la **distribución**
  (YouTube SPEC 25, push SPEC 26, páginas TOP según gate de SPEC 30).
- **Decisiones:** se mantienen CMP publicada y NPA apagado por defecto; Auto Ads,
  anclas y sticky siguen fuera; no se añaden bloques en home ni `/read/*`; la
  auditoría por unidad (`requests`/`matched` de la UI) precede a cualquier cambio
  de formato o `layoutKey`. **Los cambios de unidades en páginas con ventana
  activa esperan a la lectura del 13 ene (SPEC 33) o a dispensa explícita con
  ventana propia**; un cambio por ventana, con lectura a 14/28 días y reversión
  si CLS > 0,05, LCP > 2,5 s o cae el engagement. Un tamaño fijo del sidebar
  requiere extender `AdSlot` y sus pruebas; el colapso de huecos `unfilled` se
  descarta si provoca CLS. La campaña push solo se plantea con SPEC 26 verificada
  y ≥3 suscripciones activas. El ancla inferior (experimento #4) sigue en backlog
  y no se aprueba.
- **Límite:** 0 clics sobre 138 impresiones no es concluyente; la línea base de
  la SPEC 33 (31,5 %) no se sobrescribe, se compara contra ella.
- **Auditoría de fill 2026-12-18 (Fase 1, sin cambios de anuncios):** sitio
  limpio (`storiesbehindsongs.com`) 12–17 dic = **69/200 = 34,5 %** (la línea
  base congelada 69/211 = 32,7 % incluye 11 `ad_slot_view` de `localhost` del
  14 dic: `/top-the-beatles-songs/` 6, `/` 2, `come-together` 2 y
  `/videos/the-beatles/yesterday/` 1). Fill por sección: home 49/23 = 46,9 %;
  `/read/*` 134/41 = 30,6 %; `/albums/*` 7/3 = 42,9 % (muestra mínima);
  `/bands/*` 8/2 = 25,0 %. **16 páginas generan las 69 impresiones; 34 tienen
  `ad_slot_view` y 0 impresión y 16 con `AdSlot` tienen PV y 0 vista.** No se
  pudo desglosar por bloque/formato porque `ad_slot`/`ad_format`/`ad_layout`
  no estaban registrados como dimensiones personalizadas en GA4 (`customEvent:
  ad_slot` daba 400) y faltaba la lectura de `requests`/`matched` de AdSense;
  **ambas cosas quedaron resueltas el 2026-12-28** (dimensiones validadas con
  valores desde el 2026-12-23; `sbs-adsense`: 21–27 dic, 267 solicitudes / 72
  coincidentes / 68 impresiones / MXN 0,74 / 74,63 % visibilidad). Candidatos
  propuestos para después del 13 ene (un cambio por
  ventana): sidebar de escritorio y su formato/tamaño (requiere extender
  `AdSlot` con pruebas), validez del `layoutKey` in-feed y separar la unidad
  display `SLOT_HOME` reutilizada en seis familias; **el colapso de `unfilled`
  queda descartado por ahora** por riesgo de CLS. Detalle en
  [`../medicion/06-auditoria-fill-unidad-2026-12-18.md`](../medicion/06-auditoria-fill-unidad-2026-12-18.md).

## Lectura y estrategia 2026-12-21 (SPEC 35 — enfoque mixto C)

Lectura base con GA4/AdSense hasta el 2026-12-20, GSC hasta el 2026-12-19 y
YouTube hasta el 2026-12-18. El detalle, las consultas y la cadencia semanal
están en
[`../medicion/04-adsense-ga4-y-trafico-interno.md`](../medicion/04-adsense-ga4-y-trafico-interno.md);
el triage de GSC, en
[`../medicion/07-triage-gsc-2026-12-21.md`](../medicion/07-triage-gsc-2026-12-21.md).

| Dato | Fin de semana 19–20 dic | Semana 14–20 dic | Referencia 7–13 dic |
| --- | ---: | ---: | ---: |
| Sesiones brutas / limpias | 45 / 35 | 182 / 144 | 229 / — |
| Páginas vistas brutas / limpias | 57 / 47 | 279 / 241 | 392 / — |
| Con interacción (limpio) | 17 (48,6 %) | 82 | — |
| Impresiones AdSense | 19 | **78** | 68 |
| Clics AdSense | 0 | 0 | 0 |
| Ingreso | MXN 0,06735 | **MXN 0,6908** | MXN 0,9288 |
| eCPM implícito | MXN 3,55 | MXN 8,86 | MXN 13,66 |
| `ad_slot_view` / fill | 38 / 50,0 % | **199 / 39,2 %** | — |
| GSC clics / impresiones | — | 41 / 9.336 (14–19) | 68 / 17.834 |

- **El fill sube, el ingreso no.** El fill limpio semanal pasa de 34,5 % (12–17
  dic) a **39,2 % (78/199)** y el fin de semana marca 50,0 % (19/38) frente a
  28,6 % del fin de semana previo; las impresiones suben 14,7 %, pero el ingreso
  cae 25,6 % por mezcla geográfica/eCPM. En limpio, Organic Search aporta 63
  impresiones y MXN 0,6628 (96 % del ingreso semanal); Direct 11 impresiones y
  MXN 0,0187. El 19 dic una sesión de Italia generó 9 de las 14 impresiones del
  día con eCPM ~MXN 1,6.
- **Cero clics no es concluyente:** 0 clics sobre 19 impresiones del fin de
  semana, 78 de la semana y 169 en 28 días (23 nov–20 dic: MXN 2,0305, ventana
  nueva que no sobrescribe la base de SPEC 34).
- **Enfoque mixto (C):** (1) Carril inmediato 21–23 dic: cerrar medición y
  triage GSC, sin tocar anuncios ni páginas en ventana activa; (2) Carril
  principal: tráfico cualificado y distribución (Fase 2 de CTR de SPEC 34 en
  sus ventanas y piloto UTM de YouTube de SPEC 25), midiendo hasta
  impresiones/ingreso; (3) Carril de unidades desde **2027-01-14**, tras la
  lectura del 13 ene: un cambio por ventana (validar `layoutKey` in-feed →
  sidebar con tamaño fijo → separar `SLOT_HOME` → revisar páginas con 0
  impresión), sin crear unidades/variables ni bloques nuevos sin aprobación
  explícita; (4) cadencia semanal documentada.
- **Capacidad lista:** `AdSlot` admite `width`/`height` opcionales para un
  tamaño fijo con reserva exacta y `data-full-width-responsive="false"`
  (`src/lib/ad-slot.ts` + tests). No se ha activado en ninguna página ni unidad;
  el gate del 13 ene decidirá si se usa. El colapso de `unfilled` sigue
  descartado por ahora por CLS y el ancla inferior sigue fuera de alcance.
- **Guardarraíl de LCP desde el 2027-01-14:** relativo al mismo entorno
  (`npm run perf:audit` antes/después, mediana de 3, contra línea base local de
  la misma plantilla; tolerancia máxima del mayor entre +10 % o +100 ms) más
  CLS ≤0,05 absoluto. El umbral absoluto de 2,5 s se evalúa con campo/CrUX
  cuando exista; para la Fase 2 de SPEC 33 la decisión del 2026-12-28 es
  mantener con waiver del umbral absoluto (sin datos de campo; el control no
  tocado también incumple en producción).
- **Lecturas cerradas el 2026-12-28:** las dimensiones de evento
  `ad_slot`/`ad_format`/`ad_layout` en GA4 quedaron registradas y validadas
  (valores desde el 2026-12-23; se leen en `ad_slot_view`),
  `internal_dev_loopback` está **Activo** (reportado por el usuario) y la
  lectura de AdSense (`requests`/`matched`/impresiones/clics/ingreso/
  visibilidad, también por unidad) se hizo con `sbs-adsense`: 21–27 dic, 267
  solicitudes / 72 coincidentes / 68 impresiones / 0 clics / MXN 0,74 /
  74,63 % visibilidad. No quedan pendientes manuales de UI en este bloque; las
  cifras del vínculo AdSense–GA4 y de la API de AdSense no se mezclan.
- **SPEC 33 y SPEC 34 siguen abiertas:** SPEC 35 coordina y mide, no las
  reemplaza ni las archiva. Detalle en la
  [SPEC 35](../../specs/35-ingresos-adsense-estrategia-enfoque-mixto.md).

## Riesgos

- **Sobre-monetización:** más bloques pueden subir el ingreso hoy y reducir
  sesiones orgánicas mañana. Se detecta con engagement rate y páginas/sesión.
- **Bloqueo de AdSense:** tráfico sin consentimiento o contenido dudoso puede
  limitar la cuenta. La cuenta es el activo; el RPM es secundario.
- **Dependencia de una sola fuente:** AdSense es hoy el 100 % del ingreso. La
  fuente de la verdad debe evaluar afiliados o productos propios a mediano plazo.
