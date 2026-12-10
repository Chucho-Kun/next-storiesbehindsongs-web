# SPEC 29 — Ingresos de AdSense: bloques donde se lee y medición honesta

> **Estado:** Implementado en código (2026-12-10, rama `spec-29-ingresos-adsense`).
> Pendiente: Fase 0 manual, despliegue único y lectura a 14/28 días.
> **Depende de:** SPEC 22 (`AdSlot`, carga diferida, Auto Ads apagado), SPEC 09 y 22 (medición), SPEC 18 y 25 (tráfico).
> **Fecha:** 2026-12-09
> **Objetivo:** Poner el bloque in-article dentro del cuerpo, montar el sidebar y cerrar los huecos de home, bandas y álbumes, para que cada lector real genere al menos una impresión. El ingreso se reporta, no se promete: con ~107 páginas vistas semanales de artículo el techo lo define el tráfico de las SPEC 18 y 25.

## Decisiones cerradas en el grilling (2026-12-09)

1. **Éxito = cobertura, no ingreso.** El KPI principal es que cada ficha con ≥ 5 páginas vistas genere ≥ 1 impresión; el ingreso mensual se reporta como observación. El tráfico se persigue en paralelo con las SPEC 18 y 25, no dentro de esta spec.
2. **Sidebar después de la 2.ª tarjeta, sin sticky, solo en `md+`.** Visible en el primer viewport de desktop, sin tapar contenido y sin competir con el hero.
3. **La Fase 1 incluye sidebar, bandas, álbumes y home.** Bandas y álbumes usan `SLOT_HOME` (display); en home se monta `SLOT_MULTIPLEX` entre «Recent Articles» y «Most Popular Songs».
4. **Dos bloques en artículos largos desde el inicio.** Con ≥ 9 párrafos se inserta después del 2.º y del 6.º; con 6–8 párrafos, solo después del 2.º.
5. **Un solo despliegue para toda la colocación.** Con 39 impresiones por semana no se pueden atribuir dos cambios por separado; la lectura es por mecanismo (¿el bloque entra en viewport?), con guardarraíles de engagement y CLS.
6. **Sin eventos nuevos.** Se mide con `page_view`, `scroll` (umbral 90 %) y `ad_impression`, que ya existen. No se implementan `story_read_75` ni `ad_slot_view` en esta entrega.
7. **`SLOT_MULTIPLEX` no se reutiliza en bandas ni álbumes.** Es una unidad *autorelaxed* y ahí corresponde un display.
8. **Ventana de comparación semanal.** AdSense solo tiene datos desde el 2026-12-02; la línea base es 2026-12-02 → 2026-12-08. No se cruzan 7 días de ingreso con 28 días de tráfico.

## Lo que el grilling corrigió de la primera redacción

- **El denominador estaba contaminado.** Las 813 páginas vistas de 28 días incluyen 206 de Singapur y 34 de China (crawlers con 1,9 % de engagement) y 290 de México desktop en 54 sesiones (navegación propia). El tráfico humano ronda las 300–350 páginas vistas en 28 días.
- **La línea base mezclaba ventanas.** «0,05 impresiones por página vista» salía de dividir 39 impresiones (7 días) entre 813 vistas (28 días). La cifra correcta, con la misma semana, es **39 / 485 = 0,080**.
- **El sidebar tal como estaba escrito no se habría visto.** La columna tiene 8 tarjetas (~800 px); un anuncio al final queda fuera de pantalla y `sticky` no lo rescata. Va después de la 2.ª tarjeta.
- **`SLOT_MULTIPLEX` en bandas y álbumes era un error de formato.** Es una rejilla *autorelaxed*; corresponde `SLOT_HOME`.
- **Había una contradicción de secuencia:** la regla «un cambio por ventana» chocaba con desplegar in-body y sidebar juntos. Se resuelve con la decisión 5.
- **El umbral de 4 párrafos no excluía nada:** las 75 historias tienen entre 6 y 25 párrafos (mediana 9). El corte útil es el 2.º párrafo, y los artículos de ≥ 9 admiten un segundo bloque.
- **El KPI de 0,8 impresiones por página vista era inalcanzable** con un denominador que incluye bots. Se sustituye por cobertura por ficha y por lector profundo.

## Diagnóstico

### Tráfico (28 días, GA4, 2026-11-11 → 2026-12-08)

