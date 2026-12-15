# SPEC 31 — Ingresos de AdSense: fill medible, CMP y huecos de inventario

> **Estado:** Implementada y desplegada en producción (2026-12-11). Fase 0 manual cerrada (2026-12-15). Pendiente: lecturas a 7/14/28 días y aplicación del gate.
> **Depende de:** SPEC 29 (colocación y línea base semanal), SPEC 30 (CTR de búsqueda), SPEC 22 (`AdSlot`, carga diferida, Auto Ads apagado), SPEC 09 y 22 (medición), SPEC 25 (tráfico).
> **Fecha:** 2026-12-11
> **Objetivo:** Demostrar con datos si AdSense está llenando el inventario que ya existe y cuánto ingreso se pierde por fill, por CMP y por páginas sin bloque. **No se promete ingreso:** con el tráfico actual esta spec mueve el resultado de ~4 a ~7–15 MXN/mes. Se compra certeza para no invertir en densidad sobre un inventario que no se vende.

## Resumen para decidir en 30 segundos

1. Ayer el sitio hizo **0,220608 MXN** con **10 impresiones, 0 clics y 37 páginas vistas**. No es un problema de formato: es el tamaño del negocio.
2. Los bloques **sí piden anuncio y las sesiones reales sí reciben anuncios**: entre el 3 y el 10 de diciembre hubo 51 impresiones en 7 días, con un máximo de **0,50 impresiones por página vista** el 6 de diciembre. El `unfilled` que se vio en la prueba automatizada no describe al usuario real.
3. El ingreso actual (≈4 MXN/mes como extrapolación de la mejor semana de la historia) equivale a **MXN 0,49 por cada 1.000 impresiones de búsqueda**, y la mayor parte de la oportunidad se pierde antes del anuncio: la media real de búsqueda es **290 impresiones diarias** (2.740 fue el pico del 9 de diciembre) y produce ~2 clics diarios. Por eso esta spec **se detiene a sí misma** si el fill no aparece: el trabajo caro es el tráfico y está en las SPEC 18, 25 y 30.

## Por qué existe esta spec

### El día reportado (GA4, 2026-12-10, TZ CDMX)

| Dato | Valor |
| --- | ---: |
| Sesiones / usuarios | 26 / 26 |
| Páginas vistas | 37 |
| Impresiones AdSense | 10 |
| Clics AdSense | 0 |
| Ingreso | **MXN 0,220608** |
| eCPM implícito | MXN 22,06 |
| RPM por página vista | MXN 5,96 |

Por país, ese mismo día (tabla completa; el grilling del 2026-12-11 corrigió la versión anterior, que solo listaba cuatro países y sumaba 17 de las 26 sesiones):

| País | Sesiones | Páginas vistas | Impresiones | Ingreso | Engagement |
| --- | ---: | ---: | ---: | ---: | ---: |
| Singapur | 7 | 7 | 0 | 0 | 0 % |
| Estados Unidos | 6 | 6 | 5 | MXN 0,093490 | 50 % |
| Israel | 2 | 2 | 2 | MXN 0,116008 | 50 % |
| México | 2 | 11 | 0 | 0 | 100 % |
| Reino Unido | 2 | 3 | 3 | MXN 0,011095 | — |
| Filipinas | 2 | 3 | 0 | 0 | — |
| Colombia, Dinamarca, India, Noruega, Rusia, Zambia | 1 c/u | 0–1 c/u | 0 | 0 | — |

Dos de las 26 sesiones (Israel) generaron el 53 % del ingreso; México, con 11 páginas vistas, no generó ni una impresión.

### La semana comparable (2026-12-04 → 2026-12-10)

| Dato | Valor |
| --- | ---: |
| Sesiones / usuarios | 214 / 187 |
| Páginas vistas | 364 |
| Impresiones | 51 |
| Clics | 0 |
| Ingreso | MXN 0,959328 |
| Impresiones por página vista | **0,140** |
| eCPM | MXN 18,81 |
| RPM por página vista | MXN 2,64 |
| `ad_impression` (evento del vínculo) | 51 |
| `scroll` (umbral 90 %) | 55 |
| `ad_click` | 0 |

La línea base congelada de la SPEC 29 (2026-12-02 → 2026-12-08) fue 485 páginas vistas, 39 impresiones y **0,080 imp/pv**. La SPEC 29 ya está en producción (commit del 2026-12-10), así que la subida a 0,140 **no se le puede atribuir**: son 51 impresiones contra 39 en ventanas distintas y con ruido diario grande.

**El ingreso de la semana son dos días.** El 6 de diciembre aportó MXN 0,3581 (37 %) y el 10 de diciembre MXN 0,2206 (23 %). El total de 90 días de la propiedad es **MXN 0,9864**, es decir, toda la historia de AdSense cabe en esta semana. «≈4 MXN/mes» es una extrapolación del mejor tramo observado, no un run-rate.

Impresiones diarias (GA4), que son la serie que el grilling añadió:

| Día | Páginas vistas | Impresiones | Imp/pv |
| --- | ---: | ---: | ---: |
| 3 dic | 148 | 1 | 0,007 |
| 4 dic | 44 | 3 | 0,068 |
| 5 dic | 19 | 0 | 0 |
| 6 dic | 32 | **16** | **0,500** |
| 7 dic | 94 | 10 | 0,106 |
| 8 dic | 87 | 6 | 0,069 |
| 9 dic | 51 | 6 | 0,118 |
| 10 dic | 37 | 10 | 0,270 |

### La prueba de fill en producción (2026-12-11)

Se cargaron páginas reales en Chromium y se recorrieron hasta el final. Inventario servido en HTML:

| Página | `data-ad-slot` servidos |
| --- | ---: |
| `/` | 3 |
| `/read/nirvana/polly/` | 4 |
| `/bands/nirvana/` | 1 |
| `/leer/michael-jackson/i-just-cant-stop-loving-you/` | 4 |
| `/es/` | 3 |
| `/tags/based-on-real-events/` | **0** |
| `/videos/pearl-jam/yellow-ledbetter/` | **0** |
| `/albums/michael-jackson/thriller/` | 1 |

Resultado tras hacer scroll completo en `/read/nirvana/polly/`:

