# SPEC 33 — Crecimiento orgánico: CTR no-home, inventario en álbumes y bandas, fill y medición limpia

> **Estado:** Aprobado tras grilling (2026-12-16). Implementado y desplegado (2026-12-16, rama `spec-33-crecimiento-organico-ctr-fill-medicion`); filtros de hostname GA4 activos (localhost y loopback; loopback confirmado Activo el 2026-12-28); gate de fill en rama B (2026-12-16), Fase 2 desplegada el 2026-12-16; LCP cerrado con waiver el 2026-12-28 (mantener Fase 2); **criterio 4 (verificación SERP) cerrado con dispensa explícita del usuario el 2026-12-29**; lecturas 14/28 días pendientes (ver «Registro de implementación»). **Abierta:** no cumple criterios para `specs/implementados/` al 2026-12-21 (ver «Evaluación de cierre (2026-12-21)»).
> **Depende de:** SPEC 09 (medición y MCPs), SPEC 22 (`AdSlot`, rendimiento y CWV), SPEC 25 (adquisición y UTM), SPEC 29 y SPEC 31 (política y fill de AdSense), SPEC 30 (sprint de CTR y TOP 20 de Nirvana), SPEC 32 (TOP The Beatles Songs)
> **Fecha:** 2026-12-16
> **Datos:** GA4 propiedad `443516093` (America/Mexico_City, MXN) y GSC `https://storiesbehindsongs.com/`, corte operativo 2026-12-15; GSC disponible hasta 2026-12-14 por rezago. YouTube Analytics `stories` y `what-a-show` hasta 2026-12-15 (datos consolidados hasta 2026-12-13); token ES renovado y verificado el 2026-12-16.
> **Objetivo:** Convertir la nueva visibilidad de Search Console en clics y sesiones cualificadas, monetizar las páginas de álbum y banda que ya reciben búsquedas, subir el fill de AdSense sin añadir densidad y limpiar la medición para que las decisiones no dependan de bots ni tráfico interno. **No se promete ingreso relevante:** el run-rate actual es de ~MXN 3,3–3,6/mes y así queda escrito.

## Resumen para decidir en 30 segundos

1. **La adquisición mejoró de verdad, desde una base mínima.** GSC pasó de **18 a 100 clics** (+456 %) y de **1.067 a 21.887 impresiones** (+1.951 %) en 28 días; la posición media mejoró de 26,0 a 9,3. El salto empezó el 6 de diciembre, con la migración del dominio y la entrada en resultados de nuevas páginas.
2. **El cuello de botella ya no es la posición, es el clic.** Las páginas distintas de la home hacen **63 clics sobre 21.326 impresiones = 0,30 % de CTR**, con posición media ~9. La home marca 6,60 % y aporta 37 de los 100 clics con 561 impresiones; el resto del sitio convierte una quinta parte.
3. **Álbumes y bandas son el hueco más claro.** 32 páginas de álbum y 9 de banda suman **6.855 impresiones y 13 clics (0,19 % de CTR)** en 28 días; excluyendo las dos páginas que no se pueden tocar por la SPEC 30 (`physical-graffiti` y `/bands/nirvana/`), quedan **5.361 impresiones y 12 clics (0,224 %)**. En GA4 (2–15 dic) suman **160 páginas vistas, 4 impresiones AdSense y MXN 0,036**. Reciben búsquedas, pero no clics ni casi ingreso.
4. **El aumento de ingresos es de mecanismo, no de tráfico.** La semana 9–15 dic generó MXN 0,837 (+19,3 % sobre la anterior) con **36,5 % menos páginas vistas**: las impresiones por página vista subieron 235 % y el RPM por página vista +87,8 %, mientras el eCPM cayó 43,9 %. Diciembre 2–15 acumula **122 impresiones, 0 clics y MXN 1,538**.
5. **El fill está en 31,5 %** (53 impresiones / 168 bloques visibles, 12–15 dic; 33,0 % si se mide 11–15 dic). Dos tercios de los bloques que una persona ve no sirven anuncio. Antes de añadir densidad hay que separar «no se pide» de «se pide y no se llena».
6. **La medición sigue sucia.** En 29 días (17 nov–15 dic), Singapur y China aportaron **209 de 585 sesiones (35,7 %)** y **209 de 1.009 páginas vistas (20,7 %)**; `/admin/albums/` suma 30 páginas vistas; México concentra 54 % de las páginas vistas pero solo 8 % de las impresiones y 2,5 % del ingreso. El filtro de tráfico interno de GA4 sigue pendiente.

**Orden de trabajo:** P0 medición limpia y diagnóstico de fill → P1 CTR de álbumes/bandas y fichas libres (sin solaparse con la SPEC 30, el lote del 14 dic ni el lote 1 de la SPEC 18) → P2 reubicación del bloque de cierre en álbumes/bandas (condicionada al diagnóstico de fill) → P3 mantenimiento de YouTube/OAuth y UTM como proyecto aparte.

---

## Datos de partida (corte 2026-12-16)

### 1. Search Console: 28 días terminados el 14 de diciembre

| Métrica | 20 oct–16 nov | 17 nov–14 dic | Cambio |
| --- | ---: | ---: | ---: |
| Clics | 18 | **100** | +455,6 % |
| Impresiones | 1.067 | **21.887** | +1.951 % |
| CTR | 1,69 % | **0,46 %** | −1,23 pp |
| Posición media | 26,0 | **9,3** | +16,7 |

Por semana:

| Semana | Clics | Impresiones | CTR | Posición |
| --- | ---: | ---: | ---: | ---: |
| 24–30 nov | 6 | 466 | 1,29 % | 14,1 |
| 1–7 dic | 20 | 2.018 | 0,99 % | 10,3 |
| 8–14 dic | **67** | **18.914** | **0,35 %** | **8,9** |

El pico diario fue el **11 de diciembre** (3.090 impresiones, 15 clics); del 12 al 14 se estabilizó entre 2.456 y 2.681 impresiones/día. GSC publica con ~2 días de rezago y devuelve filas principales, no el universo de consultas.

### 2. Embudo por sección: visibilidad frente a clic e ingreso

GSC, 17 nov–14 dic; GA4/AdSense, 2–15 dic (única ventana con datos de AdSense).

| Sección | Páginas | Impresiones GSC | Clics GSC | CTR | Páginas vistas | Impresiones AdSense | Ingreso |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home `/` | 1 | 561 | 37 | **6,60 %** | 285 | 55 | MXN 0,584 |
| Fichas `/read/*` | 23 | 14.138 | 44 | 0,31 % | 237 | 61 | MXN 0,906 |
| Álbumes `/albums/*` | 32 | 5.277 | 10 | **0,19 %** | 67 | 4 | MXN 0,036 |
| Bandas `/bands/*` | 9 | 1.578 | 3 | **0,19 %** | 93 | 0 | MXN 0,000 |
| Resto | — | 333 | 6 | 1,80 % | 111 | 2 | MXN 0,011 |
| **Total** | — | **21.887** | **100** | **0,46 %** | **793** | **122** | **MXN 1,538** |

Lectura:

- **No-home:** 63 clics / 21.326 impresiones = **0,30 % de CTR**.
- **Álbumes y bandas:** 6.855 impresiones y 13 clics (0,19 %) en búsqueda; en GA4 solo 160 páginas vistas, 4 impresiones y MXN 0,036. Las páginas de banda acumulan 93 páginas vistas y cero impresiones: el bloque de cierre está al final y casi nadie llega a verlo. Excluyendo `physical-graffiti` (888 imp / 0 clics, override de SPEC 30) y `/bands/nirvana/` (606 / 1, override de SPEC 30), el lote accionable son **31 álbumes y 8 bandas: 5.361 impresiones, 12 clics, CTR 0,224 %**.
- **Fichas:** 23 páginas con impresiones, 14.138 impresiones y 44 clics. Seis páginas concentran la mayor parte: `smooth-criminal` 2.193/1, `patience` 1.584/7, `we-are-the-world` 1.533/3, `dont-cry` 1.447/8, `another-one-bites-the-dust` 1.336/4, `polly` 1.019/10. `killer-queen` suma 895/5.
- Páginas de álbum con más impresiones y cero clics: `physical-graffiti` 888 (no tocar: SPEC 30), `appetite-for-destruction` 578, `beggars-banquet` 364. Bandas: `nirvana` 606/1 (no tocar: SPEC 30), `guns-n-roses` 406/1, `pearl-jam` 181/0, `queen` 159/0, `michael-jackson` 113/0.
- Tras la SPEC 29/31, **`/read/*` ya es la mayor sección por ingreso** (MXN 0,906, 59 % del total) y por impresiones (61/122), seguida de la home (MXN 0,584, 38 %, 55 impresiones). No toda la palanca está en la home.

### 3. AdSense: el aumento de ingresos

| Ventana | Páginas vistas | Impresiones | Clics | Ingreso | Imp/PV | eCPM | RPM/PV |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2–8 dic | 485 | 39 | 0 | MXN 0,701284 | 0,080 | MXN 17,98 | MXN 1,45 |
| 9–15 dic | 308 | 83 | 0 | **MXN 0,836667** | **0,269** | MXN 10,08 | **MXN 2,72** |
| 12–15 dic (post-SPEC 31) | 167 | 53 | 0 | MXN 0,465861 | **0,317** | MXN 8,79 | **MXN 2,79** |
| **2–15 dic** | **793** | **122** | **0** | **MXN 1,537951** | **0,154** | MXN 12,61 | MXN 1,94 |