| Dato | Valor |
| --- | --- |
| Páginas vistas | 813 |
| Sesiones | 512 |
| Usuarios | 460 |
| Engagement | 25,98 % |
| Páginas/sesión | 1,59 |
| Clics orgánicos (GSC) | 38 |
| Impresiones orgánicas (GSC) | 3.299 (CTR 1,15 %, posición 12,9) |

Por origen, el tráfico está inflado:

| País / dispositivo | Sesiones | Páginas vistas | Engagement | Impresiones |
| --- | --- | --- | --- | --- |
| Singapur / desktop | 207 | 206 | 1,9 % (48 s en total) | 0 |
| México / desktop | 54 | 290 | 57,8 % (10 min/sesión) | 1 |
| China / desktop | 35 | 34 | 16 % | 0 |
| Estados Unidos / desktop + móvil | 48 | 63 | 42 % | 11 |

Singapur y China son crawlers (una vista por sesión, engagement casi nulo); México desktop es navegación interna o de desarrollo. **GSC es la fuente de adquisición; GA4 se usa para eventos.**

### La única semana con datos de AdSense (2026-12-02 → 2026-12-08)

| Dato | Valor |
| --- | --- |
| Páginas vistas | 485 |
| Impresiones | 39 |
| Clics | 0 |
| Ingreso | MXN 0,701284 |
| Impresiones por página vista | **0,080** |
| eCPM implícito | MXN 17,98 |
| RPM de página | MXN 1,45 |
| Ingreso/día | ≈ MXN 0,10 |

Por tipo de página, en esa misma semana:

| Página | Páginas vistas | Impresiones | Imp/pv | `scroll` 90 % |
| --- | --- | --- | --- | --- |
| `/` | 176 | 26 | 0,148 | 30 |
| `/read/*` | 107 | 10 | 0,093 | 13 |
| resto (bandas, álbumes, tags, admin) | 202 | 3 | 0,015 | — |

De las 5 fichas con ≥ 5 vistas en la semana, solo 3 tienen al menos una impresión.

### Dónde se pierde el ingreso

1. **Solo el 12 % de las vistas de artículo llega al final.** 107 páginas vistas y 13 eventos de scroll al 90 % en la semana; el in-article está aún más abajo, después del cuerpo, de «More stories» y de «Quick facts», y el `push` es diferido. No es que el bloque falle cuando llega: cuando llega, sirve (10 impresiones para 13 lectores profundos, 0,77 por lector).
2. **La columna lateral no monetiza.** `SLOT_SIDEBAR` está definido y sin montar. Aun descontando bots, la mitad del tráfico real es desktop.
3. **Bandas y álbumes no tienen bloques.** Son ~60–80 páginas vistas semanales que hoy valen cero.
4. **Home ya sirve** (0,148 imp/pv), pero solo tiene dos bloques y una cuadrícula larga entre ellos.
5. **El techo es el tráfico.** Con 38 clics orgánicos en 28 días, ni la mejor colocación produce ingreso relevante.

### Qué se espera del cambio (ventana semanal, tráfico constante)

| | Hoy | Después |
| --- | --- | --- |
| Impresiones `/read/` | 10 | 30–45 |
| Impresiones home | 26 | 35–45 |
| Impresiones bandas/álbumes | 0 | 5–10 |
| Total semanal | 39 | 70–100 |
| Ingreso mensual estimado (eCPM MXN 18) | ≈ MXN 3 | **MXN 5–8** |

Es una mejora de 2–2,5× sobre una base diminuta. El salto real exige pasar de ~500 a ~5.000 páginas vistas semanales; eso no lo hace esta spec.

## Alcance

**Dentro:**

- `src/lib/story-body-ads.ts`: función pura `splitBodyForAds` con pruebas en `src/lib/story-body-ads.test.ts` (añadida a `npm test`).
- `src/shared/sections/StoryBody.tsx`: renderiza los tramos y monta el bloque in-article entre ellos.
- `src/app/read/[band]/[song]/page.tsx`: quita el in-article de la plantilla, pasa el slot a `StoryBody` y monta el sidebar.
- `src/shared/sections/PopularStoriesSidebar.tsx`: prop `adSlot`; el bloque se inserta después de la 2.ª tarjeta y se oculta en móvil.
- `src/app/page.tsx`: `SLOT_MULTIPLEX` entre «Recent Articles» y «Most Popular Songs».
- `src/app/bands/[band]/page.tsx` y `src/app/albums/[band]/[album]/page.tsx`: `SLOT_HOME` al cierre del contenido.
- Actualizar `docs/estrategia/02-monetizacion-adsense.md`, `docs/medicion/04-adsense-ga4-y-trafico-interno.md`, `docs/README.md`, `specs/TODO.md` y `CLAUDE.md` al cerrar.

