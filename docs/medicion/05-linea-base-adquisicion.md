# Línea base de adquisición: YouTube y búsqueda

> **Estado:** Vigente (línea base congelada el 2026-12-08)
> **Última actualización:** 2026-12-08
> **Responsable:** analítica / producto

Foto de partida de la Fase 0.6 de la
[SPEC 25](../../specs/implementados/25-adquisicion-youtube-y-search.md). Todas las lecturas
posteriores se comparan contra esta tabla y **anotan qué comparación de GA4
usaron** («tráfico válido» o «sin centro de datos»).

## Ventanas y fuentes

| Bloque | Ventana | Fuente |
| --- | --- | --- |
| GA4 | 2026-11-10 → 2026-12-07 (28 días) | propiedad `443516093` |
| GSC | 2026-11-10 → 2026-12-07 (28 días, PT) | `https://storiesbehindsongs.com/` |
| GSC, últimas dos semanas | 2026-11-24 → 2026-12-07 | misma propiedad |
| YouTube Analytics | 2026-09-09 → 2026-12-07 (90 días) | canales `stories` y `what-a-show` |
| YouTube Analytics, 28 días | 2026-11-10 → 2026-12-07 | mismos canales |

Los datos de YouTube tardan 2–3 días en consolidarse. Las cifras de GSC
devuelven filas principales, no el universo de consultas.

## GA4 — la comparación es la métrica