- Semana contra semana: ingreso **+19,3 %**, páginas vistas **−36,5 %**, impresiones **+112,8 %**, RPM/PV **+87,8 %**, eCPM **−43,9 %**.
- Fill: **12–15 dic = 53 `ad_impression` / 168 `ad_slot_view` = 31,5 %**; 11–15 dic = 67/203 = 33,0 %. **Nota de consolidación:** estas cifras son la lectura completa al 16 dic y sustituyen el corte parcial del 15 dic registrado en la SPEC 31 (42 impresiones / 140 `ad_slot_view`, fill 0,30); hay que actualizar `docs/medicion/04-adsense-ga4-y-trafico-interno.md` al pasar Fase 0.
- Concentración: **móvil** 81 impresiones y MXN 1,151 (74,9 % del ingreso); **EE. UU.** 48 impresiones y MXN 0,967 (62,9 %); Reino Unido MXN 0,153; Israel MXN 0,116 con 2 impresiones; **México** 430 PV pero solo 10 impresiones y MXN 0,038 (2,5 %).
- Top 5 días (6, 7, 10, 13 y 15 dic) = **78 % del ingreso**; el 6 de diciembre solo = 23 %.
- Run-rate con la semana 9–15 dic: MXN 0,837 × 30/7 ≈ **MXN 3,59/mes**. Con el promedio 2–15 dic: ≈ **MXN 3,30/mes**.

### 4. Comportamiento y medición

- GA4, 28 días terminados el 14 de diciembre: **563 sesiones, 205 con interacción (36,4 %), 961 páginas vistas**. Los 28 días anteriores: 449 sesiones, 41 con interacción (9,1 %), 472 páginas vistas.
- Tráfico orgánico de Google: **116 sesiones, 64,7 % de interacción y 219 páginas vistas** en 28 días, frente a **19 sesiones** en los 28 días anteriores (+510 %). La home bajó a **46 % de las sesiones orgánicas** (53 de 116), frente al 77 % de la línea base.
- Corte «sin Singapur/China» (17 nov–15 dic, 29 días): **376 sesiones, 204 con interacción (54,3 %), 800 páginas vistas**, frente a 585 sesiones (37,1 %) y 1.009 páginas vistas en crudo.
- Tráfico interno: `/admin/albums/` 30 páginas vistas y cero impresiones; `/search/` 16 páginas vistas sin anuncio (esperado).
- YouTube (17 nov–15 dic, datos consolidados al 13 dic): `stories` **30.893 vistas**, 11.697 minutos, media **41 s**, **+72 / −23 = +49 netos**; `what-a-show` **32.859 vistas**, 49.108 minutos, media **174 s**, **+85 / −27 = +58 netos**. El token ES se renovó y verificó el 2026-12-16; el MCP ya responde para ambos canales y el procedimiento de renovación en Testing quedó documentado en `docs/medicion/03-youtube.md`. GA4 registra 2 sesiones desde `youtube.com/referral` en 28 días.

---

## Cotejo del grilling (2026-12-16)

Consultas ejecutadas contra GA4 `443516093`, GSC `https://storiesbehindsongs.com/`, YouTube Analytics, los archivos de `content/seo/meta/`, `docs/estrategia/04-experimentos-contenido.md` y el código de `src/lib/seo-overrides.ts` y `src/lib/album-seo.ts` / `band-seo.ts`.

| Afirmación del borrador | Dato real | Veredicto |
| --- | --- | --- |
| El CTR general «se sostiene solo por la home» | La home aporta 37 de 100 clics con 561 impresiones (6,60 %); el no-home es 63/21.326 (0,30 %). | **Matizado:** la home marca el promedio, pero no explica por sí sola el total; corregido en el resumen. |
| Candidatos de fichas: `thriller`, `love-me-do`, `territorial-pissings`, `estranged` | `thriller`, `territorial-pissings`, `love-me-do` y `black-dog` ya recibieron metadatos + Quick answer el **2026-12-14** (4 `update`, manifiesto y backup; lectura a 14 días el 29/30 dic). `estranged` pertenece al lote 1 de la SPEC 18, en medición hasta el 31 dic. | **Corregido:** esas 4 ya están en experimento y no se tocan; `estranged` se difiere. El lote libre real es solo `i-just-cant-stop-loving-you`, `stairway-to-heaven`, `here-comes-the-sun` y `jumpin-jack-flash` (392 imp, 2 clics). |
| Usar `src/lib/seo-overrides.ts` para el lote nuevo | `seo-overrides.test.ts` afirma literalmente que solo `nirvana` y `physical-graffiti` tienen override; ampliar los mapas rompe ese test y mezcla la SPEC 30 con la SPEC 33. Además el tipo de álbum solo admite `title` (la descripción sale fija del primer párrafo de contexto). | **Corregido:** módulo nuevo `src/lib/seo-batch-overrides.ts` con `title` y `description?` para banda/álbum; `band-seo.ts` y `album-seo.ts` lo consultan sin alterar la salida de páginas sin override; el test de la SPEC 30 queda intacto. |
| «Valorar un filtro de datos de GA4 por ruta» | GA4 no ofrece filtro de datos por `pagePath`: solo interno, desarrollador y referidos no deseados. | **Corregido:** `/admin/*` se excluye en consultas y reportes; la limitación histórica se documenta. No se promete filtro por ruta. |
| Fill 31,5 % (53/168) frente al 30 % de la SPEC 31 | Las cifras del 15 dic eran parciales (42/140). La lectura consolidada al 16 dic es 53/168 = 31,5 %, 168 `ad_slot_view` y 53 `ad_impression`. | **Consolidado:** se adopta 31,5 % como línea base y se anota la sustitución en docs. |
| Objetivo de trabajo «fill ≥ 50 %» | La SPEC 31 prohíbe inventar umbrales de fill antes de tener `requests`/`matched`; con 122 impresiones el eCPM no es estable. | **Corregido:** se elimina el 50 % como objetivo; el escenario queda como aritmética ilustrativa y el gate es diagnóstico, no una meta inventada. |
| «What A Show no pudo consultarse» | El token OAuth se renovó el 2026-12-16 y el MCP devuelve 32.859 vistas, 49.108 minutos, 174 s de media y +58 suscriptores netos (17 nov–15 dic); procedimiento de renovación en Testing documentado en `docs/medicion/03-youtube.md`. | **Corregido:** ya hay dato de ambos canales; la recomendación 6 pasa a mantenimiento y UTM. |
| Aplicar el lote de CTR «tras el cierre de la ventana SPEC 30» | Álbumes/bandas (salvo los 2 overrides de SPEC 30) y las 4 fichas libres no se solapan con la SPEC 30; esperar al 7 ene retrasa sin ganar atribución. | **Corregido:** el lote no solapado se aplica tras la verificación SERP; la ampliación sí espera a las lecturas del 29/30 dic (lote 14 dic), 31 dic (lote 1) y 7 ene (SPEC 30). |
| Escenario de álbumes/bandas: 6.855 imp, 13 clics, +42 clics | Incluye `physical-graffiti` (888/0) y `/bands/nirvana/` (606/1), que no se pueden tocar. El accionable es 5.361 imp y 12 clics (0,224 %); a 0,80 % serían ~43 clics, +31. | **Corregido:** escenario recalculado solo sobre páginas accionables. |
| «La home es el motor de ingreso» (lectura heredada de la SPEC 31) | En 2–15 dic, `/read/*` factura MXN 0,906 (59 %) con 61 impresiones y la home MXN 0,584 (38 %) con 55. | **Corregido:** se nombra `/read/*` como mayor sección; el plan de álbumes/bandas no depende de la home. |

### Decisiones cerradas en el grilling (2026-12-16)

1. **Lista de no tocar ampliada.** Además de las 5 fichas sprint y 7 control de la SPEC 30 y sus 2 overrides, no se tocan las 4 fichas del lote del 14 de diciembre (`led-zeppelin/black-dog`, `nirvana/territorial-pissings`, `michael-jackson/thriller`, `the-beatles/love-me-do`) ni las 5 fichas del lote 1 de la SPEC 18 (`patience`, `estranged`, `dont-cry`, `we-are-the-world`, `better-man`) hasta sus respectivas lecturas (29/30 dic, 31 dic, 7 ene).
2. **Lote de CTR inmediato = álbumes/bandas accionables + 4 fichas libres.** No se espera al cierre de la SPEC 30 para lo que no se solapa; se espera a las lecturas ya abiertas para ampliar a sus páginas.
3. **Módulo de overrides separado con soporte de descripción.** El test de la SPEC 30 no se modifica; se añade `src/lib/seo-batch-overrides.ts` y tests propios (títulos ≤ 60, descripciones 120–160, claves kebab-case, sin solapamiento con las dos URLs de la SPEC 30).
4. **Sin umbral de fill inventado.** La línea base consolidada es 31,5 %; la acción depende de `requests`/`matched` y de la rama del gate de la SPEC 31. El escenario de 50 %/70 % es solo aritmética.
5. **El 4.º lote de metadatos del 14 dic (fuera de esta spec) se lee el 29/30 dic** con su baseline propia (910 impresiones, 0 clics) y no se le atribuye el resultado de esta spec.

---

## Diagnóstico

### Lo que ya funciona

- La migración y la indexación nueva destaparon una base de impresiones mucho mayor: el sitio ya compite en el top 10 para canciones, álbumes y bandas.
- El tráfico orgánico que llega interactúa bien (~65 %) y empieza a aterrizar en fichas, no solo en la home.
- La colocación de AdSense multiplicó las impresiones por página vista y el RPM por página vista; el mecanismo ya responde.

### Lo que limita el resultado

1. **CTR de no-home en 0,30 %.** Hay 21.326 impresiones mensuales que casi no se convierten en clics. El problema no es de visibilidad: la posición media está en ~9.
2. **Álbumes y bandas sin monetización efectiva.** 41 páginas reciben 6.855 impresiones de búsqueda (39 accionables: 5.361 impresiones); el bloque de anuncio está al cierre (después de «Sources» en álbumes y después de «Most Popular Songs» en bandas) y las métricas de `ad_slot_view` en esas rutas son casi inexistentes.
3. **Fill de 31,5 %.** La mayoría de los bloques visibles no sirven anuncio. Añadir bloques sin resolver esto solo degradaría la experiencia y la velocidad.
4. **Medición sucia.** Bots, tráfico interno y `/admin/albums/` distorsionan sesiones, engagement y páginas vistas. México aparece sobrerrepresentado en PV y subrepresentado en ingreso.
5. **Ingreso absoluto irrelevante.** MXN 1,538 en 14 días. Incluso duplicando fill o RPM, el impacto mensual sería de unos pocos pesos. La palanca real es tráfico cualificado sin sacrificar lectura.
6. **Riesgo de atribución cruzada.** La SPEC 30 tiene 5 fichas en sprint y 7 de control en medición hasta el 7 de enero; el lote del 14 de diciembre tiene 4 fichas en medición hasta el 29/30 de diciembre; el lote 1 de la SPEC 18 sigue en medición hasta el 31 de diciembre. Esta spec no debe tocar esas páginas para no contaminar sus lecturas.