**Fuera de alcance:**

- Auto Ads, anclas y viñetas: siguen apagados.
- CMP propia. Solo se **verifica** el estado de la CMP de AdSense en la fase 0; publicarla es un paso manual en la interfaz (`docs/operacion/01-cmp-adsense.md`).
- Anuncios sticky en móvil y colapso de huecos sin fill: se evalúan después de leer 28 días.
- Unidades nuevas de AdSense: se reutilizan `SLOT_IN_ARTICLE`, `SLOT_SIDEBAR`, `SLOT_HOME` y `SLOT_MULTIPLEX`.
- Cambios editoriales (SPEC 18), YouTube (SPEC 25), traducción, AMP o rediseño.
- Eventos nuevos de medición (`story_read_75`, `ad_slot_view`).

## Priorización

| # | Cambio | Impacto esperado | Esfuerzo | Riesgo | Fase |
| --- | --- | --- | --- | --- | --- |
| 1 | In-article dentro del cuerpo (1 o 2 bloques) | Alto: el bloque pasa de 12 % a ~40–50 % de los lectores | 1 día | Medio (UX/CLS) | P0 |
| 2 | Sidebar después de la 2.ª tarjeta | Alto en desktop | 0,5 día | Bajo | P0 |
| 3 | Multiplex entre cuadrículas de home | Medio | 0,25 día | Bajo | P0 |
| 4 | Display en bandas y álbumes | Bajo hoy, alto con el tráfico de la SPEC 18 | 0,5 día | Bajo | P0 |
| 5 | Línea base y verificación de CMP (fase 0) | Medio: evita decidir a ciegas | 0,5 día | Nulo | P0 |
| 6 | Tráfico orgánico (SPEC 18 y 25) | Muy alto y lento | Semanas | — | P1 |
| 7 | Sticky móvil 320×50 y colapso de huecos | Bajo | 2 días | Alto (CLS/UX) | P2 |

## Diseño técnico

### 1. In-article dentro del cuerpo

`src/lib/story-body-ads.ts`:

```ts
export type BodyChunk = { kind: "html"; html: string } | { kind: "ad"; key: string };

export function splitBodyForAds(
  html: string,
  options?: { afterShort?: number; afterLong?: number; longThreshold?: number; minGap?: number },
): BodyChunk[];
```

Reglas:

- `longThreshold = 9`, `afterShort = 2`, `afterLong = 6`, `minGap = 4` (por defecto).
- Cuerpo con ≥ 9 párrafos: bloques después del 2.º y del 6.º. Con 6–8: solo después del 2.º. Con menos de 3: ningún bloque (hoy no hay ninguna historia así; las 75 tienen ≥ 6).
- Se parte **solo** por `</p>` de nivel superior. El sanitizador no permite `div`, `blockquote`, `ul` ni tablas en `bodyHtml`, así que no hay párrafos anidados; aun así la función verifica el balance y no parte dentro de `<a>`.
- La función no reescribe el HTML: reensambla los tramos originales, de modo que el ancla, las imágenes y los enlaces conservan sus atributos.
- Si el HTML no trae `</p>`, devuelve un único tramo sin anuncio y la ficha sigue renderizando.

`StoryBody`:

```tsx
<section className="… [&_p]:mb-4 …">
  {chunks.map((chunk) =>
    chunk.kind === "html" ? (
      <div key={chunk.key} dangerouslySetInnerHTML={{ __html: chunk.html }} />
    ) : (
      <AdSlot key={chunk.key} slot={adSlot} format="fluid" layout="in-article"
              minHeight="250px" className="my-4" />
    ),
  )}
</section>
```

Prop `adSlot?: string`; si falta, no hay huecos. `StoryBody` sigue siendo servidor y `AdSlot` cliente. En `page.tsx` se elimina el `<AdSlot>` que hoy va después de `StoryFacts`.

### 2. Sidebar

`PopularStoriesSidebar` recibe `adSlot?: string` y, al mapear las tarjetas, inserta el bloque después del índice 1:

```tsx
{stories.map((story, i) => (
  <div key={story.id}>
    <SidebarStoryCard story={story} />
    {i === 1 && adSlot ? (
      <AdSlot slot={adSlot} minHeight="250px" label="Sidebar advertisement"
              className="hidden border-t border-neutral-200 p-3 md:block" />
    ) : null}
  </div>
))}
```