| Bloque | Formato | Estado | iframe |
| --- | --- | --- | --- |
| In-article (2.º párrafo) | `fluid` / `in-article` | `unfill-optimized` | ninguno (248 px reservados) |
| In-article (6.º párrafo) | `fluid` / `in-article` | `unfill-optimized` | ninguno (248 px reservados) |
| Multiplex | `autorelaxed` | `unfilled` | 717 × 0 |
| Sidebar | `auto` 320×250 | sin estado, sin iframe | ninguno |
| Bloque de nivel de página | — | `unfilled` | 0 × 0 |

Rastro de red: **sí hay peticiones**. Se ven dos `pagead2.googlesyndication.com/pagead/ping?e=1`, una petición multiplex `slotname=7533649128&format=717x430` y dos in-article de 669×280 en `prev_fmts`. Es decir: **el bloque se monta, el push ocurre, el tamaño es válido y AdSense devuelve hueco.**

Limitaciones de esta prueba, que la fase 0 debe cubrir:

- Sale de un Chromium automatizado con IP de datacenter; AdSense puede estar negando el anuncio por ese perfil y no por el sitio. **Los datos de usuarios reales ya apuntan a eso**: el 6 de diciembre hubo 16 impresiones en 32 páginas vistas.
- No hay sesión con CMP ni consentimiento, ni cookies de un usuario real.
- La consola muestra un warning reproducible: **`AdSense head tag doesn't support data-nscript attribute`**. Lo provoca `next/script` (`strategy="afterInteractive"` monta el tag en el `<body>` y le pone `data-nscript`). No se afirma que sea la causa del `unfilled`, pero es una desalineación real con lo que AdSense espera.
- Aparece un quinto `<ins class="adsbygoogle">` **sin `data-ad-slot`** y una petición de nivel de página (`adk=1812271804&format=0x0`), que es el patrón de un formato automático (ancla o similar). La SPEC 22 apagó Auto Ads y las anclas el 2026-12-07: **hay que confirmar en la interfaz que no quedó un formato automático activo**. El grilling lo eleva a bloqueante: `/tags/*` recibió 2 impresiones en 28 días **sin ningún bloque manual**, así que el formato residual está sirviendo de verdad.

### El denominador está sucio

29 días (2026-11-12 → 2026-12-10; el grilling corrigió la etiqueta, que decía «28 días»): 562 sesiones y 891 páginas vistas, pero el tráfico real es mucho menor.

| País / dispositivo | Sesiones | Páginas vistas | Impresiones | Ingreso | Imp/pv | eCPM |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Singapur / desktop | 213 | 212 | 0 | 0 | 0 | — |
| México / desktop | 59 | 309 | 1 | MXN 0,004450 | 0,003 | MXN 4,45 |
| EE. UU. / desktop | 39 | 43 | 4 | MXN 0,045705 | 0,093 | MXN 11,43 |
| México / móvil | 35 | 73 | 4 | MXN 0,019553 | 0,055 | MXN 4,89 |
| China / desktop | 34 | 33 | 0 | 0 | 0 | — |
| EE. UU. / móvil | 18 | 29 | 15 | MXN 0,531953 | 0,517 | MXN 35,46 |

- **Singapur son crawlers:** 213 sesiones, una página vista cada una, 103 URLs distintas recorridas una por una, 0 s de duración y 0 % de engagement. No generan impresión y contaminan cualquier ratio global.
- **México desktop es navegación propia o de desarrollo:** 309 páginas vistas y 1 impresión en 29 días. Si no se filtra, el ingreso por página vista se hunde.
- **EE. UU. vale 2,6–7,3× más por impresión:** móvil US a MXN 35,46 de eCPM contra MXN 4,89 de México móvil. La geografía, no el formato, explica la mayor parte del RPM.
- **Búsqueda orgánica = 94 % del ingreso** (MXN 0,925642 de MXN 0,986378) con 21 % de las páginas vistas y 0,255 imp/pv. Directo son 445 sesiones, 639 páginas vistas, 1 impresión y 0,010156 MXN: tráfico que no monetiza y que en su mayoría es bot o interno.
- **La home es el motor de ingreso:** 297 páginas vistas (34 % del total en 28 días), **32 impresiones (58 %) y MXN 0,4219 (43 % del ingreso)**. `/read/*` suma 336 páginas vistas y 21 impresiones (0,063 imp/pv). El grilling deja la densidad de la home fuera de esta entrega, pero la lectura debe nombrarla: el dinero no está donde la spec mira.

### Lo que dice Search Console (y por qué importa para el ingreso)

| Ventana | Impresiones | Clics | CTR | Posición |
| --- | ---: | ---: | ---: | ---: |
| 90 días (2026-09-12 → 2026-12-09) | 9.852 | 97 | 0,98 % | 12,1 |
| 30 días (2026-11-11 → 2026-12-09) | 8.399 | 56 | 0,67 % | 10,3 |
| 12 sep – 5 dic (85 días) | **3.104** | **63** | **2,03 %** | ~19 |
| 6–9 dic | **6.748** | 34 | **0,50 %** | 8,5–9,0 |

Los datos de GSC terminan el **2026-12-09** (rezago de dos días); la ventana «hasta el 10» que usaba el borrador no existe todavía.

**El sitio no tiene un problema de CTR del 0,5 %.** Tiene dos regímenes:

1. **Antes del 6 de diciembre:** ~110 impresiones diarias de long tail, posición ~19 y **2,03 % de CTR**.
2. **Del 6 al 9 de diciembre:** Google empieza a mostrar el sitio en posición ~8,6 con **1.376–2.740 impresiones diarias** y el CTR cae a 0,50 %. Son impresiones nuevas, más amplias y de menor intención.

El borrador tomaba el 0,5 % como estado permanente y el 2 % como objetivo transferible. **No hay evidencia de que el 2 % se traslade al volumen nuevo**, y de ahí salía el «multiplicador real». La media real es **290 impresiones diarias en 30 días** (110 en 90 días); 2.740 es el pico de un solo día.

Recalculo del multiplicador:

| Base | 1 punto de CTR | 0,5 % → 2 % |
| --- | ---: | ---: |
| Pico (2.740/día) | 27 clics/día | **41 clics/día** |
| Media 30 días (290/día) | 2,9 clics/día | 4,4 clics/día |

La conclusión de fondo se mantiene: **el tráfico es el multiplicador**. Lo que cambia es el tamaño: con la media actual, subir el CTR no produce 55 clics diarios, produce 4.

El pico sí movió sesiones orgánicas: GA4 pasa de 2–3 sesiones orgánicas diarias a 7, 13, 10, 16 y 10 entre el 6 y el 10 de diciembre. Es la señal más valiosa del periodo y es de cuatro días; la spec la trata como observación, no como línea base.