---

## Priorización (las 6 recomendaciones del análisis)

| # | Recomendación | Impacto esperado | Esfuerzo | Riesgo | Fase | Dependencia |
| ---: | --- | --- | ---: | --- | --- | --- |
| 1 | **Medición limpia y línea base reproducible:** filtro interno GA4, exclusión de `/admin/albums/` en lecturas, corte sin Singapur/China, lectura de `requests`/`matched` en AdSense | Alto: sin esto ninguna decisión es fiable | 0,5–1 día | Nulo | **P0** | Ninguna |
| 2 | **CTR de páginas no-home:** metadatos y fragmento en álbumes/bandas accionables y 4 fichas libres | **Muy alto:** +44–150 clics/mes si no-home sube de 0,30 % a 0,5–1,0 % con la misma visibilidad; el lote accionable inmediato son 5.753 impresiones (5.361 álbumes/bandas + 392 fichas libres) | 2–3 días + ventana 14/28 d | Medio (SEO/atribución) | **P1** | #1; verificación SERP; sin esperar a la SPEC 30 para páginas no solapadas |
| 3 | **Fill de AdSense:** diagnosticar y, si aplica, activar medidas sin añadir densidad | Medio en mecanismo; en dinero **< MXN 2–5/mes** con el tráfico actual | 0,5 día + lectura | Medio (CMP/UX) | **P1** | Gate de SPEC 31 (2026-12-18) |
| 4 | **Reubicar el bloque de cierre en álbumes y bandas** (mismo número de bloques, más visible) | Bajo en dinero hoy; cubre el hueco de 41 páginas con 160 PV y 0–4 impresiones | 0,5 día | Medio (LCP/CLS/engagement) | **P2** | #2, #3 y rama A descartada |
| 5 | **Leer clics y sesiones con interacción, no impresiones;** validar el mix de consultas por URL antes de crear contenido | Enfoque: evita trabajo sobre visibilidad que no convierte | Continuo | Nulo | **P0** | #1 |
| 6 | **YouTube/OAuth y UTM:** mantener la renovación periódica de `what-a-show` (ya documentada) y el etiquetado UTM como proyecto aparte (SPEC 25) | Bajo para AdSense a corto plazo | 0,5 día manual cada 6–7 días | Bajo | **P2** | SPEC 25 |

### Escenarios aritméticos (no promesas)

Con las impresiones actuales (21.326 no-home en 28 días):

| CTR no-home | Clics/mes estimados | Diferencia vs. 63 actuales |
| ---: | ---: | ---: |
| 0,30 % (hoy) | 63 | — |
| 0,50 % | 107 | +44 |
| 0,80 % | 171 | +108 |
| 1,00 % | 213 | +150 |

En el lote accionable de álbumes y bandas (5.361 impresiones, 12 clics, CTR 0,224 %): pasar a 0,80 % daría ~43 clics/mes, **+31** sobre los 12 actuales. Si se mira el total de la sección (6.855/13, 0,19 %), el techo bruto sería ~55 clics, pero incluye 2 páginas que no se tocan en esta spec. Son clics de GSC; la conversión a sesiones de GA4 no es 1:1 y se mide aparte.

Sobre fill: 168 bloques visibles en 4 días ≈ 1.260/mes. Con el eCPM actual (MXN 8,79):

| Fill | Impresiones/mes | Ingreso/mes estimado |
| ---: | ---: | ---: |
| 31,5 % (hoy) | ~397 | ~MXN 3,49 |
| 50 % | ~630 | ~MXN 5,54 |
| 70 % | ~882 | ~MXN 7,75 |

Cifras ilustrativas, sin estacionalidad ni cambio de eCPM y **sin valor de umbral**. Confirman que el dinero a corto plazo está en el volumen de tráfico cualificado, no en exprimir el layout.

---

## Decisiones de la spec (consolidadas tras el grilling)

1. **Prioridad P0: medición limpia.** Toda lectura de sesiones, engagement y conversión excluye `hostName` `localhost`/`127.0.0.1`, `pagePath` `/admin/*` y los países Singapur y China. GSC es la fuente de adquisición; GA4 es la fuente de eventos y comportamiento. GA4 no permite filtro de datos por ruta: la exclusión de `/admin/*` es de lectura y se documenta.
2. **El experimento de CTR no se solapa.** No se tocan las 5 fichas del sprint de la SPEC 30 (`smooth-criminal`, `polly`, `we-are-the-world`, `patience`, `killer-queen`), las 7 de control (`another-one-bites-the-dust`, `better-man`, `breed`, `crazy-little-thing-called-love`, `drain-you`, `dont-cry`, `somebody-to-love`), ni sus 2 overrides (`/bands/nirvana/`, `/albums/led-zeppelin/physical-graffiti/`) hasta su lectura a 28 días (≈7 ene). Tampoco se tocan las 4 fichas del lote del 14 dic (`black-dog`, `territorial-pissings`, `thriller`, `love-me-do`; lectura 29/30 dic) ni las 5 del lote 1 de la SPEC 18 (`patience`, `estranged`, `dont-cry`, `we-are-the-world`, `better-man`; hasta 31 dic).
3. **El primer lote de CTR es álbumes y bandas accionables, más 4 fichas libres.** Álbumes/bandas excluyendo `physical-graffiti` y `/bands/nirvana/` (5.361 imp, 12 clics, CTR 0,224 %); fichas libres `i-just-cant-stop-loving-you` (283/1), `stairway-to-heaven` (81/1), `here-comes-the-sun` (17/0) y `jumpin-jack-flash` (11/0) (392 imp, 2 clics). Se usa un módulo nuevo de overrides con `title`/`description?` y el pipeline `apply-story-meta.ts`; no se cambian plantillas globales ni se reescribe `bodyHtml`. La ampliación a las páginas en experimento se decide con sus lecturas del 29/30 dic, 31 dic y 7 ene.
4. **En álbumes y bandas se reubica el bloque existente, no se añade uno nuevo.** Sigue habiendo exactamente un `AdSlot` por página; se mueve de la posición de cierre a una posición in-content después de la introducción/contexto, fuera del primer viewport y con la misma carga diferida y altura reservada.
5. **La reubicación se condiciona al gate de fill de la SPEC 31.** Si el gate cae en rama A (cuenta, política, CMP o IVT; «no se pide»), no se toca la colocación de anuncios y se escala a AdSense. Si cae en rama B/C y el bloque de cierre actual tiene `ad_slot_view` casi nulo, se ejecuta la reubicación.
6. **No se añaden bloques nuevos en home ni en `/read/*`; no se activan Auto Ads, anclas, sticky ni CMP propia.**
7. **El ingreso se reporta, no se optimiza como objetivo de la spec.** Con <1.000 impresiones/mes el eCPM/RPM no son umbral estable. El KPI de la spec es CTR no-home y, en segundo plano, fill y cobertura.
8. **La verificación SERP de 10 consultas de EE. UU. sigue siendo un paso obligatorio del lote de CTR**, heredado de la SPEC 30. No se implementan cambios masivos de metadatos sin esa comprobación; no se usa «zero-click/AI Overviews» como hecho sin evidencia.
9. **YouTube no entra en el experimento de ingresos.** El token de `what-a-show` ya se renovó (2026-12-16) y el procedimiento de renovación en Testing cada 6–7 días está documentado en `docs/medicion/03-youtube.md`; el etiquetado UTM de los 30 videos sigue en la SPEC 25 y no bloquea esta spec.
10. **Ventanas:** 14 días para mecanismo (CTR, CLS, LCP, fill), 28 días para decisión de lote y clics. No se mezclan ventanas de ingreso de 7 días con tráfico de 28.
11. **Sin umbral de fill inventado.** La línea base consolidada es 31,5 %; la acción depende de `requests`/`matched` y de la rama del gate de la SPEC 31. No se fija un 50 % como meta de la spec.

---

## Alcance

**Dentro:**

- **Fase 0 (medición):**
  - Aplicar/confirmar el filtro de tráfico interno de GA4 (`internal_dev`) según `docs/medicion/04-adsense-ga4-y-trafico-interno.md`.
  - Excluir `pagePath` `/admin/*` en las lecturas y documentar que GA4 no tiene filtro de datos por ruta (no corrige el historial; `/admin/albums/` ya es `noindex`).
  - Congelar en `docs/medicion/04-adsense-ga4-y-trafico-interno.md` la línea base de esta spec y la regla de lectura «sin centro de datos»; actualizar la cifra consolidada de fill (53/168 = 31,5 %, 12–15 dic) y dejar anotada la diferencia con el corte parcial del 15 dic (42/140).
  - Leer y registrar en la UI de AdSense `requests`, `matched` e `impressions` de los últimos 7 días, separando ramas A/B/C del gate de la SPEC 31 (2026-12-18).