La propiedad mezcla desarrollo y crawlers. Estas son las dos comparaciones
documentadas en
[`../operacion/09-adquisicion-utm.md`](../operacion/09-adquisicion-utm.md#4-comparaciones-de-tráfico-en-ga4):

| Comparación | Condición | Sesiones | Con interacción | Tasa |
| --- | --- | ---: | ---: | ---: |
| Sin comparación (crudo) | — | 503 | 119 | 23,7 % |
| **«Tráfico válido»** | `hostName` ≠ `localhost`, `127.0.0.1` | **470** | **104** | **22,1 %** |
| **«Sin centro de datos»** | `country` ≠ Singapur, China | **255** | **108** | **42,4 %** |

Las sumas por dimensión varían ±3 sesiones en GA4. Se usa el corte por `country`
(503) como total del periodo y el de `hostName` (501) para separar desarrollo;
las comparaciones se calculan sobre su propio corte.

Hosts del periodo:

| `hostName` | Sesiones | Con interacción |
| --- | ---: | ---: |
| `storiesbehindsongs.com` | 466 | 103 |
| `localhost` | 27 | 14 |
| `127.0.0.1` | 4 | 1 |
| `www.storiesbehindsongs.com` | 4 | 1 |

Países que quita «sin centro de datos»:

| País | Sesiones | Con interacción | Interacción | Duración media |
| --- | ---: | ---: | ---: | ---: |
| Singapur | 205 | 4 | 1,95 % | 0,48 s |
| China | 43 | 7 | 16,3 % | 3,8 s |

Lectura: el crawler no se arregla excluyendo la home. Quitar los centros de
datos **casi duplica** la tasa de interacción (23,7 % → 42,4 %). «Tráfico
válido» solo quita el desarrollo y deja el bot dentro.

## GA4 — adquisición

| `sessionSource` | `sessionMedium` | `sessionCampaignName` | Sesiones | Con interacción |
| --- | --- | --- | ---: | ---: |
| `(direct)` | `(none)` | `(direct)` | 424 | 76 |
| `google` | `organic` | `(organic)` | 46 | 26 |
| `search.google.com` | `referral` | `(referral)` | 8 | 7 |
| `facebook.com` | `referral` | `(referral)` | 4 | 4 |
| `story_hero` | `(not set)` | `(not set)` | 3 | 2 |
| `youtube.com` | `referral` | `(referral)` | **2** | **1** |
| `reddit.com` | `referral` | `(referral)` | 2 | 1 |
| Resto (ecosia, bing, yahoo, m.facebook, trustpilot, `(not set)`, etc.) | — | — | 11 | 2 |

- **Sesiones con `utm_source=youtube`: 0.** El único tráfico de YouTube entra
  como `youtube.com / referral`, sin `utm_content`; no se puede atribuir a un
  video ni a un canal.
- `sessionCampaignName` solo devuelve `(direct)`, `(organic)`, `(referral)`,
  `(not set)` y `domain_click`. No hay campañas etiquetadas.
- `sessionManualAdContent` está vacío: no hay ningún `utm_content` que leer.

La suma de esta tabla es **500 sesiones**; el corte por `country` da 503
(GA4 varía ±3 entre dimensiones, como se anota arriba).

## GSC — búsqueda

| Métrica | Valor |
| --- | ---: |
| Clics | 31 |
| Impresiones | 2.034 |
| CTR | 1,52 % |
| Clics de la home | 24 |
| Impresiones de la home | 305 |
| **Clics de páginas distintas de la home** | **7** |
| **Impresiones de páginas distintas de la home** | **1.729** |
| **CTR de páginas distintas de la home** | **0,40 %** |

Páginas con más impresiones:

| Página | Clics | Impresiones | Posición |
| --- | ---: | ---: | ---: |
| `/read/guns-n-roses/patience/` | 2 | 541 | 15,2 |
| `/read/michael-jackson/we-are-the-world/` | 1 | 326 | 17,7 |
| `/videoclip/michael-jackson/we-are-the-world/` | 0 | 185 | 38,2 |
| `/read/pearl-jam/better-man/` | 0 | 102 | 17,7 |
| `/read/guns-n-roses/estranged/` | 0 | 90 | 34,0 |
| `/read/michael-jackson/smooth-criminal/` | 0 | 68 | 24,9 |
| `/read/guns-n-roses/dont-cry/` | 1 | 66 | 11,4 |
| `/bandas/michael-jackson/` (legacy) | 0 | 46 | 7,1 |
| `/read/michael-jackson/i-just-cant-stop-loving-you/` | 0 | 39 | 10,3 |
| `/bandas/pearl-jam/` (legacy) | 0 | 33 | 9,1 |
| `/read/queen/killer-queen/` | 0 | 33 | 8,2 |

Últimas dos semanas (2026-11-24 → 12-07): **17 clics y 1.127 impresiones**.

| Página | Clics | Impresiones | Posición | CTR |
| --- | ---: | ---: | ---: | ---: |
| `patience` | 1 | 261 | 11,9 | 0,38 % |
| `we-are-the-world` | 0 | 200 | 13,2 | 0,00 % |

El problema de las dos fichas prioritarias es **CTR, no posición**. A posición
12–13 se espera 1–1,5 %.

### Intención de `patience`

98 consultas, 408 impresiones. **44 consultas y 171 impresiones (41,9 %) son de
«lyrics»**. La intención que se trabaja en la Fase 2 es significado, autoría e
historia; la letra se conserva por lectura, no por ranking.

### URLs legacy

Las cuatro `/bandas/` suman **88 impresiones y 1 clic**. No se trabajan: Google
las sigue atribuyendo a URLs que ya redirigen. Si a los 60 días siguen
apareciendo, se abren como incidencia de indexación.

## Sitemaps

`inspect_url` sobre `/read/guns-n-roses/patience/` el 2026-12-08:

- Veredicto **PASS**, `Submitted and indexed`, canónica propia, último rastreo
  2026-12-06.
- `referring_urls`: `feed/rss.xml` y `sitemaps/sitemapVideo.xml`.

El sitemap legacy **sigue asociado** (caché de GSC). La tarea 0.2 —enviar
`/sitemap.xml` y retirar los cuatro legacy— sigue pendiente en la interfaz de
Search Console. No es un fallo del sitio.

## YouTube

| Canal | Vistas 90 d | Vistas 28 d | Seleccionados 90 d | Cobertura |
| --- | ---: | ---: | ---: | ---: |
| `stories` (EN) | 133.986 | ~30.510 | 50.817 | 37,9 % |
| `what-a-show` (ES) | 108.294 | ~33.082 | 13.082 | 12,1 % |
| **Total** | **242.280** | ~63.592 | **63.899** | **26,4 %** |

Las vistas de 28 días son la suma del top 200 de cada canal (el MCP devuelve como
máximo 200 filas por consulta); sirven de orden de magnitud, no de censo. Las
cifras de los 30 seleccionados sí son completas: todos entran en ese top 200.

La lista, el mapeo y la cobertura por video están en
[`../operacion/10-lista-30-videos.md`](../operacion/10-lista-30-videos.md).

- **0 de los 30 videos usa UTM.** El 2026-12-09, **29/30 tienen un enlace a la
  home** (`https://storiesbehindsongs.com`) sin UTM y 1 no tiene dominio; **0/30
  tienen el enlace al artículo con UTM**. La tarea 0.5 es más grande que los
  «tres videos» heredados del 2026-12-07, que midieron otra muestra.
- Los 30 videos suman **12.287 vistas en los 28 días previos**.
- El piloto de 5 suma **7.531 vistas en 28 días**.

### La cuenta de la meta

| Meta | Sesiones/mes | Base de vistas 28 d | Conversión implícita |
| --- | ---: | ---: | ---: |
| Día 30 (2027-01-07) | 25 | 12.287 | 0,20 % |
| Día 60 (2027-02-06) | 50 | 12.287 | 0,41 % |
| Día 90 (2027-03-07) | 80 | 12.287 | 0,65 % |

La puerta del piloto (0,1 %) es un mínimo, no la meta. Con 0,1 % el piloto
produce ~4 sesiones en 14 días y la lista completa ~12 sesiones/mes, por debajo
de las 25 del día 30. La diferencia se cubre con más videos etiquetados, más
cobertura o mejor conversión; se decide con la lectura del piloto.

## Tabla de línea base

| Métrica | Valor | Ventana | Fuente |
| --- | ---: | --- | --- |
| Sesiones desde `youtube.com / referral` | **2** | 28 d | GA4 |
| Sesiones con `utm_source=youtube` | **0** | 28 d | GA4 |
| Sesiones «tráfico válido» | 470 | 28 d | GA4, comparación |
| Sesiones «sin centro de datos» | 255 | 28 d | GA4, comparación |
| Clics GSC | 31 | 28 d | GSC |
| CTR de páginas distintas de la home | 0,40 % | 28 d | GSC |
| Clics de `patience` | 1 | 14 d | GSC |
| Impresiones de `patience` | 261 | 14 d | GSC |
| Clics de `we-are-the-world` | 0 | 14 d | GSC |
| Impresiones de `we-are-the-world` | 200 | 14 d | GSC |
| Impresiones de consultas «lyrics» de `patience` | 171 / 408 (41,9 %) | 28 d | GSC |
| Vistas de los 30 seleccionados | 63.899 | 90 d | YouTube Analytics |
| Cobertura de los 30 | 26,4 % | 90 d | YouTube Analytics |
| Vistas del piloto | 7.531 | 28 d | YouTube Analytics |
| Impresiones de `/bandas/` | 88 / 1 clic | 28 d | GSC |

**Fecha de congelación:** 2026-12-08. La primera lectura válida del piloto se
hace 14 días después del etiquetado, no 14 días después de esta fecha.

## Reglas de lectura

1. Indicar siempre la comparación usada y la fecha de la ventana.
2. Reportar **sesiones con interacción** y `engagementRate`, no solo sesiones.
3. Cruzar con GSC antes de concluir una caída: GSC no cuenta los bots igual y es
   el árbitro de la adquisición.
4. La decisión editorial del lote 1 se toma con CTR/posición por URL, no con
   sesiones del sitio.
5. La cobertura se anota junto a las sesiones: una mejora de sesiones sobre una
   base de vistas distinta no es comparable.

## Pendiente manual

- Crear las dos comparaciones guardadas en la interfaz de GA4 (la lógica ya está
  verificada con las consultas de arriba; la API no las crea).
- Enviar `/sitemap.xml` y retirar los cuatro sitemaps legacy en Search Console.
- ~~Etiquetar el piloto de 5 y anotar la fecha real de inicio.~~ **Hecho
  (2026-12-28):** piloto etiquetado en descripción y enlace clicable al final;
  fecha de inicio **2026-12-28**, lectura a 14 días el **2027-01-13**.
  Comentario fijado confirmado en canal EN y ES el **2026-12-28**; CTA en el
  outro pendiente.
- Revisar la lista de 30 con el lead antes de editar los 25 restantes.