Cinco páginas concentran 3.732 impresiones y 13 clics en 30 días (patience 949/4, smooth-criminal 988/1, we-are-the-world 807/1, another-one-bites-the-dust 572/2, polly 416/5). La home, con 414 impresiones y 30 clics (7,25 % de CTR), no aparece en esa lista y es la página que mejor convierte.

### Dónde se pierde el ingreso hoy

1. **Fill:** la prueba automatizada devuelve `unfilled`, pero las sesiones reales sí reciben anuncios con una ratio errática (0 a 0,50 imp/pv). Falta saber si el hueco es de demanda, de cuenta o de visibilidad.
2. **CMP y mercados de mayor CPM:** Reino Unido aporta 630 impresiones de búsqueda en 30 días (7,5 % del total) y ya recibe anuncios: 17 sesiones, 22 páginas vistas, **9 impresiones y MXN 0,0765 en 29 días**. La afirmación «si no está publicada, ese tráfico no recibe anuncios» es falsa con estos datos: o la CMP está publicada, o el tráfico recibe NPA. El upside europeo es menor de lo que sugería el borrador.
3. **Inventario sin bloque:** `/tags/*` y `/videos/*` valen poco pero no cero. En 28 días: tags **35 páginas vistas y 2 impresiones** (sin bloque manual), videos y videoclip **12 páginas vistas y 0 impresiones**. El borrador decía 13 y 5.
4. **Loader desalineado:** el tag no va en el `<head>` y arrastra `data-nscript`; la consola lo dice en cada carga.
5. **Tráfico:** 56 clics orgánicos en 30 días. Ninguna colocación convierte 56 clics en un ingreso relevante.

## Cotejo del grilling (2026-12-11)

Consultas ejecutadas contra GA4 `443516093` (America/Mexico_City, MXN) y GSC `https://storiesbehindsongs.com/`. Todo lo que sigue es reproducible con las consultas de la sección de medición.

| Afirmación del borrador | Dato real | Veredicto |
| --- | --- | --- |
| 28 días = 562 sesiones / 891 pv | Es una ventana de 29 días (12 nov–10 dic); en 28 días son 541 / 870 | Etiqueta corregida |
| ~2.700 impresiones diarias | Pico de 2.740 el 9 dic; media 290/día (30 d) y 110/día (90 d) | **Corregido** |
| CTR 0,5 % como estado | 2,03 % antes del pico; 0,50 % solo del 6 al 9 dic | **Corregido** |
| 1 punto de CTR = 27 clics/día | Cierto solo en el pico; 2,9/día con la media | **Corregido** |
| 0,5 % → 2 % = 55 clics/día | 41 clics/día incluso en el pico | **Corregido** |
| AdSense responde `unfilled` | Cierto en Chromium automatizado; las sesiones reales reciben 51 impresiones en 7 días | **Matizado** |
| «Si la CMP no está publicada, UK no recibe anuncios» | UK ya recibió 9 impresiones y 0,0765 MXN | **Corregido** |
| Tags: 13 pv / videos: 5 pv | Tags 35 pv / videos 12 pv (28 d) | **Corregido** |
| Tabla por país del 10 dic | Sumaba 17 de 26 sesiones; faltaban UK (3 impresiones), Filipinas y seis países | Completada |
| Engagement base 28,47 % | 29,57 % (28 d); pv/sesión 1,61 | Actualizado |
| Impresiones semanales en `/read/*` ≈ 16 | 20 en la semana 4–10 dic | Actualizado |
| `adUnitExposure` como apoyo | 0 ms en toda la ventana con 51 impresiones | **No usar** |

## Qué se espera del cambio

Run-rate de lectura: 364 páginas vistas en 7 días ≈ 1.560/mes, 0,140 imp/pv y eCPM MXN 18,81. La tabla es la misma; lo que cambia es que el escenario «hoy» es la mejor semana de la historia, no la media.

| Escenario | Imp/pv | Impresiones/mes | Ingreso/mes |
| --- | ---: | ---: | ---: |
| Hoy | 0,140 | 218 | **MXN 4,10** |
| Fase 1 (loader + tags/videos + CMP) | 0,25 | 390 | MXN 7,30 |
| Techo con el tráfico actual | 0,50 | 780 | MXN 14,70 |
| SPEC 30 a 3× tráfico y 0,50 imp/pv | 0,50 | 2.340 | MXN 44,00 |
| 10× tráfico y 0,50 imp/pv | 0,50 | 7.800 | MXN 147,00 |

Lectura: **esta spec mueve ~4 → ~7–15 MXN/mes.** El salto a tres dígitos no está aquí; está en el CTR de búsqueda y en el contenido. Se documenta para que nadie confunda una mejora de 2× sobre 4 pesos con un modelo de negocio. La columna «impresiones/mes» supone 1.560 pv/mes; si el pico de búsqueda se sostiene, el volumen sube antes que el imp/pv, y el ingreso se lee como observación, no como promesa.

## Decisiones cerradas en el grilling

1. **El fill es la puerta, no el objetivo.** Si en los primeros 7 días no hay impresiones pese a haber bloques visibles, no se toca densidad ni formatos: se despliega solo `ad_slot_view` para medir, se escala la cuenta y la spec se cierra sin loader ni huecos nuevos.
2. **`ad_slot_view` se emite con visibilidad real, no con el `push`.** El `push` sigue siendo perezoso (200 px de margen) por rendimiento; el evento se emite desde un segundo observador con `threshold: 0.5` y sin margen. El denominador son bloques que una persona vio, no bloques montados.
3. **El gate tiene dos ramas por causa.** «No se pide» (cuenta, política, CMP, IVT) y «se pide y no se ve» (colocación, viewport, altura reservada) llevan a acciones opuestas. El umbral numérico se congela con el primer valor medido, no se inventa antes.
4. **La CMP se verifica y se publica, no se construye.** Es un paso manual en la interfaz; no se toca `AdSenseScript` ni se añade CMP propia. Con los datos de UK, la hipótesis de partida debe ser «probablemente ya está publicada o hay NPA».
5. **Loader sin `next/script`.** Se elimina `data-nscript` y el warning; no se promete que suba el fill.
6. **Huecos de inventario solo en `/tags/*` y `/videos/*`.** Un display de cierre con `SLOT_HOME`, 250 px. Nada de bloques nuevos en fichas: la SPEC 29 ya los puso. La home, con el 43 % del ingreso, queda para la fase 2 con el fill medido.
7. **Sin Auto Ads, anclas ni sticky en esta entrega.** Quedan como fase 2, con el fill ya medido.
8. **Lectura sin bots como regla, no como filtro de datos.** No se aplica un filtro de país en GA4 (rompería datos históricos); se excluye Singapur/China al leer y se activa el filtro de tráfico interno con la IP real.
9. **El ingreso se reporta, no se promete.** El KPI de la spec es fill y cobertura; el dinero es observación, igual que en la SPEC 29.