- **Fase 1 (CTR no-home):**
  - **Álbumes y bandas accionables** (excluyendo `physical-graffiti` y `/bands/nirvana/` de la SPEC 30): overrides de metadatos en un módulo nuevo `src/lib/seo-batch-overrides.ts` con `title` (≤ 60) y `description?` (120–160) para banda y álbum; `band-seo.ts` y `album-seo.ts` los aplican sin cambiar la salida de páginas sin override. No se modifica `src/lib/seo-overrides.ts` ni su test. Páginas prioritarias por impresiones: álbumes `appetite-for-destruction` (578/0), `beggars-banquet` (364/0), `we-are-the-world-u-s-a-for-africa` (339/0), `gnr-lies` (330/2), `dangerous` (229/1), `thriller` (227/1), `nevermind` (221/0), `in-utero` (216/0), `bad` (187/0), `hot-space` (186/0), `let-it-bleed` (181/2), `the-spaghetti-incident` (171/0); bandas `guns-n-roses` (406/1), `pearl-jam` (181/0), `queen` (159/0), `michael-jackson` (113/0).
  - **Fichas libres** (solo las no incluidas en SPEC 30, SPEC 18 lote 1 ni el lote del 14 dic): `michael-jackson/i-just-cant-stop-loving-you` (283/1), `led-zeppelin/stairway-to-heaven` (81/1), `the-beatles/here-comes-the-sun` (17/0) y `the-rolling-stones/jumpin-jack-flash` (11/0). `estranged` queda diferida hasta el 1 de enero (lote 1). `content/seo/meta/<band>/<song>.json` + `scripts/apply-story-meta.ts` (dry-run, `--apply`, backup y manifiesto ya existentes); no se toca `bodyHtml`, `faqs`, `fact_sheet`, `short_*` ni `views`.
  - Verificación SERP de 10 consultas en EE. UU. (30–60 min) y una consulta por página objetivo antes/después. **No se espera al cierre de la SPEC 30** para este lote no solapado.
  - Grupo de control: páginas con volumen similar que no se tocan, definidas antes de aplicar y anotadas en la spec (para álbumes/bandas, páginas con 20–99 impresiones; para fichas, las 4 fuera del lote si se confirma que no están en otro experimento).
- **Fase 2 (inventario en álbumes y bandas, condicionada):**
  - Mover el `AdSlot` de cierre de `/bands/[band]/page.tsx` y `src/shared/sections/AlbumDetail.tsx` a una posición in-content: después de `BandInfo`/temas principales y de `AlbumShelf` en banda; después de «About the album» en álbum. Mantener `SLOT_HOME`, `minHeight="250px"`, `IntersectionObserver`, un solo bloque por página, sin cambios en `/`, `/read/*`, `/tags/*`, `/videos/*` ni TOP 20.
  - Medir `ad_slot_view`, `publisherAdImpressions`, CLS, LCP y engagement antes/después.
- **Fase 3 (fill):**
  - Acciones manuales en la UI de AdSense derivadas del diagnóstico (CMP, anuncios no personalizados, límites de anuncios, demanda por país). No se construye CMP propia ni se cambia `AdSenseScript` sin spec aparte.
- **Fase 4 (mantenimiento):**
  - Mantener la renovación periódica documentada de `what-a-show` (cada 6–7 días o al recibir `invalid_grant`; ya renovado y verificado el 2026-12-16) y registrar la fecha de la última renovación en `docs/medicion/03-youtube.md`.
  - Marcar el etiquetado UTM como pendiente de la SPEC 25, sin mezclarlo con los resultados de esta spec.
- **Documentación:** actualizar `docs/medicion/04-adsense-ga4-y-trafico-interno.md`, `docs/estrategia/01-seo.md`, `docs/estrategia/02-monetizacion-adsense.md`, `docs/README.md`, `CLAUDE.md` y `specs/TODO.md` al cerrar.

**Fuera:**

- Auto Ads, anclas, sticky móvil y anuncios en home o `/read/*` más allá de lo ya existente.
- CMP propia, cambios de cuenta AdSense, `ads.txt`, NPA por defecto o afiliados.
- Reescribir cuerpos de historias, crear fichas nuevas, traducir o publicar contenido (SPEC 18).
- Cambiar las plantillas globales de metadata de banda/álbum/historia; solo overrides medidos en el módulo del lote.
- Tocar las 5 fichas sprint y 7 control de la SPEC 30 antes de que cierre su lectura a 28 días, ni sus 2 overrides.
- Tocar las 4 fichas del lote del 14 dic (`black-dog`, `territorial-pissings`, `thriller`, `love-me-do`) antes del 29/30 dic, ni las 5 fichas del lote 1 de la SPEC 18 antes del 31 dic.
- Editar descripciones de YouTube, producir Shorts o cambiar el canal (SPEC 24/25/32).
- Prometer ingresos o llevar el gasto de AdSense como KPI de esta spec.
- Diagnosticar con certeza zero-click/AI Overviews sin la verificación SERP.

---

## Medición

### Línea base congelada (2026-12-16)

| Dato | Valor | Fuente / ventana |
| --- | ---: | --- |
| Clics GSC | 100 | GSC, 17 nov–14 dic |
| Impresiones GSC | 21.887 | GSC, 17 nov–14 dic |
| CTR GSC total | 0,46 % | GSC |
| CTR GSC no-home | **0,30 % (63/21.326)** | GSC |
| Clics GSC home | 37 / 561 (6,60 %) | GSC |
| Impresiones GSC `/albums/*` | 5.277 / 10 clics (0,19 %) | GSC |
| Impresiones GSC `/bands/*` | 1.578 / 3 clics (0,19 %) | GSC |
| Lote accionable álbumes + bandas (sin las 2 páginas SPEC 30) | **5.361 / 12 clics (0,224 %)** | GSC |
| Impresiones GSC `/read/*` | 14.138 / 44 clics (0,31 %) | GSC |
| Fichas libres del lote (4) | 392 / 2 clics (0,51 %) | GSC |
| Sesiones orgánicas Google | 116 (64,7 % interacción) | GA4, 17 nov–14 dic |
| Páginas vistas (sin centros de datos) | 800 (376 sesiones) | GA4, 17 nov–15 dic |
| Impresiones AdSense | 122 | GA4/AdSense, 2–15 dic |
| Ingreso AdSense | MXN 1,537951 | GA4/AdSense, 2–15 dic |
| Fill (`ad_impression ÷ ad_slot_view`) | **31,5 %** (53/168) | GA4, 12–15 dic |
| eCPM implícito | MXN 8,79 (post-SPEC 31) | GA4, 12–15 dic |
| RPM por página vista | MXN 2,79 (post-SPEC 31) | GA4, 12–15 dic |
| Clics AdSense | 0 | GA4, 2–15 dic |

### KPIs y gates

- **KPI principal:** CTR de páginas no-home en GSC a 28 días (línea base 0,30 %). Objetivo operativo del lote: **≥ 0,60 %** a 14 días y **≥ 0,80 %** a 28 días; si no sube, se revierte o se cambia el ángulo antes de ampliar.
- **KPI secundario:** clics GSC no-home y sesiones orgánicas de Google (línea base 63 clics y 116 sesiones/28 días). Se reporta el cambio absoluto, no solo el porcentaje.
- **KPI de mecanismo (álbumes/bandas):** `ad_slot_view` por página y `publisherAdImpressions` antes/después de mover el bloque; cobertura = impresiones ÷ PV en esas rutas.
- **KPI de mecanismo (fill):** `ad_impression ÷ ad_slot_view` a 7 días y `requests`/`matched` en la UI de AdSense. Sin umbral inventado: la línea base consolidada es 31,5 % (53/168, 12–15 dic); si el diagnóstico identifica una causa accionable, se aplica y se compara contra esa base; si no se mueve, se documenta la causa y no se abre fase 2.
- **Guardarraíles:** CLS ≤ 0,05 y LCP ≤ 2,5 s en ficha y en álbum/banda (`npm run perf:audit`, mediana de 3); engagement ≥ 20 % en el corte sin centros de datos; sin tres días seguidos con `ad_slot_view > 0` y `ad_impression = 0`; sin caída de CTR en home.
- **Regla de atribución:** el lote de CTR se lee contra su propio grupo de control y su fecha de aplicación. No se mezcla con la lectura de 14/28 días de la SPEC 30, ni con la del lote de metadatos del 14 dic (29/30 dic), ni con el lote 1 de la SPEC 18 (31 dic), ni con la SPEC 32.

### Ventanas y fechas

| Hito | Fecha | Salida |
| --- | --- | --- |
| Gate SPEC 31 (alimenta esta spec) | 2026-12-18 | Rama A/B/C y lectura de fill a 7 días |
| Fase 0 medición | 2026-12-17 → 2026-12-19 | Filtro interno, lectura AdSense y línea base escrita |
| Aplicación lote de CTR no solapado (álbumes/bandas + 4 fichas libres) | tras Fase 0 y verificación SERP (sin esperar a la SPEC 30) | Fecha real anotada en la spec |
| Lectura 14 días lote CTR | +14 días desde la aplicación | Mecanismo: CTR, CWV, sin regresión en control |
| Lectura 28 días lote CTR y decisión de ampliar | +28 días | Ampliar, ajustar o revertir |
| Lecturas de experimentos abiertos que bloquean ampliación | 29/30 dic (lote 14 dic), 31 dic (lote 1), 7 ene (SPEC 30) | Decidir si se incorporan páginas a la fase 1b |
| Lectura de reubicación de AdSlot | 14/28 días desde el despliegue | `ad_slot_view`, fill, impresiones y guardarraíles |

### Consultas reproducibles

```text
# GSC, 28 días terminados el 14 de diciembre (ajustar fechas al día de la lectura)
query_search_analytics
  site_url: "https://storiesbehindsongs.com/"
  start_date: "2026-11-17"
  end_date: "2026-12-14"
  dimensions: ["page"]              # o ["query"], ["date"], ["country"], ["device"]

# GSC por sección: filtrar page contiene /albums/, /bands/ o /read/

# GA4, ventana de anuncios
run_report
  property_id: "443516093"
  date_ranges: [{ start_date: "2026-12-02", end_date: "2026-12-15" }]
  dimensions: ["date"]
  metrics: ["screenPageViews","publisherAdImpressions","publisherAdClicks","totalAdRevenue"]

# GA4, fill
run_report
  property_id: "443516093"
  date_ranges: [{ start_date: "2026-12-12", end_date: "2026-12-15" }]
  dimensions: ["date","eventName"]
  metrics: ["eventCount"]
  dimension_filter: eventName in ["ad_slot_view","ad_impression"]

# GA4, tráfico válido (siempre excluir Singapur y China al leer)
run_report
  property_id: "443516093"
  date_ranges: [{ start_date: "2026-11-17", end_date: "2026-12-15" }]
  dimensions: ["country"]
  metrics: ["sessions","engagedSessions","screenPageViews"]
  dimension_filter: country no contiene ["Singapore","China"]
```

Registrar siempre si la lectura es «sin centro de datos», y excluir `hostName` `localhost`/`127.0.0.1` y `pagePath` `/admin/*`. GA4 no ofrece filtro de datos por `pagePath`; la exclusión de `/admin/*` es de análisis, no de historial.