Sin `sticky`: la columna sigue el flujo normal. El bloque no se renderiza en móvil porque la columna queda al final del documento y ahí no aporta.

### 3. Home

`<AdSlot slot={SLOT_MULTIPLEX} format="autorelaxed" minHeight="360px" />` entre `<StoryGrid title="Recent Articles">` y `<StoryGrid title="Most Popular Songs">`, con el contenedor `mx-auto max-w-6xl px-4 py-8 sm:px-8`. Home queda con tres bloques: display, in-feed y multiplex.

### 4. Bandas y álbumes

`<AdSlot slot={SLOT_HOME} minHeight="250px" className="my-8" />` al final del contenido principal, antes del footer, en `bands/[band]` y `albums/[band]/[album]`. Es un display, no una rejilla.

### 5. Altura y CLS

- In-article y sidebar: 250 px reservados. Bandas/álbumes: 250 px. Multiplex: 360 px.
- Si AdSense no llena, el hueco se conserva (regla de la SPEC 22). No se colapsa en esta entrega.
- Ningún bloque antes del primer párrafo: el LCP móvil es el hero y no se toca.

## Medición

### Línea base congelada (2026-12-09)

Ventana 2026-12-02 → 2026-12-08, la única con datos de AdSense.

| Dato | Valor | Fuente |
| --- | --- | --- |
| Páginas vistas | 485 | GA4 `screenPageViews` |
| Impresiones | 39 | GA4 `publisherAdImpressions` |
| Impresiones/pv | 0,080 | cálculo |
| Impresiones `/read/` | 10 (13 `scroll`) | GA4 por `pagePath` + `eventName` |
| Ingreso | MXN 0,701284 | GA4 `totalAdRevenue` |
| eCPM | MXN 17,98 | cálculo |
| Fichas con ≥ 5 vistas y ≥ 1 impresión | 3 de 5 | GA4 |
| Clics orgánicos (28 días) | 38 | GSC |

Consulta reproducible (MCP `sbs-google-analytics`, propiedad `443516093`):

```text
run_report
  date_ranges: [{ start_date: "2026-12-02", end_date: "2026-12-08" }]
  dimensions: ["pagePath","eventName"]
  metrics: ["eventCount"]
```

### KPIs

- **Principal:** cobertura por ficha. Toda ficha con ≥ 5 páginas vistas en la ventana tiene ≥ 1 impresión (hoy: 3 de 5 en la semana; 3 de 22 en 28 días). Se lee con la consulta de `pagePath` + `eventName`.
- **Secundario:** impresiones por lector profundo en `/read/` = `ad_impression` ÷ `scroll` (hoy 0,77). Objetivo ≥ 1,1, porque quien llega al final pasa por el in-body y por el multiplex.
- **Secundario:** impresiones semanales en `/read/` de 10 a ≥ 30.
- **Reportado, no objetivo:** ingreso, RPM y eCPM. Con < 1.000 impresiones/mes no son umbral estable.
- **Guardarraíles:** CLS ≤ 0,05 y LCP ≤ 2,5 s en la ficha (`npm run perf:audit`, mediana de 3); engagement y páginas/sesión no caen más de 20 % relativo (25,98 % y 1,59); 3 días seguidos con 0 impresiones dispara revisión de `AdSlot`.

### Reglas de lectura

- 14 días para comprobar mecanismo (impresiones y CLS); 28 días para cobertura y engagement.
- La comparación es semanal contra la semana del 2026-12-02; no se usan las cifras de 28 días como línea base de ingreso.
- Antes de leer resultados, activar el filtro de tráfico interno de GA4 (`docs/medicion/04-adsense-ga4-y-trafico-interno.md`) y excluir Singapur/China al leer sesiones.

## Criterios de aceptación