## Alcance

**Dentro:**

- `src/shared/analytics/AdSlot.tsx`: emitir `ad_slot_view` una sola vez por bloque, cuando el bloque es visible, con `ad_slot`, `ad_format`, `ad_layout` y `page_path`.
- `src/shared/analytics/AdSenseScript.tsx` + `src/app/layout.tsx`: cargar `adsbygoogle.js` con un `<script async>` plano (React 19 lo iza al `<head>`) y, si `NEXT_PUBLIC_ADSENSE_NPA=true`, el flag NPA en el mismo bloque. Eliminar `next/script` de esta ruta.
- `src/app/tags/[tag]/page.tsx` y `src/app/videos/[band]/[song]/page.tsx`: un `AdSlot` con `SLOT_HOME` al cierre del contenido.
- `docs/medicion/01-taxonomia-eventos.md`: `ad_slot_view` pasa de definido a implementado, con parámetros y fórmula de fill.
- `docs/medicion/04-adsense-ga4-y-trafico-interno.md`, `docs/estrategia/02-monetizacion-adsense.md`, `docs/README.md`, `CLAUDE.md` y `specs/TODO.md` al cerrar.
- Fase 0 manual: estado del sitio en AdSense, CMP, formatos automáticos residuales, fill en teléfono real, cobertura de peticiones y filtro interno de GA4.

**Fuera:**

- Auto Ads, anclas, viñetas y sticky móvil (fase 2).
- CMP propia, `ads.txt` (ya correcto: `google.com, pub-1429265610923949, DIRECT, f08c47fec0942fa0`) y cambios de cuenta.
- Unidades nuevas: se reutilizan `SLOT_HOME`, `SLOT_IN_ARTICLE`, `SLOT_SIDEBAR`, `SLOT_IN_FEED` y `SLOT_MULTIPLEX`.
- Densidad adicional en `/read/*`, home, bandas, álbumes y TOP 20.
- Metadatos, contenido, traducción, YouTube, push y redes (SPEC 18, 25, 30).
- Afiliados, donaciones, suscripciones o cualquier ingreso que no sea AdSense.
- Colapso de huecos sin fill y eventos distintos de `ad_slot_view`.

## Priorización

| # | Cambio | Impacto esperado | Esfuerzo | Riesgo | Fase |
| --- | --- | --- | --- | --- | --- |
| 1 | Fase 0: fill manual, cobertura de peticiones, estado de cuenta, CMP y formatos residuales | **Decide si el resto tiene sentido** | 0,5 día | Nulo | P0 |
| 2 | `ad_slot_view` por visibilidad + fórmula de fill | Alto: convierte el diagnóstico en dato | 0,5 día | Bajo | P0 |
| 3 | Loader plano sin `data-nscript` | Medio: alinea el tag y quita el warning | 0,5 día | Medio (regresión de carga) | P0 |
| 4 | CMP verificada/publicada (manual) | Bajo si ya está publicada; hoy UK ya monetiza | 0,5 día | Medio (consentimiento) | P1 |
| 5 | Display en `/tags/*` y `/videos/*` | Bajo hoy (47 pv/28 d); crece con el tráfico | 0,5 día | Bajo | P1 |
| 6 | Lectura a 7/14/28 días y decisión | Alto: cierra o abre la fase 2 | 0,5 día | Nulo | P0 |
| 7 | Ancla móvil / sticky | Medio si el fill es sano | 2 días | Alto (CLS/UX) | P2 |
| 8 | Tráfico orgánico (SPEC 18, 25, 30) | **Muy alto y lento** | Semanas | — | P1 |

## Diseño técnico

### 1. `ad_slot_view` en `AdSlot`

El `push` se mantiene perezoso: el bloque entra al viewport con 200 px de margen y solo entonces se pide el anuncio. El evento, en cambio, se emite desde un segundo observador que exige visibilidad real. Son dos señales distintas y la spec las separa a propósito.

```tsx
import { trackEvent } from "@/lib/analytics";

// Ref 1: la petición se hace una sola vez, cerca del viewport.
const pushObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      pushObserver.disconnect();
      pushOnce();
    }
  },
  { rootMargin: "200px 0px" },
);

// Ref 2: el evento cuenta lo que una persona vio de verdad.
const viewObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries.some(
      (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5,
    );
    if (!visible || viewedRef.current) return;

    viewedRef.current = true;
    viewObserver.disconnect();
    trackEvent("ad_slot_view", {
      ad_slot: slot,
      ad_format: format,
      ad_layout: layout ?? "none",
      page_path: window.location.pathname,
    });
  },
  { threshold: 0.5 },
);
```

Reglas:

- Si `IntersectionObserver` no existe, se emite igual que hoy (push y evento inmediatos).
- `page_path` sin query para no inflar cardinalidad.
- No se emite si falta `ADSENSE_CLIENT` o `slot` (el componente ya devuelve `null`).
- No se emite una segunda vez si el bloque sale y vuelve a entrar al viewport.
- **`ad_slot_view` no depende de que el `push` haya funcionado.** Si `adsbygoogle.js` está bloqueado, el bloque sigue siendo visible y debe contar en el denominador: ese es justamente el hueco que se quiere medir.

Consecuencia de medición: `impresiones por bloque visible = ad_impression ÷ ad_slot_view`. `ad_impression` lo inyecta el vínculo AdSense–GA4 y solo existe cuando hay anuncio servido; `ad_slot_view` cuenta bloques que una persona tuvo en pantalla. La diferencia es el hueco. Puede superar 1 cuando un bloque devuelve varios anuncios (multiplex, in-feed): al leerla, se acota a 1 y se anota el caso.

### 2. Loader sin `next/script`

`layout.tsx` monta hoy `<AdSenseScript />` al final del `<body>`; `AdSenseScript` usa `next/script` con `strategy="afterInteractive"`, lo que produce `data-nscript` y el warning de consola. Se sustituye por un tag plano:

```tsx
// src/shared/analytics/AdSenseScript.tsx
import { ADSENSE_CLIENT, ADSENSE_NPA } from "@/lib/analytics";

export function AdSenseScript() {
  if (!ADSENSE_CLIENT) return null;

  return (
    <>
      {ADSENSE_NPA ? (
        <script
          dangerouslySetInnerHTML={{
            __html: "(adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1;",
          }}
        />
      ) : null}
      <script
        async
        crossOrigin="anonymous"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      />
    </>
  );
}
```

Notas del grilling:

- **Next 16.3.5 / React 19.2.8 izan los `<script async>` al `<head>` por sí solos.** No hace falta declarar un `<head>` manual en el layout raíz; Next lo desaconseja y el Metadata API es el dueño de esa etiqueta.
- **`NonPersonalizedAdSense` ya resuelve media spec:** inyecta el script en un `useEffect` con el flag NPA fijado antes y sin `data-nscript`. Si el orden NPA/async se vuelve frágil con el izado de React, se conserva ese patrón en lugar de reescribirlo. Si no se usa, se elimina en la misma entrega.
- El flag NPA debe quedar fijado **antes** de que cualquier `AdSlot` haga `push`; si se mueve a un componente cliente que monta después de las fichas, deja de servir.

Verificación: el warning de consola desaparece, `performance.getEntriesByType("resource")` sigue mostrando `adsbygoogle.js` y la petición a `googleads.g.doubleclick.net` se mantiene. **Si el loader rompe CLS o retrasa el LCP, se revierte sin tocar el resto de la spec.**

### 3. Huecos de inventario

```tsx
// tags/[tag]/page.tsx y videos/[band]/[song]/page.tsx, al cierre del contenido
<AdSlot
  slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
  minHeight="250px"
  className="my-8"
/>
```

Condiciones:

- Nunca antes del primer contenido ni encima del reproductor.
- Un solo bloque por página; no se reutiliza `SLOT_MULTIPLEX` (es `autorelaxed` y no corresponde aquí).
- En `/videos/*` va debajo del `VideoFacade` y de las acciones, no dentro del hero.
- `/tags/*` y `/videos/*` ganan exactamente un `<ins>`; el resto de rutas no cambia.
- Antes de desplegar: confirmar que el formato automático residual está apagado. `/tags/*` ya recibe impresiones sin bloque manual (2 en 28 días); si sigue activo, el bloque nuevo se suma a un anuncio que nadie colocó.

### 4. Fase 0 manual (bloqueante)

En la interfaz de AdSense, anotar con fecha:

1. **Estado del sitio:** `Ready`, `Getting ready`, `Needs review` o `Limited ads`.
2. **Policy center:** incidencias abiertas o avisos de contenido reproducido.
3. **CMP:** si el mensaje europeo está publicado y si aplica a UK/EEE/CH. Punto de partida: UK ya monetiza, así que lo esperable es encontrarla publicada o con NPA.
4. **Formatos automáticos:** si queda activo el ancla o cualquier formato que explique el `<ins>` sin slot y las 2 impresiones de `/tags/*`.
5. **Cobertura de peticiones (nueva):** en AdSense, `requests`, `matched` e `impressions` de los últimos 7 días. Este es el fill autoritativo y el que separa «no se pide» de «no se ve».
6. **Fill real:** 5 URLs × 4 cargas = 20 cargas en un teléfono con datos móviles y ventana privada. Contar cargas con al menos un anuncio visible. Registrar `fill_manual = cargas con anuncio ÷ 20`.
7. **Tráfico interno:** crear el filtro con la IP real en GA4 y anotar la fecha de activación.

Las URLs del test: `/`, `/read/nirvana/polly/`, `/read/guns-n-roses/patience/`, `/bands/nirvana/` y `/es/`.

### Fase 0 manual cerrada (2026-12-15)

Cerrada con la cuenta `ca-pub-1429265610923949`:

| Punto | Resultado |
| --- | --- |
| Estado del sitio | **Ready** — «Tu sitio web está listo para mostrar anuncios». |
| Policy center | **Sin problemas.** |
| CMP | **Publicada**; verificada con sesión del EEE, `cmpId: 300`, aceptar y rechazar probados. Ya estaba publicada desde antes de la migración al sitio actual; su fecha es anterior a la ventana de fill y no la reinicia. |
| Formatos automáticos | **Auto Ads, ancla y sticky desactivados**; solo hay bloques manuales. Producción verificada: `/` 3 `<ins>`, `/read/nirvana/polly/` 4, `/tags/based-on-real-events/` 1, `/videos/pearl-jam/yellow-ledbetter/` 1, y `/about/`, `/search/` y `/favorites/` 0; todos con `data-ad-slot` y sin `data-nscript`. |
| Cobertura de peticiones (MCP GA4, vínculo AdSense–GA4) | Ventana cerrada 2026-12-08 → 2026-12-14: 195 sesiones, 347 páginas vistas, 77 impresiones, 0 clics, MXN 0,711599; **0,222 imp/pv** (línea base 2026-12-04 → 10: 0,140). Post-despliegue 2026-12-12 → 15: 77 sesiones, 121 páginas vistas, 42 impresiones, 0 clics, MXN 0,323835; `ad_slot_view` 140, `ad_impression` 42, **fill = 0,30**. `requests`/`matched` no los expone el MCP de GA4; se leen en la UI de AdSense. |
| `ad_slot_view` en producción | **Verificado:** 140 eventos del 12 al 15 de diciembre (41, 36, 62 y 1 por día) frente a 42 `ad_impression`. Ningún día con `ad_slot_view > 0` y `ad_impression = 0` tres días seguidos. |
| Fill manual real | 20 cargas (5 URLs × 4) en teléfono real, datos móviles y ventana privada. Cargas con al menos un anuncio visible: `/read/nirvana/polly/` 2; `/read/guns-n-roses/patience/` 3; `/bands/nirvana/` 1; `/es/` redirige a home y muestra 2. Reportadas 8 cargas con anuncio; **`fill_manual = 8/20 = 0,40`**. No se reportó un conteo separado para `/` (es el mismo home); si se contó aparte con 2 cargas, sería 10/20 = 0,50. |
| Filtro de tráfico interno GA4 | Pendiente de confirmar/aplicar si no se hizo antes; no bloquea la lectura de fill del 12–18 de diciembre. |

## Medición

### Línea base congelada (2026-12-11)