---

## Plan de implementación

1. **Fase 0 — higiene de medición (0,5–1 día, P0).** Confirmar/aplicar el filtro interno de GA4; documentar la exclusión de `/admin/*` y el corte sin Singapur/China; leer `requests`/`matched`/`impressions` en AdSense y aplicar la rama del gate de la SPEC 31; escribir la línea base consolidada (fill 31,5 %) en `docs/medicion/04-adsense-ga4-y-trafico-interno.md`.
2. **Fase 1a — verificación SERP y auditoría de metadatos (1 día).** Comprobar 10 consultas en EE. UU. para álbumes/bandas accionables y las 4 fichas libres; listar título/description actuales y proponer nuevos con ángulo específico; fijar y anotar el grupo de control.
3. **Fase 1b — aplicar lote de CTR no solapado (1 día).** Crear `src/lib/seo-batch-overrides.ts` con `title`/`description?` y tests propios; conectar `band-seo.ts` y `album-seo.ts`; aplicar overrides de banda/álbum y `content/seo/meta/` de las 4 fichas; dry-run, `--apply`, backup y manifiesto; `npm test`, `lint`, `tsc` y build; despliegue único con fecha anotada.
4. **Fase 1c — lectura a 14 y 28 días (0,5 día cada una).** CTR por página, clics, posición, sesiones orgánicas y control; decisión de ampliar, ajustar o revertir. La ampliación a las páginas en experimento espera sus lecturas (29/30 dic, 31 dic, 7 ene).
5. **Fase 2 — reubicación de AdSlot en álbumes y bandas (0,5 día, condicionada).** Solo si el gate de fill no está en rama A. Mover el bloque existente; verificar un `<ins>` por página, ausencia de bloques en rutas excluidas, CWV con `npm run perf:audit` y eventos `ad_slot_view`/`ad_impression` a 14 días.
6. **Fase 3 — acciones de fill (manual, 0,5 día).** Aplicar solo las medidas que correspondan a la causa documentada; registrar fecha y efecto. Si la causa es CMP/demanda sin acción posible en el sitio, se documenta y se cierra la palanca.
7. **Fase 4 — mantenimiento YouTube (manual).** Mantener la renovación periódica de `what-a-show` cada 6–7 días según `docs/medicion/03-youtube.md`; no mezclar con las métricas de la spec.
8. **Cierre.** Actualizar docs, `CLAUDE.md` y `specs/TODO.md`; archivar la spec en `specs/implementados/` cuando se complete la lectura y la decisión.

---

## Criterios de aceptación

1. La línea base de la spec está escrita con fecha y fuente, con el corte «sin centro de datos» y la exclusión de `/admin/*` documentados.
2. El filtro de tráfico interno de GA4 está aplicado o su estado documentado; las lecturas de sesiones de esta spec no usan el bruto con Singapur/China.
3. Existe una lectura de `requests`/`matched`/`impressions` de AdSense con fecha y la rama del gate de la SPEC 31 aplicada; si es rama A, la Fase 2 queda bloqueada y escrita como tal.
4. El lote de CTR de álbumes/bandas accionables y las 4 fichas libres tiene: verificación SERP, lista de URLs, metadatos antes/después, grupo de control, backup y fecha de aplicación; usa un módulo nuevo de overrides con soporte de descripción y no modifica `src/lib/seo-overrides.ts` ni su test.
5. Ninguna de las 12 fichas sprint/control de la SPEC 30 ni sus 2 overrides se modifica antes de cerrar su lectura a 28 días; tampoco las 4 fichas del lote del 14 dic antes del 29/30 dic ni las 5 del lote 1 de la SPEC 18 antes del 31 dic.
6. En álbumes y bandas hay exactamente un `AdSlot` por página, fuera del primer viewport, con `minHeight` reservado y sin Auto Ads/anclas/sticky; `/`, `/read/*`, `/tags/*`, `/videos/*`, `/about/`, `/search/` y `/favorites/` no ganan bloques.
7. `npm run lint`, `npx tsc --noEmit`, `npm test` y `npm run build` en verde.
8. `npm run perf:audit` mantiene CLS ≤ 0,05 y LCP ≤ 2,5 s en ficha y en álbum/banda tras la reubicación.
9. La lectura a 14/28 días existe con una decisión escrita: ampliar, ajustar, revertir o cerrar, con su fecha.
10. `docs/medicion/04-adsense-ga4-y-trafico-interno.md`, `docs/estrategia/01-seo.md`, `docs/estrategia/02-monetizacion-adsense.md`, `docs/README.md`, `CLAUDE.md` y `specs/TODO.md` reflejan el resultado.
11. El token de `what-a-show` queda renovado y el procedimiento de renovación periódica en Testing documentado en `docs/medicion/03-youtube.md`; cualquier fallo futuro queda con fecha y responsable.

---

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El lote de CTR se atribuye el efecto de la SPEC 30, la SPEC 32, el lote del 14 dic o el lote 1 de la SPEC 18 | No tocar sus páginas; usar grupo de control propio y registrar fecha de aplicación; ampliar solo tras sus lecturas (29/30 dic, 31 dic, 7 ene). |
| Un override nuevo rompe el test de la SPEC 30 o altera páginas no objetivo | Módulo separado `seo-batch-overrides.ts`, tests propios y prueba de que las páginas sin override conservan exactamente su metadata actual. |
| El salto de impresiones es de baja intención / zero-click y el CTR no se mueve | Verificación SERP previa; si no hay clic posible, se documenta y la palanca pasa a contenido citable/TOP, no a más metadatos. |
| Cambiar títulos empeora posición o CTR | Cambio por lotes con backup y reversión; lectura a 14 días con control; no se tocan plantillas globales. |
| Mover el bloque de anuncio hunde LCP/CLS o el engagement | Solo un bloque por página, después del contenido introductorio, carga diferida y altura reservada; `perf:audit` y reversión si falla. |
| El fill sigue en 31,5 % y añadir inventario solo empeora UX | Fase 2 condicionada al gate de la SPEC 31; primero diagnosticar `requests`/`matched`; no añadir bloques nuevos. |
| AdSense está en rama A (cuenta/política/CMP) | Se detiene la Fase 2 y se escala a AdSense con el diagnóstico escrito; la spec no toca densidad. |
| La métrica de sesiones sigue contaminada | Regla de lectura sin Singapur/China + filtro interno + exclusión `/admin/*`; GSC como árbitro de adquisición. |
| Se confunde el ingreso con crecimiento | El run-rate está escrito (~MXN 3,3–3,6/mes) y los escenarios de fill/CTR se reportan como aritmética, no como promesa. |
| El token de YouTube bloquea la lectura del canal ES | Tarea manual separada; no bloquea los KPIs de esta spec. |

---

## Referencias

- `docs/estrategia/01-seo.md`
- `docs/estrategia/02-monetizacion-adsense.md`
- `docs/estrategia/07-adquisicion-youtube-y-search.md`
- `docs/estrategia/04-experimentos-contenido.md` (lote 1 y lote del 14 dic)
- `docs/medicion/03-youtube.md` (renovación periódica de `what-a-show` en Testing)
- `docs/medicion/04-adsense-ga4-y-trafico-interno.md`
- `docs/medicion/05-linea-base-adquisicion.md`
- `specs/implementados/29-ingresos-adsense.md`
- `specs/implementados/30-ctr-y-top-20-nirvana.md`
- `specs/implementados/31-ingresos-fill-cmp-e-inventario.md`
- `specs/implementados/32-top-the-beatles-songs.md`
- `specs/TODO.md`

---

## Registro de implementación (2026-12-16)

> **Estado de esta pasada:** código, metadatos, pruebas y documentación
> desplegados el 2026-12-16 desde la rama
> `spec-33-crecimiento-organico-ctr-fill-medicion`; pendientes el filtro
> interno de GA4, la lectura de `requests`/`matched` del gate y las ventanas de
> lectura. La spec no se archiva todavía.

### Decisiones de ejecución y desviaciones documentadas

- **Tamaño real de la base:** hay **8 bandas y 32 álbumes** (no 9 bandas). De
  las 9 URLs `/bands/*` que devuelve GSC, una es `/bands/` (índice, 6
  impresiones) y otra `/bands/nirvana/top-20/` (SPEC 30, 26 impresiones); las
  páginas de banda accionables son **7**. El índice y el TOP 20 no usan
  `band-seo.ts` y quedan fuera.
- **Lote y control:** para respetar el grupo de control de 20–99 impresiones
  que pide la spec, el lote se aplica a las páginas accionables con **≥ 100
  impresiones** (17 álbumes y 4 bandas: las 12 + 4 prioritarias y 5 páginas de
  la franja 103–145). Las **14 páginas con 20–99 impresiones** (12 álbumes y 2
  bandas; 629 impresiones y 1 clic) quedan sin tocar como control. Las 2 páginas
  de 7–15 impresiones (`queen/news-of-the-world` y
  `queen/a-night-at-the-opera`) quedan fuera como cola para fase 1b. El lote de
  álbumes/bandas mide **4.678 impresiones y 10 clics**; con las 4 fichas libres
  (392/2), el lote total mide **5.070 impresiones y 12 clics** (no los
  5.361/12 del total accionable, que incluye el control y la cola).
- **Fichas de control:** los paneles abiertos (7 de control de la SPEC 30, 4
  del lote del 14 dic y 5 del lote 1 de la SPEC 18) no se tocan. No hay otras
  4 fichas comparables fuera de experimentos: las 2 únicas restantes con
  impresiones (`nirvana/aneurysm` y `nirvana/come-as-you-are`, 1 impresión cada
  una) tampoco se tocan.