1. Una ficha con 6–8 párrafos renderiza exactamente dos `<ins>`: uno in-article entre párrafos y uno multiplex al cierre.
2. Una ficha con ≥ 9 párrafos renderiza tres: dos in-article (tras el 2.º y el 6.º) y el multiplex.
3. Ninguna ficha renderiza un bloque antes del primer párrafo; `thriller`, `beat-it` y `we-are-the-world` muestran su in-article en el primer tercio del texto.
4. `splitBodyForAds` cubre 0, 2, 3, 6, 8, 9, 12 y 25 párrafos, cuerpos con `<a>`, `<img>` e `<iframe>`, y cuerpos sin `</p>`; `npm test` pasa.
5. El sanitizador sigue descartando `<ins>` y `<script>` del `bodyHtml` y el contenido de las 11 fichas de `content/seo/stories/` no cambia.
6. La ficha renderiza el sidebar después de la 2.ª tarjeta en `md+` y no lo renderiza en móvil.
7. Home renderiza display, in-feed y multiplex, en ese orden vertical, sin duplicar `data-ad-slot` en la misma página.
8. `/bands/[band]/` y `/albums/[band]/[album]/` renderizan un display al cierre.
9. A 14 días: impresiones semanales en `/read/` ≥ 20 y CLS ≤ 0,05.
10. A 28 días: todas las fichas con ≥ 5 vistas tienen ≥ 1 impresión; `ad_impression` ÷ `scroll` ≥ 1,1.
11. Engagement ≥ 20,78 % y páginas/sesión ≥ 1,27 (20 % por debajo de la línea base de 28 días: 25,98 % y 1,59).
12. `docs/estrategia/02-monetizacion-adsense.md`, `docs/medicion/04-adsense-ga4-y-trafico-interno.md`, `docs/README.md` y `CLAUDE.md` reflejan la nueva ubicación, la ventana semanal y la línea base de 0,080.
13. `npm run lint`, `npx tsc --noEmit`, `npm test` y `npm run build` en verde.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Dos bloques en artículos largos se ven agresivos | `minGap = 4` párrafos, máximo dos por ficha y el segundo solo en ≥ 9 párrafos. |
| AdSense considera excesiva la densidad | Máximo un bloque por cada ~300 palabras visibles; nunca dos consecutivos sin texto entre ellos. |
| El hueco vacío parte la lectura | Se mide el fill; si molesta, se evalúa colapso en la fase 2 contra el presupuesto de CLS. |
| CLS por la altura reservada | 250 px fijos y presupuesto de 0,05 con mediana de 3; el deploy se bloquea si lo supera. |
| El sidebar empuja el contenido en `md` estrecho | Se prueba a 768, 1024 y 1440 px; si 768 queda justo, el bloque se limita a `lg+`. |
| Bots siguen contaminando el denominador | Filtro interno de GA4 + lectura por cobertura de ficha, no por ratio global. |
| Adblock reduce el techo | Se asume; el KPI es de mecanismo, no de ingreso. |
| El bloque de bandas/álbumes comparte unidad con home | El reporte por página sigue siendo válido; se crea unidad propia solo si hace falta separar. |
| Se mueve la colocación y la CMP a la vez | La CMP es solo verificación en esta entrega; si se publica, se anota la fecha y no se cruza con la lectura de 14 días. |

## Plan de implementación

1. **Fase 0 — línea base y cuenta (0,5 día).** Verificar en la UI de AdSense: estado del sitio, si la CMP está publicada, impresiones por unidad y días en 0. Anotar la línea base de este documento. Aplicar el filtro de tráfico interno en GA4.
2. **Fase 1 — in-article en el cuerpo (1 día).** `story-body-ads.ts` + pruebas, `StoryBody`, quitar el bloque de `page.tsx`, añadir el test a `npm test`. Verificar en `/read/michael-jackson/thriller/` y en una ficha de ≥ 9 párrafos.
3. **Fase 1b — sidebar y home (0,75 día).** Prop `adSlot` en `PopularStoriesSidebar` con inserción tras la 2.ª tarjeta; multiplex entre cuadrículas de home.
4. **Fase 1c — bandas y álbumes (0,5 día).** Display con `SLOT_HOME` al cierre.
5. **Despliegue único y lectura (14 y 28 días).** Impresiones, CLS, engagement; registrar en `docs/estrategia/02-monetizacion-adsense.md`.
6. **Fase 2 — decisiones posteriores.** Sticky móvil y colapso de huecos, solo con la lectura de la fase 1.
7. **Cierre.** Actualizar documentos, archivar la spec en `specs/implementados/` y registrar el estado en `CLAUDE.md`.

## Lo que **no** entra en esta spec

- Auto Ads, anclas y viñetas.
- CMP propia o cambios en `AdSenseScript` y `NonPersonalizedAdSense`.
- Unidades nuevas de AdSense o cambios en `ads.txt`.
- Reescritura de contenido, títulos o descripciones (SPEC 18).
- Campañas, YouTube o redes sociales (SPEC 25).
- Suscripciones, afiliados o cualquier ingreso que no sea AdSense.
- Colapso de huecos, sticky móvil y eventos nuevos: fase 2 como mínimo.