| Dato | Valor | Fuente |
| --- | --- | --- |
| Páginas vistas (7 días) | 364 | GA4 `screenPageViews` |
| Impresiones (7 días) | 51 | GA4 `publisherAdImpressions` |
| Impresiones/pv | 0,140 | cálculo |
| Ingreso (7 días) | MXN 0,959328 | GA4 `totalAdRevenue` |
| Ingreso (90 días) | MXN 0,9864 | GA4 `totalAdRevenue` |
| eCPM | MXN 18,81 | cálculo |
| Clics AdSense | 0 | GA4 `publisherAdClicks` |
| `ad_slot_view` | **no existe** | — |
| Impresiones por bloque visible | **desconocido** | fase 0 |
| Fill de peticiones (UI AdSense) | **desconocido** | fase 0 |
| `adUnitExposure` | 0 ms | **no usar** |
| Clics orgánicos (30 días) | 56 | GSC |
| Impresiones orgánicas (30 días) | 8.399 | GSC |
| CTR orgánico (30 días) | 0,67 % | GSC |
| CTR orgánico sin el pico (12 sep – 5 dic) | 2,03 % | GSC |
| Clics orgánicos en el pico (6–9 dic) | 34 con 6.748 impresiones | GSC |
| Engagement (28 días) | 29,57 % | GA4 |
| Páginas/sesión (28 días) | 1,61 | GA4 |

Consultas reproducibles (MCP `sbs-google-analytics`, propiedad `443516093`):

```text
# Base de ingreso y tráfico
run_report
  date_ranges: [{ start_date: "2026-12-04", end_date: "2026-12-10" }]
  dimensions: []
  metrics: ["sessions","screenPageViews","totalAdRevenue","publisherAdImpressions","publisherAdClicks"]

# Serie diaria de impresiones (la que refuta el "unfilled" general)
run_report
  date_ranges: [{ start_date: "2026-12-03", end_date: "2026-12-10" }]
  dimensions: ["date"]
  metrics: ["screenPageViews","publisherAdImpressions","totalAdRevenue"]

# Fill por evento (después de la fase 1)
run_report
  date_ranges: [{ start_date: "2026-12-12", end_date: "2026-12-18" }]
  dimensions: ["eventName"]
  metrics: ["eventCount","totalUsers"]

# Cobertura por página
run_report
  date_ranges: [{ start_date: "2026-12-12", end_date: "2026-12-25" }]
  dimensions: ["pagePath"]
  metrics: ["screenPageViews","publisherAdImpressions","totalAdRevenue"]

# Geografía y dispositivo (siempre excluyendo Singapur/China al leer)
run_report
  date_ranges: [{ start_date: "2026-12-12", end_date: "2026-12-25" }]
  dimensions: ["country","deviceCategory"]
  metrics: ["sessions","screenPageViews","publisherAdImpressions","totalAdRevenue"]
```

Búsqueda (MCP `sbs-search-console`, propiedad `https://storiesbehindsongs.com/`):

```text
query_search_analytics
  start_date: "2026-11-11"
  end_date: "2026-12-09"
  dimensions: []
```

Regla de ventana: GSC publica con ~2 días de rezago. La ventana «hasta hoy» no existe; se cierra en el último día con datos y se anota.

### KPIs

- **Principal:** `ad_impression ÷ ad_slot_view` (impresiones por bloque visible), a 7 días. No hay objetivo inventado: el primer valor medido define el gate. Se acompaña del fill de peticiones de la UI de AdSense, que es el que distingue causa.
- **Secundario:** cobertura `publisherAdImpressions ÷ screenPageViews` con denominador limpio (sin Singapur, China ni tráfico interno). El 0,35 del borrador se retira: exigía multiplicar por 2,5–5 las impresiones y el alcance de esta spec no lo produce. Se reporta la serie y se compara contra 0,140 (7 días) sin fijar umbral.
- **Secundario:** impresiones semanales en `/read/*` de **20** a ≥ 30, contando solo lectores humanos (la línea base real es 20, no 16).
- **Reportado, no objetivo:** ingreso, eCPM y RPM. Con < 1.000 impresiones/mes no son umbral estable, y toda la historia de 90 días cabe en 0,9864 MXN.
- **Guardarraíles:** CLS ≤ 0,05 y LCP ≤ 2,5 s en ficha (`npm run perf:audit`, mediana de 3); engagement ≥ 23,66 % y páginas/sesión ≥ 1,29 (20 % por debajo de 29,57 % y 1,61); 3 días seguidos con `ad_slot_view > 0` y `ad_impression = 0` dispara la revisión de cuenta.

### Gate de decisión

Se aplica a los 7 días posteriores a la fase 1, con `ad_slot_view` ya emitiendo. No hay umbral numérico previo: se leen las dos ramas por causa y el primer valor medido fija la referencia.

| Rama | Señal | Lectura | Acción |
| --- | --- | --- | --- |
| **A. No se pide** | `ad_slot_view > 0` y `ad_impression = 0` tres días seguidos, o `requests`/`matched` bajo en la UI de AdSense | Cuenta, política, CMP, IVT o bloqueo del script | **Parar.** No se toca densidad ni formatos. Se escala a AdSense (estado, limited ads, IVT, CMP) y se cierra la spec con el diagnóstico escrito. |
| **B. Se pide y no se ve** | Hay peticiones cubiertas, pero `ad_slot_view` es muy bajo respecto al tráfico, o las impresiones por bloque visible son marginales | Colocación, altura reservada, bloques bajo el pliegue | Mantener fase 1, mover o colapsar huecos, revisar la altura de 280 px, y no añadir bloques nuevos. |
| **C. Sano** | Impresiones por bloque visible estables y cobertura creciente | El inventario se vende; el límite es el tráfico | Abrir fase 2 (ancla móvil) y priorizar SPEC 30/18. |

Si el fill manual de la fase 0 es 0/20 **y** la UI muestra peticiones sin llenar, se aplica la rama A. Si el fill manual es 0/20 pero la UI muestra peticiones llenas, es un problema del test (IP, consentimiento, bloqueador) y se repite antes de decidir.

### Reglas de lectura