- **Verificación SERP:** la comprobación de 10 consultas en EE. UU. no pudo
  ejecutarse el 2026-12-16; la herramienta de búsqueda devolvió «No search
  results found» en las 10 (`appetite for destruction album`,
  `beggars banquet album`, `we are the world usa for africa`,
  `guns n roses genre`, `pearl jam genre`, `queen band genre`,
  `i just can't stop loving you siedah garrett`, `stairway to heaven history`,
  `here comes the sun meaning`, `jumpin jack flash meaning`). La intención de
  consultas de GSC se usó como aproximación, no como sustituto. No se usa
  «zero-click/AI Overviews» como hecho sin evidencia. El usuario confirmó el
  2026-12-16 que no puede validar el SERP de EE. UU. por ahora y eligió aplicar
  y desplegar documentando la limitación. **Dispensa explícita del usuario
  (2026-12-29):** «Para el tema del SERP de EEUU solicito la dispensa de forma
  explícita». El intento anti-bot del 2026-12-18 en
  `docs/estrategia/08-triage-consultas-ctr-2026-12-18.md` queda como intento
  documentado; la verificación no se presenta como hecha y la dispensa cubre
  el criterio 4 de esta spec y el gate SERP de SPEC 34.
- **Aplicación de metadatos:** ejecutado `npm run meta:apply -- --apply` el
  **2026-12-16 16:35 UTC**: **4 update, 0 conflict**; backup en
  `content/seo/meta/backup/2026-12-16T16-35-03-512Z/meta.json`, manifiesto
  actualizado y segunda pasada de dry-run con **13 noop**. El lote de
  álbumes/bandas se desplegó con el merge de la rama a `main` (Railway
  autodeploy). Fecha de aplicación registrada: **2026-12-16**.
- **Gate de fill:** la UI de AdSense mezcla los 2 sitios de la cuenta y sus
  totales no sirven como lectura por sitio. GA4 confirma 122 impresiones, 0
  clics, MXN 1,537951 y fill 31,5 % (53/168) para `storiesbehindsongs.com`; no
  expone `requests`/`matched`. El gate del 2026-12-18 se resolvió con la
  lectura filtrada del 2026-12-16 (rama B) y el 2026-12-28 se añadió la lectura
  real con `sbs-adsense` (21–27 dic: 267 solicitudes / 72 coincidentes / 68
  impresiones / MXN 0,74 / 74,63 % visibilidad; ver
  `docs/medicion/04`).
- **Filtro interno GA4:** el usuario confirmó el 2026-12-16 que no está creado;
  quedan los pasos manuales de `docs/medicion/04-adsense-ga4-y-trafico-interno.md`.
- **Fase 0:** línea base y regla «sin centro de datos» congeladas en
  `docs/medicion/04-adsense-ga4-y-trafico-interno.md`. El usuario creó el
  2026-12-16 dos filtros de datos de tipo **Tráfico de nombre de host web**:
  `internal_dev_localhost` (`localhost`) **Activo** e `internal_dev_loopback`
  (`127.0.0.1`) **Activo** (confirmado por el usuario el 2026-12-28; el registro
  del 16 dic lo daba como Pruebas; no verificable por API).
  La lectura de AdSense del 2026-12-16 (informe Sites, fila
  `storiesbehindsongs.com`, últimos 7 días) da **417 solicitudes, 98
  coincidentes, 23,50 % de cobertura, 96 impresiones, 0 clics y MXN 0,87**
  (GA4 9–15 dic: 83 impresiones, 0 clics, MXN 0,836667). Con peticiones y
  anuncios coincidentes, cuenta Ready/policy sin problemas/CMP publicada y
  fill 31,5 %, el gate queda en **rama B** (no rama A). El bloque de cierre de
  álbumes/bandas tiene `ad_slot_view` casi nulo: **10 de 168** eventos del
  12–15 dic en detalle de álbum/banda (5 + 5), más 1 en TOP 20. Se cumple la
  condición para la Fase 2, pendiente de autorización/despliegue.
- **Fase 2 ejecutada (2026-12-16):** rama
  `spec-33-fase2-reubicacion-adslot`, commit `7007983`, merge a `main` y
  Railway deployment `SUCCESS` a las `2026-12-16T19:38:32Z`. Se movió el único
  `AdSlot` de cierre de `src/app/bands/[band]/page.tsx` (ahora tras `AlbumShelf`,
  antes de `Recent Articles`) y de `src/shared/sections/AlbumDetail.tsx` (ahora
  tras «About the album», antes de `Stories from this album`/`Sources`).
  `SLOT_HOME`, `minHeight="250px"`, `IntersectionObserver` y un bloque por
  página se mantienen. Verificación en producción: álbum y banda con 1 `<ins>`
  y 1 `data-ad-slot`; `/about/` y `/search/` con 0; `/` con 3 y ficha con 4
  sin cambios. `lint`, `tsc`, `test` (225/225) y `build` en verde.
- **Perf audit (2026-12-16):** CLS 0,003 en álbum y banda (≤ 0,05, pasa). LCP
  móvil simulado: álbum mediana 5.376 ms (2 corridas válidas; una falló por
  error de protocolo de Chrome), banda mediana 2.531 ms; ambos superan 2,5 s.
  La ficha `/read/guns-n-roses/patience/` no tocada por la Fase 2 también falla
  con `npm run perf:audit` (LCP 5.806 ms, CLS 0,095, Performance 44), y el
  comando agotó timeout en la home. El fallo de LCP/CLS es del sitio/entorno y
  no se atribuye a la reubicación, pero el guardarraíl LCP ≤ 2,5 s **no queda
  en verde**; queda re-medir con CrUX/otra red y decidir mantener o revertir.
- **Lectura de campo/CrUX (2026-12-28):** PageSpeed Insights móvil devolvió
  **«No hay datos»** para las tres URLs consultadas: álbum
  `/albums/guns-n-roses/use-your-illusion-i/`, banda `/bands/guns-n-roses/` y
  control `/read/guns-n-roses/patience/`. No hay p75 de campo disponible por
  volumen insuficiente; falta la decisión explícita (mantener con waiver o
  revertir) para el criterio 8.
- **Re-medición de producción (2026-12-28):** `npm run perf:audit` (móvil
  simulado, 3 corridas) sobre `/read/guns-n-roses/patience/` (control no
  tocado por la Fase 2): **Performance 46, LCP 5.890 ms, TBT 3.575 ms, CLS
  0,095, peso 0,89 MiB, 59 peticiones**; todos incumplen los presupuestos de
  SPEC 22. La ejecución de la home se interrumpió por timeout de DevTools
  (`CSS.enable`) y no tiene dato válido en esta pasada. El control falla
  también en producción, lo que refuerza que el LCP/CLS no es imputable a la
  reubicación del `AdSlot`; el dato de campo sigue sin existir.
- **Decisión criterio 8 — mantener con waiver (2026-12-28, decisión del
  usuario):** se **mantiene** la reubicación del `AdSlot` de la Fase 2 (commit
  `7007983`) con **waiver** del umbral absoluto LCP ≤ 2,5 s, con esta
  evidencia: PSI móvil sin datos de campo («No hay datos») en álbum, banda y
  control; `perf:audit` en producción (control `patience` no tocado) con
  Performance 46, LCP 5.890 ms, TBT 3.575 ms, CLS 0,095 y 59 peticiones;
  local 16 dic con CLS 0,003 en álbum/banda (pasa) y LCP 5.376/2.531 ms, con
  el control `patience` en 5.806 ms. **Condiciones:** desde el 2027-01-14 rige
  el guardarraíl relativo local (+10 % o +100 ms, el mayor) + CLS ≤ 0,05
  absoluto; revertir si CLS > 0,05, si el LCP relativo empeora o si CrUX
  muestra LCP > 2,5 s atribuible a la reubicación. **Revisión:** cuando CrUX
  tenga datos o en la revisión del 2027-03-18.
- **Fase 4:** la renovación de `what-a-show` y el procedimiento de Testing ya
  están registrados en `docs/medicion/03-youtube.md` (última renovación
  verificada 2026-12-16 15:24 UTC); el etiquetado UTM sigue en la SPEC 25.
- **Verificación local:** `npm test` (225/225), `npm run lint` (0 errores, 4
  warnings preexistentes), `npx tsc --noEmit` y `npm run build` en verde.

### Archivos del lote

- `src/lib/seo-batch-overrides.ts` (nuevo): overrides de banda/álbum con
  `title` y `description?`.
- `src/lib/seo-batch-overrides.test.ts` (nuevo): claves kebab-case, títulos
  ≤ 60 únicos, descripciones 120–160, sin solapamiento con SPEC 30.
- `src/lib/band-seo.ts` y `src/lib/album-seo.ts`: consultan el override de
  SPEC 30 primero y el del lote después; las páginas sin override conservan su
  plantilla.
- `src/lib/seo-metadata.test.ts`: se mantienen las pruebas de la SPEC 30 y se
  añaden las del lote y la plantilla de control. `src/lib/seo-overrides.ts` y
  `src/lib/seo-overrides.test.ts` no se modificaron.
- `content/seo/meta/michael-jackson/i-just-cant-stop-loving-you.json`,
  `content/seo/meta/led-zeppelin/stairway-to-heaven.json`,
  `content/seo/meta/the-beatles/here-comes-the-sun.json` y
  `content/seo/meta/the-rolling-stones/jumpin-jack-flash.json`.
- `package.json`: añade el test nuevo a `npm test`.
- `docs/medicion/04-adsense-ga4-y-trafico-interno.md`,
  `docs/estrategia/01-seo.md`, `docs/estrategia/02-monetizacion-adsense.md`,
  `docs/estrategia/04-experimentos-contenido.md`, `docs/README.md`,
  `CLAUDE.md` y `specs/TODO.md`.

### Baseline del lote (GSC, 2026-11-17 → 2026-12-14)

| Grupo | Páginas | Impresiones | Clics | CTR |
| --- | ---: | ---: | ---: | ---: |
| Lote álbumes/bandas (≥ 100 imp) | 21 | 4.678 | 10 | 0,21 % |
| Lote fichas libres | 4 | 392 | 2 | 0,51 % |
| **Lote total** | **25** | **5.070** | **12** | **0,24 %** |
| Control álbumes/bandas (20–99 imp) | 14 | 629 | 1 | 0,16 % |
| Cola sin tocar (7–15 imp) | 2 | 22 | 0 | 0 % |
| `/bands/` y TOP 20 (fuera de `band-seo`) | 2 | 32 | 0 | 0 % |
| **Accionable completo de la spec** | **39** | **5.361** | **12** | **0,224 %** |

### Control de álbumes y bandas (sin tocar)

- **Álbumes (12):** `guns-n-roses/use-your-illusion-ii` (83),
  `the-beatles/let-it-be` (79), `queen/the-game` (73),
  `queen/a-day-at-the-races` (55), `nirvana/incesticide` (50),
  `queen/sheer-heart-attack` (37), `queen/the-works` (35),
  `led-zeppelin/led-zeppelin-iv` (32), `led-zeppelin/led-zeppelin-ii` (29),
  `queen/jazz` (29), `led-zeppelin/led-zeppelin-iii` (26),
  `nirvana/mtv-unplugged-in-new-york` (20).
- **Bandas (2):** `/bands/the-rolling-stones/` (46) y
  `/bands/the-beatles/` (35).
- **Cola fuera del lote:** `queen/a-night-at-the-opera` (15) y
  `queen/news-of-the-world` (7).
- **Fichas:** no se tocan las 5 sprint y 7 control de la SPEC 30, las 4 del lote
  del 14 dic ni las 5 del lote 1 de la SPEC 18.

### Metadatos antes/después

Fecha de preparación: **2026-12-16**. Aplicación en base y despliegue: ejecutados el 2026-12-16 documentando la ausencia de verificación SERP; **dispensa explícita del usuario concedida el 2026-12-29** (ver más abajo). Los valores «antes» son la plantilla vigente antes de la rama; los «después» son los overrides del módulo o el JSON de `content/seo/meta/`.

#### Bandas (4)

| URL | Antes | Después |
| --- | --- | --- |
| `/bands/guns-n-roses/` | **T:** Guns N Roses Song Stories<br>**D:** Guns N' Roses is an American hard rock band, formed on the Sunset Strip of Hollywood, in Los Angeles in 1985. The group's name was born from the fusion of two… | **T:** Guns N' Roses: Genre, Origin & Band History<br>**D:** Guns N' Roses formed in Los Angeles in 1985, blending hard rock, punk and metal. Explore their genre, name origin and band history. |
| `/bands/pearl-jam/` | **T:** Pearl Jam Song Stories<br>**D:** Pearl Jam is a grunge band formed in Seattle, United States in 1990. | **T:** Pearl Jam: Seattle Grunge Band Origin & Genre<br>**D:** Pearl Jam formed in Seattle in 1990, with Eddie Vedder turning early demo tapes into songs. Explore their grunge genre, origins and story. |
| `/bands/queen/` | **T:** Queen Song Stories<br>**D:** Queen is a British rock band formed in 1970 in London, originally consisting of singer and pianist Freddie Mercury, guitarist Brian May, drummer Roger Taylor,… | **T:** Queen: British Rock Band History, Genre & Songs<br>**D:** Queen formed in London in 1970 around Freddie Mercury, Brian May and Roger Taylor, with John Deacon joining a year later. Explore their rock genre and songs. |
| `/bands/michael-jackson/` | **T:** Michael Jackson Song Stories<br>**D:** Michael Joseph Jackson was an American singer, songwriter, producer, and dancer who was born in the city of Gary, Indiana. Also known as the King of Pop, he… | **T:** Michael Jackson: King of Pop Story, Songs & Albums<br>**D:** Michael Jackson was born in Gary, Indiana, and rose from the Jackson 5 to become the King of Pop. His life, songs, albums and story. |

#### Álbumes (17)

| URL | Antes | Después |
| --- | --- | --- |
| `/albums/guns-n-roses/appetite-for-destruction/` | **T:** Appetite for Destruction by Guns N Roses (1987) — Full Album<br>**D:** Appetite for Destruction is the debut studio album by American hard rock band Guns N' Roses, released on July 21, 1987, by Geffen Records. The album was… | **T:** Appetite for Destruction (1987): Album Story & Songs<br>**D:** Guns N' Roses' 1987 debut, produced by Mike Clink, slowly became a rock landmark. Its story, songs and rise to 18× platinum. |
| `/albums/the-rolling-stones/beggars-banquet/` | **T:** Beggars Banquet by The Rolling Stones (1968) — Full Album<br>**D:** Beggars Banquet is the seventh studio album by the English rock band the Rolling Stones, released on 6 December 1968 by Decca Records in the United Kingdom and… | **T:** Beggars Banquet (1968): Rolling Stones Album Story<br>**D:** The Rolling Stones' 1968 album marked a return to blues rock under producer Jimmy Miller, with Sympathy for the Devil and Street Fighting Man. |
| `/albums/michael-jackson/we-are-the-world-u-s-a-for-africa/` | **T:** We Are the World: U.S.A. for Africa by Michael Jackson (1985) — Full Album<br>**D:** "We Are the World" is a charity single recorded by the supergroup USA for Africa in 1985. It was written by Michael Jackson and Lionel Richie and produced by… | **T:** We Are the World (1985): USA for Africa Story<br>**D:** How Michael Jackson and Lionel Richie wrote We Are the World in one night, then recorded it with 45 stars for famine relief in Ethiopia. |
| `/albums/guns-n-roses/gnr-lies/` | **T:** GNR Lies by Guns N Roses (1988) — Full Album<br>**D:** G N' R Lies (also known simply as Lies) is the second studio album by American hard rock band Guns N' Roses, released by Geffen Records on November 29, 1988.… | **T:** G N' R Lies (1988): Guns N' Roses Album Story<br>**D:** Guns N' Roses' second album paired acoustic songs with live tracks and featured Patience. Its story, songs and place in the band's history. |
| `/albums/michael-jackson/dangerous/` | **T:** Dangerous by Michael Jackson (1991) — Full Album<br>**D:** Dangerous is the eighth studio album by the American singer Michael Jackson, released through Epic Records on November 21, 1991. It was released four years… | **T:** Dangerous (1991): Michael Jackson Album Story & Songs<br>**D:** Michael Jackson's 1991 album moved into new jack swing with Teddy Riley after parting with Quincy Jones. Its story, songs and Black or White. |
| `/albums/michael-jackson/thriller/` | **T:** Thriller by Michael Jackson (1982) — Full Album<br>**D:** Thriller is the sixth studio album by the American singer Michael Jackson. It was released on November 29, 1982, through Epic Records. It was produced by… | **T:** Thriller (1982): Michael Jackson Album Story & Songs<br>**D:** Michael Jackson's Thriller, produced by Quincy Jones, became the best-selling album of all time. The story, songs, videos and Grammy wins. |
| `/albums/nirvana/nevermind/` | **T:** Nevermind by Nirvana (1991) — Full Album<br>**D:** Nevermind is the second studio album by the American rock band Nirvana, released on September 24, 1991, by DGC Records. Produced by Butch Vig, it was the… | **T:** Nevermind (1991): Nirvana Album Story & Songs<br>**D:** Nirvana's second album, produced by Butch Vig, brought grunge into the mainstream with Smells Like Teen Spirit. The story, songs and impact. |
| `/albums/nirvana/in-utero/` | **T:** In Utero by Nirvana (1993) — Full Album<br>**D:** In Utero is the third and final studio album by American rock band Nirvana, first released on September 13, 1993 in the UK and Europe, and internationally on… | **T:** In Utero (1993): Nirvana Album Story & Songs<br>**D:** Nirvana hired Steve Albini to make In Utero rawer than Nevermind. The story behind the album, its songs and why it was their final studio record. |
| `/albums/michael-jackson/bad/` | **T:** Bad by Michael Jackson (1987) — Full Album<br>**D:** Bad is the seventh studio album by the American singer Michael Jackson. It was released on August 31, 1987, by Epic Records. Highly anticipated, the album took… | **T:** Bad (1987): Michael Jackson Album Story & Songs<br>**D:** Michael Jackson's Bad reunited him with Quincy Jones and produced five number-one hits, from Bad to Dirty Diana. The story, songs and tour. |
| `/albums/queen/hot-space/` | **T:** Hot Space by Queen (1982) — Full Album<br>**D:** Hot Space is the tenth studio album by the British rock band Queen. It was released on 4 May 1982 by EMI Records[11] in the United Kingdom and by Elektra… | **T:** Hot Space (1982): Queen's Dance Album Story & Songs<br>**D:** Queen shifted toward disco, funk and synth-pop on Hot Space, the 1982 album with Under Pressure and Body Language. Its story and songs. |
| `/albums/the-rolling-stones/let-it-bleed/` | **T:** Let it Bleed by The Rolling Stones (1969) — Full Album<br>**D:** Let It Bleed is the eighth studio album by the English rock band the Rolling Stones, released on 28 November 1969 by London Records in the United States and on… | **T:** Let It Bleed (1969): Rolling Stones Album Story<br>**D:** The Rolling Stones' Let It Bleed followed Beggars Banquet with Gimme Shelter and You Can't Always Get What You Want. Its story and songs. |
| `/albums/guns-n-roses/the-spaghetti-incident/` | **T:** The Spaghetti Incident by Guns N Roses (1993) — Full Album<br>**D:** "The Spaghetti Incident?" is the fifth studio album by the American hard rock band Guns N' Roses. The album is composed of covers of older songs mostly in the… | **T:** The Spaghetti Incident? (1993): Guns N' Roses Covers<br>**D:** Guns N' Roses' fifth album was a set of punk and hard rock covers, with Gilby Clarke replacing Izzy Stradlin. Its story, songs and place in the band. |
| `/albums/guns-n-roses/use-your-illusion-i/` | **T:** Use Your Illusion I by Guns N Roses (1991) — Full Album<br>**D:** Use Your Illusion I is the third studio album by American hard rock band Guns N' Roses, released by Geffen Records on September 17, 1991, the same day as its… | **T:** Use Your Illusion I (1991): Guns N' Roses Album Story<br>**D:** Released alongside Use Your Illusion II, Guns N' Roses' 1991 album added Dizzy Reed and Matt Sorum. Its story, songs and supporting tour. |
| `/albums/michael-jackson/off-the-wall/` | **T:** Off The Wall by Michael Jackson (1979) — Full Album<br>**D:** Off the Wall is the fifth studio album by the American singer Michael Jackson, released on August 10, 1979, by Epic Records. It was Jackson's first album… | **T:** Off the Wall (1979): Michael Jackson Album Story<br>**D:** Michael Jackson's first album with Quincy Jones, Off the Wall, mixed disco, pop and funk and gave him four Top 10 hits. Its story and songs. |
| `/albums/pearl-jam/vs/` | **T:** Vs. by Pearl Jam (1993) — Full Album<br>**D:** Vs. (pronounced versus) is the second studio album by American rock band Pearl Jam, released on October 11, 1993 in the United Kingdom and on October 19 in the… | **T:** Vs. (1993): Pearl Jam's Second Album Story & Songs<br>**D:** Pearl Jam's Vs. followed Ten with a rawer sound, producer Brendan O'Brien and record first-week sales. Its story, songs and chart run. |
| `/albums/nirvana/bleach/` | **T:** Bleach by Nirvana (1989) — Full Album<br>**D:** Bleach is the debut studio album by the American rock band Nirvana, released on June 15, 1989, by Sub Pop. It was recorded at Reciprocal Recording in Seattle… | **T:** Bleach (1989): Nirvana's Debut Album Story & Songs<br>**D:** Nirvana's debut Bleach was recorded on a tiny budget for Sub Pop with Jack Endino. Its story, songs, drummer and the title's origin. |
| `/albums/pearl-jam/ten/` | **T:** Ten by Pearl Jam (1991) — Full Album<br>**D:** Ten is the debut studio album by American rock band Pearl Jam, released on August 27, 1991,[2] through Epic Records. Following the dissolution of their… | **T:** Ten (1991): Pearl Jam's Debut Album Story & Songs<br>**D:** Pearl Jam's Ten turned Eddie Vedder's lyrics and the band's demos into grunge hits like Alive, Even Flow and Jeremy. Its story and songs. |