- 7 días para fill y mecanismo; 14 días para cobertura; 28 días para ingreso y decisión de fase 2.
- No se compara ingreso de 7 días con tráfico de 28 días (error que corrigió la SPEC 29).
- Siempre excluir Singapur y China, y el tráfico interno, al leer sesiones y engagement.
- No se cruza esta lectura con la de la SPEC 30: son mecanismos distintos y las ventanas se solapan.
- No se mezclan los dos regímenes de búsqueda: cualquier CTR se reporta con su posición media y su volumen, y el pico del 6–9 de diciembre se trata como observación hasta que GSC publique 14 días seguidos.
- Si la CMP se publica dentro de la ventana, se anota la fecha y no se mezcla con la lectura de fill.

## Criterios de aceptación

1. `ad_slot_view` se emite exactamente una vez por bloque y por página, **cuando el bloque es visible** (`threshold: 0.5`, sin margen), con `ad_slot`, `ad_format`, `ad_layout` y `page_path`; visible en GA4 Realtime al cargar una ficha y hacer scroll.
2. El evento se emite aunque el script de AdSense esté bloqueado, y no se emite si el bloque nunca entra al viewport.
3. `ad_impression ÷ ad_slot_view` es calculable con una consulta de `eventName` de 7 días.
4. El warning `AdSense head tag doesn't support data-nscript attribute` desaparece de la consola en `/` y en `/read/nirvana/polly/`.
5. `adsbygoogle.js` sigue cargando y la petición a `googleads.g.doubleclick.net` se mantiene después del cambio de loader.
6. `/tags/based-on-real-events/` y `/videos/pearl-jam/yellow-ledbetter/` sirven exactamente un `data-ad-slot`; ninguna otra ruta gana o pierde bloques.
7. `/about/`, `/search/` y `/favorites/` siguen sin bloques.
8. La fase 0 queda escrita con fecha: estado del sitio, CMP, formatos automáticos, `requests`/`matched`/`impressions`, `fill_manual` sobre 20 cargas y filtro interno activo.
9. `npm run lint`, `npx tsc --noEmit`, `npm test` y `npm run build` en verde.
10. `docs/medicion/01-taxonomia-eventos.md`, `docs/medicion/04-adsense-ga4-y-trafico-interno.md` y `docs/estrategia/02-monetizacion-adsense.md` reflejan `ad_slot_view`, la fórmula de fill y la línea base de 0,140.
11. El gate queda aplicado y documentado: con rama A la spec se cierra sin loader, sin huecos nuevos y sin fase 2, con la escalada escrita.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El `unfilled` era solo la IP de datacenter y el fill real es alto | Ya hay evidencia parcial (0,50 imp/pv el 6 dic); la fase 0 con teléfono y datos móviles decide antes de tocar nada. |
| El pico del 6–9 de diciembre no se sostiene y el «multiplicador» se desinfla | Se lee como observación; ninguna decisión de esta spec depende de las 2.740 impresiones diarias. |
| El loader en `<head>` retrasa el LCP o sube el CLS | Es un solo cambio, con presupuesto de CLS 0,05 y LCP 2,5 s; se revierte solo si falla. |
| `ad_slot_view` mide visibilidad y el gate queda por debajo de lo esperado | Se compara con el fill de peticiones de la UI; si divergen, la causa es la colocación, no la demanda. |
| `ad_slot_view` infla eventos y cuota | Un evento por bloque y por página, sin scroll ni polling; ~3–4 por página vista. |
| Publicar la CMP cambia el modo de consentimiento y el fill | Se anota la fecha; la lectura de fill se reinicia y no se mezcla. |
| `/tags/*` y `/videos/*` quedan con anuncios irrelevantes | Un solo display al cierre, nunca antes del contenido ni sobre el vídeo. |
| Queda un formato automático activo junto al bloque nuevo | Fase 0 punto 4: se confirma en la interfaz; si sigue activo, no se despliega el hueco nuevo. |
| El ingreso sigue en pesos y se interpreta como fracaso de la spec | El objetivo declarado es fill y cobertura; el techo está escrito en la tabla de escenarios. |
| Los bots siguen contaminando el denominador | Regla de lectura (excluir Singapur/China) + filtro interno; nunca se usa el ratio global como KPI. |
| Se solapa con la lectura de las SPEC 29 y 30 | Ventanas y mecanismos separados; se documenta la fecha de cada despliegue. |

## Plan de implementación

1. **Fase 0 — cuenta y fill manual (0,5 día, bloqueante).** Estado del sitio, CMP, formatos residuales, cobertura de peticiones, 20 cargas en teléfono y filtro interno. Escribir el resultado en este documento antes de escribir código.
2. **Fase 1 — medición (0,5 día).** `ad_slot_view` por visibilidad en `AdSlot`, actualizar la taxonomía y verificar en GA4 Realtime.
3. **Fase 1b — loader (0,5 día).** Tag plano sin `next/script`, comprobar warning y red; medir CLS/LCP.
4. **Fase 1c — huecos (0,5 día).** Display en `/tags/*` y `/videos/*`; verificar conteo de `<ins>` por ruta.
5. **Despliegue único y lectura (7, 14 y 28 días).** Impresiones por bloque visible, fill de peticiones, cobertura, ingreso, CLS y engagement.
6. **Gate.** Aplicar la tabla de dos ramas y escribir la conclusión con fecha.
7. **Cierre.** Actualizar documentos, archivar la spec en `specs/implementados/`, registrar el estado en `CLAUDE.md` y en `specs/TODO.md`.

### Estado de la implementación (2026-12-11)

Fases 1, 1b y 1c implementadas en la rama `spec-31-fill-medible`, en tres commits
que se pueden revertir por separado:

| Commit | Contenido |
| --- | --- |
| `feat(ads): emitir ad_slot_view por visibilidad real` | Dos observadores en `AdSlot`, lógica pura y pruebas en `src/lib/ad-slot.ts`, taxonomía actualizada. |
| `feat(ads): cargar AdSense con tag plano, sin next/script` | `AdSenseScript` sin `data-nscript`; NPA conserva el cargador por efecto. |
| `feat(ads): display de cierre en /tags y /videos` | Un `AdSlot` por página; docs de medición y estrategia actualizados. |

Verificado en local con `next build` + `next start`: `/` 3 bloques,
`/read/nirvana/polly/` 4, `/tags/based-on-real-events/` 1,
`/videos/pearl-jam/yellow-ledbetter/` 1, `/about/`, `/search/` y `/favorites/` 0;
`data-nscript` ausente y `adsbygoogle.js` servido desde el `<head>`.
`npx tsc --noEmit`, `npm run lint`, `npm test` y `npm run build` en verde.

Verificación con Playwright (2026-12-11), build de producción en local:

| Ruta | Bloques | `ad_slot_view` | Antes de hacer scroll |
| --- | ---: | ---: | ---: |
| `/read/nirvana/polly/` | 4 | 4 | 0 |
| `/` | 3 | 3 | 0 |
| `/tags/based-on-real-events/` | 1 | 1 | 0 |
| `/videos/pearl-jam/yellow-ledbetter/` | 1 | 1 | 0 |
| `/about/` | 0 | 0 | 0 |

- Cada bloque emite una sola vez: al volver arriba y bajar de nuevo el contador
  no sube.
- Red: `adsbygoogle.js` 200, `show_ads_impl.js` 200 y
  `googleads.g.doubleclick.net/pagead/ads` 200 (nivel de página y bloque
  in-article). El colector de GA4 recibe `en=ad_slot_view` con
  `ep.ad_slot`, `ep.ad_format` y `ep.ad_layout`, y el path como `dp`.
- Consola: 0 warnings y 0 errores; el warning de `data-nscript` no aparece y el
  tag de AdSense no lleva ese atributo.

Dos límites medidos:

1. **`page_path` no es un parámetro de evento en GA4.** Es un nombre reservado
   que se resuelve como campo de página (`dp`). La atribución por página
   funciona con la dimensión estándar **Ruta de la página**; no se registra como
   dimensión personalizada.
2. **Un salto brusco puede saltarse un bloque.** Con `threshold: 0.5`, un salto
   de 2.500 a 5.800 px en un solo frame no cruza el umbral y el bloque no emite;
   con scroll continuo sí. El sesgo es conservador al revés (puede inflar el
   fill en saltos por ancla), no un fallo del evento.

La verificación en GA4 Realtime queda para producción: el tráfico de
`localhost` no aparece en esta propiedad, probablemente por la regla
`internal_dev` o por la exclusión de host local. Los eventos salen del navegador
y el colector los acepta (204), pero el Tiempo real se confirma en el dominio
real.

**Comprobación cruzada de colocación (2026-12-11).** La misma ficha,
`/read/nirvana/territorial-pissings/`, revisada en local (rama) y en producción
(`main`), con un Chromium sin cookies ni consentimiento:

| Entorno | Bloques in-article | `data-ad-status` | iframe |
| --- | ---: | --- | --- |
| Local, rama `spec-31-fill-medible` | 2 (tras párrafos 2 y 6) | `unfilled` | 669 × 0 |
| Producción, `main` | 2 (mismas posiciones) | `unfill-optimized` | ninguno |

Los bloques existen, se empujan al entrar en viewport y piden anuncio
(`googleads.g.doubleclick.net/pagead/ads?slotname=9211855669`, 669 × 280, 200);
AdSense responde sin creatividad en ambos entornos. **No es una regresión de la
rama:** `git diff main` no toca `StoryBody`, `/read` ni `story-body-ads`. El
`unfilled` depende del perfil del navegador (automatizado, sin historial ni
consentimiento) y por eso el local no sirve para validar que se vea un anuncio.
La prueba válida es la de la fase 0: teléfono real, datos móviles, ventana
privada y el dominio real.

En producción también aparece un quinto `<ins class="adsbygoogle">` **sin
`data-ad-slot`**, con iframe 0 × 0 y estado `unfilled`: el formato automático
residual sigue vivo y hay que apagarlo antes de añadir el bloque de `/tags/*`.

**Censo de colocación (2026-12-11).** Las 75 fichas del sitemap se revisaron en
producción: **75/75 sirven al menos un bloque in-article**; 60 sirven dos y 15
sirven uno (cuerpos más cortos). Ninguna ficha carece de bloque dentro del
cuerpo, y todas usan los mismos tres slots (`9211855669` in-article,
`7533649128` multiplex, `1528336569` sidebar).

La diferencia visible entre fichas es **fill, no marcado**. En 28 días, de las
22 fichas con ≥5 páginas vistas, solo 6 recibieron alguna impresión:

| Ficha | pv | Impresiones | imp/pv |
| --- | ---: | ---: | ---: |
| patience | 16 | 7 | 0,44 |
| killer-queen | 6 | 2 | 0,33 |
| another-one-bites-the-dust | 10 | 2 | 0,20 |
| polly | 29 | 4 | 0,14 |
| dont-stop-me-now | 8 | 1 | 0,13 |
| smooth-criminal | 17 | 1 | 0,06 |

Las otras 16 fichas con tráfico (incluidas `we-are-the-world`, `beat-it` y
`billie-jean`) no recibieron ninguna impresión con el mismo marcado que Polly.
Con 5–18 páginas vistas al mes, cero impresiones es el resultado esperado si el
fill ronda el 10–15 %. Decisión del 2026-12-11: **no se toca la colocación**. Las
15 fichas con un solo bloque suman 34 páginas vistas en 28 días; añadirles un
segundo bloque no crea demanda y aportaría ≈ MXN 0,02/mes. La palanca es tráfico
(SPEC 18, 25 y 30) y fill, no densidad.

**Fase 0 cerrada el 2026-12-15.** El sitio está desplegado; el gate de 7 días se
lee con la ventana 2026-12-12 → 2026-12-18. Si sale rama A, los commits 2 y 3 se
revierten y solo queda `ad_slot_view`.

## Lo que **no** entra en esta spec

- Auto Ads, anclas, viñetas o sticky móvil (fase 2, y solo con la rama C del gate).
- CMP propia, cambios de cuenta, `ads.txt` o revisión de política.
- Unidades nuevas de AdSense o cambios de formato en las páginas ya cubiertas.
- Densidad adicional en `/read/*`, home, bandas, álbumes y TOP 20.
- Colapso de huecos sin fill, `story_read_75`, `ad_slot_view` por slot con polling u otros eventos.
- Contenido, metadatos, traducción, YouTube, push y redes sociales.
- Afiliados, donaciones, suscripciones o cualquier ingreso que no sea AdSense.

## Referencias

- Línea base de colocación y decisión de cobertura: `specs/implementados/29-ingresos-adsense.md`.
- Línea base de CTR y TOP 20: `specs/implementados/30-ctr-y-top-20-nirvana.md`.
- AdSense desde GA4 y tráfico interno: `docs/medicion/04-adsense-ga4-y-trafico-interno.md`.
- CMP: `docs/operacion/01-cmp-adsense.md`.
- Monetización: `docs/estrategia/02-monetizacion-adsense.md`.
- Taxonomía de eventos: `docs/medicion/01-taxonomia-eventos.md`.