#### Fichas libres (4)

| URL | Antes | Después |
| --- | --- | --- |
| `/read/michael-jackson/i-just-cant-stop-loving-you/` | **T:** I Just Can't Stop Loving You by Michael Jackson (plantilla, `seoTitle` null)<br>**D:** primera frase del subtítulo/FAQ (plantilla, `seoDescription` null) | **T:** I Just Can't Stop Loving You: The Siedah Garrett Duet<br>**D:** Michael Jackson wrote I Just Can't Stop Loving You for Bad and chose Siedah Garrett after Barbra Streisand and Whitney Houston declined the duet. |
| `/read/led-zeppelin/stairway-to-heaven/` | **T:** Stairway to Heaven by Led Zeppelin (plantilla, `seoTitle` null)<br>**D:** primera frase del subtítulo/FAQ (plantilla, `seoDescription` null) | **T:** Stairway to Heaven: Led Zeppelin's Song Story & Meaning<br>**D:** Why Led Zeppelin's Stairway to Heaven took almost a year to shape, what its lyrics mean and how a little-known live song became their anthem. |
| `/read/the-beatles/here-comes-the-sun/` | **T:** Here Comes the Sun by The Beatles (plantilla, `seoTitle` null)<br>**D:** primera frase del subtítulo/FAQ (plantilla, `seoDescription` null) | **T:** Here Comes the Sun: George Harrison's Meaning & Story<br>**D:** George Harrison wrote Here Comes the Sun at Eric Clapton's home after escaping a business meeting. The story, meaning and recording of the song. |
| `/read/the-rolling-stones/jumpin-jack-flash/` | **T:** Jumpin' Jack Flash by The Rolling Stones (plantilla, `seoTitle` null)<br>**D:** primera frase del subtítulo/FAQ (plantilla, `seoDescription` null) | **T:** Jumpin' Jack Flash: The Rolling Stones Song Story & Meaning<br>**D:** Keith Richards wrote Jumpin' Jack Flash after a rainy night at his country house and a gardener named Jack. The story behind the lyrics and meaning. |


### Pendientes al cerrar esta pasada

1. ~~Ejecutar la verificación SERP de EE. UU. (10 consultas) cuando haya acceso
   a un SERP localizado; si no hay resultado orgánico clicable, documentar y
   reconsiderar el lote en la siguiente iteración.~~ **Dispensa explícita
   concedida por el usuario el 2026-12-29** («Para el tema del SERP de EEUU
   solicito la dispensa de forma explícita»); la verificación no se ejecutó y
   no se presenta como hecha. Queda documentada la limitación (intento
   anti-bot del 2026-12-18 y ausencia de SERP localizado).
2. Fase 2 desplegada el 2026-12-16 (commit `7007983`): bloque reubicado y
   verificado en producción (1 `<ins>` por álbum/banda, 0 en `/about/` y
   `/search/`, home/ficha sin cambios). **Decisión de LCP (2026-12-28):**
   mantener con waiver (PSI móvil sin datos de campo; control `patience` falla
   también en producción; CLS 0,003 en álbum/banda). Pendiente: leer
   `ad_slot_view`, `publisherAdImpressions`, CLS, LCP y engagement a 14 días
   desde el despliegue (2026-12-30).
3. Lectura a 14 y 28 días del lote contra el control y decisión escrita
   (ampliar, ajustar, revertir o cerrar); no mezclar con las lecturas de la
   SPEC 30, SPEC 32, lote del 14 dic ni lote 1.
4. ~~Validar `internal_dev_loopback` (`127.0.0.1`) tras 24–36 h y pasarlo a
   **Activo**~~; `internal_dev_localhost` (`localhost`) ya está **Activo** desde
   el 2026-12-16. **2026-12-28:** el usuario confirmó que
   `internal_dev_loopback` ya estaba **Activo** (no verificable por API).

---

## Evaluación de cierre (2026-12-21)

Revisada tras el grilling de SPEC 35 (`specs/35-ingresos-adsense-estrategia-enfoque-mixto.md`).
**No se puede cerrar ni mover a `specs/implementados/` todavía.** El código y
el despliegue están hechos, pero quedan criterios de aceptación ligados a
ventanas, LCP y SERP que SPEC 35 no absorbe.

| Criterio | Estado al 2026-12-21 | Qué falta |
| ---: | --- | --- |
| 1. Línea base escrita con fecha/fuente, corte limpio y exclusión `/admin/*` | ✅ Cumplido | — |
| 2. Filtro interno GA4 aplicado o estado documentado; lecturas sin bruto SG/CN | ✅ Cumplido (2026-12-28) | `internal_dev_localhost` e `internal_dev_loopback` están **Activo**; el segundo confirmado por el usuario el 2026-12-28 (no verificable por API). Las lecturas siguen aplicando la regla sin centro de datos. |
| 3. Lectura `requests`/`matched`/`impressions` de AdSense con fecha y rama del gate aplicada | ✅ Cumplido | Lectura 2026-12-16 (rama B) y Fase 2 desplegada el 2026-12-16. |
| 4. Lote CTR con verificación SERP, URLs, antes/después, control, backup y fecha; módulo nuevo sin tocar `seo-overrides` | ✅ Cumplido con **dispensa explícita** (2026-12-29) | URLs, metadatos, control, backup (2026-12-16T16-35-03-512Z), fecha y módulo están; la verificación SERP de 10 consultas no se ejecutó (intento anti-bot del 2026-12-18 documentado) y el usuario concedió la dispensa explícita el 2026-12-29 («Para el tema del SERP de EEUU solicito la dispensa de forma explícita»). La limitación se mantiene documentada y no se presenta como verificación hecha. |
| 5. No tocar fichas Sprint/control SPEC 30, lote 14 dic ni lote 1 SPEC 18 antes de sus lecturas | ✅ Cumplido hasta hoy | Mantener hasta 29/30 dic, 31 dic y 7 ene. |
| 6. Un solo `AdSlot` por álbum/banda, fuera del primer viewport, con `minHeight`, sin Auto Ads/anclas/sticky; rutas excluidas sin bloques | ✅ Cumplido y verificado en producción (1 `<ins>` por página; 0 en `/about/` y `/search/`) | — |
| 7. `lint`, `tsc`, `test`, `build` en verde | ✅ Cumplido (2026-12-16) | — |
| 8. `perf:audit` mantiene CLS ≤0,05 y LCP ≤2,5 s en ficha y álbum/banda tras la reubicación | ✅ Cumplido con **waiver** (2026-12-28, decisión del usuario) | CLS 0,003 en álbum/banda (pasa); LCP local > 2,5 s también en el control `patience` (5.806 ms), y `perf:audit` de producción (2026-12-28) da sobre `patience` Performance 46, LCP 5.890 ms, TBT 3.575 ms, CLS 0,095, 59 peticiones; PSI móvil sin datos de campo. Se **mantiene** la Fase 2 con waiver del umbral absoluto LCP ≤ 2,5 s; condiciones: guardarraíl relativo local + CLS ≤ 0,05 desde 2027-01-14, revertir si empeora o si CrUX muestra LCP > 2,5 s atribuible; revisión cuando haya CrUX o el 2027-03-18. SPEC 35 no cambia este criterio. |
| 9. Lectura a 14/28 días con decisión escrita (ampliar, ajustar, revertir o cerrar) | ❌ Pendiente | Lectura de 14 días el **2026-12-30** y de 28 días el **2027-01-13** (lote y Fase 2, desde el 2026-12-16) contra el control; decisión escrita. |
| 10. Docs, `CLAUDE.md`, `specs/TODO.md` reflejan el resultado | ⚠️ Parcial | Actualizados con la implementación del 16 dic; refrescar con las lecturas y la decisión final al cerrar. |
| 11. Token `what-a-show` renovado y procedimiento documentado | ✅ Cumplido (2026-12-16; MCP responde el 2026-12-21) | Mantener renovación periódica en Testing. |

**Requisitos mínimos para moverla a `specs/implementados/`:** los criterios 4
y 8 quedaron cerrados con **dispensa explícita** del usuario (criterio 4: SERP
de EE. UU., 2026-12-29; criterio 8: LCP, 2026-12-28), ambos con limitación
documentada. Quedan pendientes la lectura a 14/28 días con decisión del
criterio 9 (30 dic / 13 ene) y la actualización final de docs/TODO
(`internal_dev_loopback` confirmado Activo el 2026-12-28). La primera fecha
posible de cierre es **2027-01-13**, tras la lectura de 28 días y su decisión.
