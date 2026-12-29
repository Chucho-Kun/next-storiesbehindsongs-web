# SPEC 34 — Ingresos AdSense: CTR cualificado, fill por unidad y distribución

> **Estado:** Aprobado tras grilling (2026-12-18). Fase 0/1 y preparación de Fase 2 ejecutadas el 2026-12-18 en la rama `spec-34-ingresos-adsense-ctr-cualificado-fill-distribucion` (sin cambios de código ni de anuncios); **dispensa SERP explícita concedida por el usuario el 2026-12-29**; pendientes validaciones manuales de UI, ventanas de lectura y fases 3–4 (ver «Registro de implementación»). **Abierta:** no cumple criterios para `specs/implementados/` al 2026-12-21 (ver «Evaluación de cierre (2026-12-21)»).
> **Depende de:** SPEC 09 (medición y MCPs), SPEC 18 (contenido editorial por lotes), SPEC 22 (rendimiento), SPEC 25 (adquisición YouTube/UTM), SPEC 26 (push), SPEC 29 y 31 (inventario y fill), SPEC 30 (sprint de CTR y TOP 20 Nirvana), SPEC 32 (TOP The Beatles Songs), SPEC 33 (crecimiento orgánico, lote de metadatos y reubicación del `AdSlot` en álbumes/bandas).
> **Fecha:** 2026-12-18
> **Datos:** GA4 propiedad `443516093` (America/Mexico_City, MXN) y su vínculo AdSense, hasta **2026-12-17**; GSC `https://storiesbehindsongs.com/`, hasta **2026-12-16** (rezago ~2 días).
> **Objetivo:** Convertir la nueva visibilidad de Search Console en clics y sesiones cualificadas, subir el fill y el RPM sin añadir densidad publicitaria y abrir distribución propia (YouTube, push y páginas TOP), sin poner en riesgo la lectura. **No se promete ingreso relevante:** el run-rate de AdSense es ~MXN 3,8–3,9/mes y el volumen de tráfico es el límite principal.

## Resumen para decidir en 30 segundos

1. **La visibilidad ya está; el clic no llega.** GSC pasó de 15 clics / 1.184 impresiones (19 nov–5 dic) a **102 clics / 24.351 impresiones** (6–16 dic). El run-rate reciente (7–16 dic) es de **95 clics y 24.079 impresiones en 10 días**: ~9,5 clics/día (~285/mes) y ~2.400 impresiones/día, con posición media 8,96 y CTR **0,39 %**. El CTR de páginas distintas de la home es **0,287 % (68 / 23.676)**; la home marca 6,70 % (27 / 403).
2. **La intención de las impresiones explica el CTR.** De 2.236 consultas visibles en GSC (7–16 dic, 11.248 impresiones y 29 clics), solo **23 consultas tuvieron clics**. Los mayores volúmenes son de intención baja o potencialmente *zero-click*: `physical graffiti` (886/0), `another one bites the dust meaning` (616/0), `annie are you ok` (569/0), `beggars banquet` (311/0), `hot space` (129/0), `what genre is nirvana` (111/0), `gnr lies` (93/0). El patrón es compatible con resultados que no generan clic, pero **sigue siendo hipótesis hasta la verificación SERP** pendiente de la SPEC 33.
3. **El tráfico útil es orgánico y de EE. UU./Reino Unido.** En GA4 sin Singapur/China (7–17 dic): 232 sesiones, 458 páginas vistas y 148 con interacción (63,8 %). Organic Search aporta 106 sesiones, 222 PV, 103 impresiones y **MXN 1,378**; Direct aporta 111 sesiones y 184 PV pero solo **2 impresiones y MXN 0,008**. EE. UU. orgánico es **76 % del ingreso** (53 impresiones, MXN 1,059, eCPM ~MXN 20).
4. **AdSense sigue siendo marginal.** 7–17 dic: **115 impresiones, 0 clics y MXN 1,408** (MXN 1,400 sin Singapur/China; eCPM implícito MXN 12,24; RPM por página vista MXN 2,55). 28 días (20 nov–17 dic): 138 impresiones, 0 clics, MXN 1,819. Con el RPM actual, MXN 1.000/mes exige ~390.000 PV/mes; incluso con RPM 6× mejor, ~65.000 PV/mes. El orden de trabajo es **CTR → calidad de tráfico → fill/RPM → distribución → densidad (al final y limitada)**.
5. **Fill visible: 32,7 % (69/211) del 12 al 17 de diciembre.** Dos tercios de los bloques que una persona vio no sirven anuncio. La home va al 45 %; `/read/*` ronda el 35 % con páginas en 0 (`polly` 0/9, `yesterday` 0/7, `smooth-criminal` 0/2, `dont-stop-me-now` 0/4, `top-the-beatles-songs` 0/6). El bloque reubicado en álbumes/bandas lleva activo desde el 16 dic y no tiene lectura todavía.
6. **Estrategia en cuatro carriles:** A) cerrar medición y ventanas abiertas; B) CTR cualificado e intención (sin tocar páginas en experimento); C) auditoría y corrección de fill por unidad sin añadir bloques; D) distribución (piloto UTM de YouTube de la SPEC 25, push de la SPEC 26, expansión de páginas TOP según gate de la SPEC 30).

**Orden de trabajo:** P0 medir y cerrar SPEC 33 → P1 auditoría de fill por unidad + CTR cualificado al abrir ventanas → P2 distribución y retorno → P3 revisión a 90 días.

---

## Datos de partida (corte 2026-12-18)

### 1. Search Console

| Ventana | Clics | Impresiones | CTR | Posición media |
| --- | ---: | ---: | ---: | ---: |
| 19 nov → 5 dic (pre-salto, 17 días) | 15 | 1.184 | 1,27 % | 15,0 |
| 6 dic → 16 dic (post-salto, 11 días) | **102** | **24.351** | **0,42 %** | **8,96** |
| 28 días completos (19 nov → 16 dic) | 117 | 25.535 | 0,46 % | 9,24 |
| Run-rate 7 → 16 dic (10 días) | **95** | **24.079** | **0,395 %** | **8,96** |

Lectura: el salto empieza el 6 de diciembre y se estabiliza entre 1.888 y 3.090 impresiones/día. El run-rate (~285 clics/mes) ya supera con holgura la meta histórica de «≥55 clics/mes a 90 días» de `docs/estrategia/00-objetivos-y-kpis.md`; esa meta queda obsoleta.

**Por sección (GSC, 19 nov → 16 dic, dimensión `page`):**

| Sección | Páginas | Impresiones | Clics | CTR |
| --- | ---: | ---: | ---: | ---: |
| Home `/` | 1 | 614 | 43 | **7,0 %** |
| `/read/*` | 25 | 16.041 | 49 | 0,31 % |
| `/albums/*` | 32 | 6.595 | 13 | 0,20 % |
| `/bands/*` | 10 | 1.944 | 6 | 0,31 % |
| Tags, vídeos y resto | — | 489 | 6 | ~1,2 % |

> La suma por página da 25.683 impresiones frente a 25.535 del total de la
> propiedad (diferencia de agregación/anonimización de GSC); se usa el reparto
> relativo.

**Top de páginas (GSC, 7 → 16 dic):**

| Página | Impresiones | Clics | CTR | Posición |
| --- | ---: | ---: | ---: | ---: |
| `/read/michael-jackson/smooth-criminal/` | 2.385 | 1 | 0,04 % | 9,4 |
| `/read/queen/another-one-bites-the-dust/` | 1.410 | 4 | 0,28 % | 9,4 |
| `/read/guns-n-roses/dont-cry/` | 1.667 | 7 | 0,42 % | 5,7 |
| `/read/guns-n-roses/patience/` | 1.398 | 6 | 0,43 % | 6,0 |
| `/read/michael-jackson/we-are-the-world/` | 1.492 | 4 | 0,27 % | 8,5 |
| `/read/queen/killer-queen/` | 1.046 | 6 | 0,57 % | 8,1 |
| `/read/nirvana/polly/` | 1.107 | 10 | 0,90 % | 8,0 |
| `/albums/led-zeppelin/physical-graffiti/` | 1.026 | 1 | 0,10 % | 11,9 |
| `/bands/nirvana/` | 773 | 2 | 0,26 % | 9,8 |

**Intención de consultas (GSC, 7 → 16 dic):**

- 2.236 filas de consulta visibles, **11.248 impresiones y 29 clics** (el resto de las 24.079 impresiones no aparece desglosado por consulta en GSC: consultas anonimizadas y cola larga).
- Solo **23 consultas** generan algún clic.
- Consultas con más impresiones y cero clics: `physical graffiti` 886 (pos. 12,1), `another one bites the dust meaning` 616 (9,6), `annie are you ok` 569 (11,1), `beggars banquet` 311 (8,8), `hot space` 129 (8,6), `what genre is nirvana` 111 (10,0), `gnr lies` 93 (11,4), `appetite for destruction` 79 (15,1), `killer queen meaning` 83 (9,0), `drain you nirvana meaning` 69 (10,0), `killer queen lyrics meaning` 67 (8,8), `breed nirvana meaning` 66 (8,9), `nirvana genre` 64 (11,0), `killer queen song meaning` 62 (9,5), `patience song meaning` 59 (5,2), `what is killer queen about` 59 (8,3), `dont cry guns n roses meaning` 56 (5,3), `smooth criminal meaning` 53 (11,0), `who wrote somebody to love for queen` 50 (9,3), `polly nirvana lyrics meaning` 48 (7,7).
- Por franja de posición (consultas visibles): 4–10 → 6.299 impresiones y 21 clics (0,33 %); 11–20 → 4.354 y 5 (0,11 %); 1–3 → 238 y 1 (0,42 %); 21+ → 357 y 2.
- **Hipótesis, no hecho:** el patrón (posiciones 4–10 con CTR ~0,3 %, consultas 1–3 casi sin clic, letras/ad-libs y nombres de álbum) apunta a resultados que no generan clic o a intención no accionable. La verificación SERP de 10 consultas de EE. UU. sigue pendiente (SPEC 33) y es requisito antes de un nuevo lote masivo de metadatos.

### 2. GA4: tráfico y calidad

| Ventana | Sesiones | Páginas vistas | Con interacción | Engagement | Impresiones ads | Ingreso |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 28 días (20 nov → 17 dic), bruto | 608 | 1.035 | 241 | 39,6 % | 138 | MXN 1,819 |
| 28 días (20 nov → 17 dic), sin Singapur/China | **404** | **832** | **229** | **56,7 %** | 136 | MXN 1,811 |
| 7 → 17 dic, bruto | 325 | 551 | 152 | 46,8 % | 115 | MXN 1,408 |
| 7 → 17 dic, sin Singapur/China | **232** | **458** | **148** | **63,8 %** | 113 | **MXN 1,400** |

Cortes de la ventana post-migración (7–17 dic, «sin centro de datos»):

| Canal | Sesiones | Páginas vistas | Con interacción | Impresiones ads | Ingreso |
| --- | ---: | ---: | ---: | ---: | ---: |
| Direct | 111 | 184 | 64 | 2 | MXN 0,008 |
| Organic Search | **106** | **222** | **73 (68,9 %)** | **103** | **MXN 1,378** |
| Unassigned | 10 | 33 | 8 | 8 | MXN 0,014 |
| Push / social / vídeo | 5 | 19 | 3 | 0 | MXN 0 |
| **Total limpio** | **232** | **458** | **148** | **113** | **MXN 1,400** |

- El tráfico directo limpiado sigue siendo de baja calidad publicitaria (2 impresiones en 11 días); el **orgánico es ~98 % del ingreso**.
- **EE. UU. orgánico** (7–17 dic): 32 sesiones, 54 PV, 53 impresiones y **MXN 1,059 = 76 % del ingreso limpio**; eCPM implícito ~MXN 20. **Reino Unido orgánico**: 11 sesiones, 21 PV, 13 impresiones y MXN 0,126 (~9 %; eCPM ~MXN 9,7). México orgánico: 15 sesiones, 79 PV, solo 1 impresión (eCPM de muestra casi nulo).
- **Volumen de páginas:** la home suma 197 PV (36 % del total bruto) y 43 impresiones; `/read/*` concentra la mayor parte de las impresiones y del ingreso (coherente con la lectura de la SPEC 33: `/read/*` era 59 % del ingreso en 2–15 dic). `/search/` (14 PV) y `/about/` (9 PV) no monetizan por diseño; `/search/` es `noindex`.

### 3. AdSense

| Métrica | 28 días (20 nov → 17 dic) | Post-migración (7 → 17 dic) |
| --- | ---: | ---: |
| Impresiones | 138 | **115** |
| Clics | 0 | 0 |
| Ingreso | MXN 1,819 | **MXN 1,408** bruto (MXN 1,400 limpio) |
| eCPM implícito | MXN 13,18 | **MXN 12,24** bruto (MXN 12,39 limpio) |
| RPM por 1.000 PV (bruto) | MXN 1,76 | **MXN 2,55** bruto (MXN 3,06 limpio) |
| Run-rate mensual | — | **~MXN 3,8–3,9/mes** |

- **0 clics sobre 138 impresiones no es concluyente**: con un CTR típico de display (0,1–0,5 %) el valor esperado es 0–1 clics.
- **Fill (`ad_impression ÷ ad_slot_view`):**
  - 12–15 dic: 53/168 = **31,5 %** (línea base congelada de la SPEC 33).
  - 12–17 dic: **69/211 = 32,7 %**.
  - 16–17 dic (primera ventana mixta tras la reubicación del 16 dic 19:38 UTC; aún no atribuible): 16/43 = 37,2 %.
  - La home: 23/51 = 45 %; `/read/*` ~35 %. Páginas con 0 impresiones y `ad_slot_view` > 0 del 12 al 17 dic: `polly` 0/9, `yesterday` 0/7, `smooth-criminal` 0/2, `dont-stop-me-now` 0/4, `top-the-beatles-songs` 0/6, `estranged` 0/2, `we-are-the-champions` 0/2, `come-together` 0/2, `appetite-for-destruction` (álbum) 0/2, `/bands/the-beatles/` 0/2.
- **Lectura de fill por página (12–17 dic, top):** `territorial-pissings` 5/7 (71 %), `bohemian-rhapsody` 4/7 (57 %), `killer-queen` 4/5 (80 %), `rape-me` 3/7 (43 %), `patience` 5/17 (29 %), `dont-cry` 6/15 (40 %), `we-are-the-world` 4/11 (36 %), `billie-jean` 2/9 (22 %), `somebody-to-love` 2/6 (33 %). Las muestras son pequeñas y algunos ratios superan 100 % (`drain-you` 5/4) o son altos (`killer-queen` 80 %) por eventos de impresión/unidades; no se usan como umbral.
- **Límite de la fuente:** GA4 solo expone `publisherAdImpressions`, `publisherAdClicks` y `totalAdRevenue`. `requests`, `matched` y visibilidad se leyeron el **2026-12-28** con `sbs-adsense` (dominio aislado `storiesbehindsongs.com`, ventana 21–27 dic): 267 solicitudes, 72 coincidentes (26,97 %), 68 impresiones, 0 clics, MXN 0,74, 74,63 % de visibilidad (lectura previa 2026-12-16: 417/98/96/0/MXN 0,87/55,43 %).
- **Cuenta y cumplimiento:** sitio en Ready, Policy center sin problemas, CMP publicada, Auto Ads/anclas desactivados, NPA apagado por defecto. `internal_dev_localhost` e `internal_dev_loopback` están **Activo** (el segundo confirmado por el usuario el 2026-12-28; el estado no es verificable por API).

### 4. Ecuación de ingreso y tamaño del problema

Con la ventana limpia 7–17 dic:

```text
Ingreso = PV × (impresiones / PV) × eCPM / 1000
MXN 1,400 ≈ 458 PV × 0,247 imp/PV × MXN 12,39 / 1000
```

Con el RPM bruto actual (~MXN 2,55 por 1.000 PV), **MXN 1.000/mes exige ~390.000 PV/mes**. Incluso con RPM 6× (fill, formato y eCPM), el requisito sería ~65.000 PV/mes. Hoy el sitio genera ~550 PV brutos en 11 días (~1.500 PV/mes; 458 limpios ≈ 1.250 PV/mes). Conclusión: el ingreso solo se mueve con **más clics cualificados y más distribución**, no con más bloques.

---

## Cotejo con las estrategias y specs existentes

Documentos revisados el 2026-12-18: `docs/estrategia/00-objetivos-y-kpis.md`, `01-seo.md`, `02-monetizacion-adsense.md`, `04-experimentos-contenido.md`, `07-adquisicion-youtube-y-search.md`, `docs/medicion/04-adsense-ga4-y-trafico-interno.md`, `docs/README.md`, `specs/33-crecimiento-organico-ctr-fill-medicion.md`, `specs/TODO.md`, y las specs abiertas/implementadas 18, 25, 26, 30, 31, 32.

| Documento / spec | Qué dice hoy | Hallazgo del cotejo | Corrección aplicada |
| --- | --- | --- | --- |
| `docs/estrategia/00-objetivos-y-kpis.md` | Línea base GSC 25 clics / 1.749 imp (9 nov–6 dic); meta 90 días ≥55 clics/mes y CTR no-home ≥1,5 %; lecturas hasta 6 dic. | El salto del 6 dic deja la línea base vieja: run-rate 7–16 dic = 95 clics y 24.079 imp; la meta de 55 clics/mes ya está superada (~285/mes). | Se añade la lectura del 18 dic (grilling) y se reformulan las metas: CTR no-home ≥0,50 % a 60 días y ≥0,80–1,0 % a 90 días (~600–800 clics totales/mes); ingreso como observación. |
| `docs/estrategia/07-adquisicion-youtube-y-search.md` | «Alrededor de una sesión orgánica al día» (ventana 10 nov–7 dic); metas 2027-01-07 ≥40 clics/mes, 2027-03-07 ≥55 clics/mes y CTR no-home ≥1,5 %. | La base de adquisición cambió desde el 6 dic: orgánico GA4 ~10 sesiones/día (106 en 11 días limpios); las metas de clics quedan obsoletas; el diagnóstico de CTR se mantiene y se refuerza con el patrón de consultas. | Se añade «Actualización 2026-12-18» con las cifras vigentes y una tabla de metas revisadas; se mantiene intacto el plan del piloto UTM de las SPEC 25. |
| `docs/estrategia/02-monetizacion-adsense.md` | Fill base 31,5 % (12–15 dic); run-rate ~MXN 3,3–3,6/mes; «la palanca es el CTR no-home (SPEC 33), no exprimir el layout»; experimento #4 ancla pendiente de línea base. | De acuerdo en la palanca; se añade la lectura 7–17 dic (fill 32,7 %, 115 imp, MXN 1,408, eCPM MXN 12,24), la calidad del tráfico (EE. UU. orgánico 76 % del ingreso; directo casi nulo), la auditoría por unidad y la regla de no añadir densidad. El ancla sigue fuera de alcance. | Nueva sección «Lectura y estrategia 2026-12-18 (SPEC 34)»; se amplía el backlog de experimentos y se actualiza la fecha. |
| `docs/estrategia/01-seo.md` | Solo tiene la lectura de la SPEC 33 (100 clics / 21.887 imp a 14 dic) y dice que no se toca plantilla ni títulos. | De acuerdo en no tocar mientras haya ventanas abiertas. Se añade la lectura 7–16 dic, el desglose por sección y consultas, y la prioridad de intención (significado/historia frente a letra/nombre de álbum). | Nueva sección «Lectura 2026-12-18 (SPEC 34)»; no se cambia ninguna decisión vigente. |
| `docs/medicion/04-adsense-ga4-y-trafico-interno.md` | Última lectura consolidada: 122 imp y MXN 1,5379 (2–15 dic); fill 31,5 %; regla sin centro de datos. | Los MCP ya devuelven datos hasta 17 dic: 28 días = 138 imp / 0 clics / MXN 1,819; 7–17 dic = 115 / 0 / MXN 1,408; fill 12–17 = 32,7 %. `requests`/`matched` siguen sin API. | Nueva sección «Lectura 2026-12-18 (SPEC 34)» con tablas brutas y limpias y consultas reproducibles; se conserva la línea base histórica de la SPEC 33 sin sobrescribirla. |
| `specs/33-crecimiento-organico-ctr-fill-medicion.md` | Abierta: Fase 0 con pendiente de verificación SERP (`internal_dev_loopback` confirmado Activo y `requests`/`matched` leídos con `sbs-adsense` el 2026-12-28); lote de metadatos del 16 dic y Fase 2 del `AdSlot` en lectura. | Esta spec **no duplica** su trabajo ni toca sus páginas antes de las lecturas: 14 días = 30 dic, 28 días = 13 ene. Sus pendientes son prerrequisitos de la Fase 0 de esta spec. | Se declara la dependencia y se fijan fechas de lectura; las páginas del lote SPEC 33 y de la SPEC 30 quedan bloqueadas hasta su lectura. |
| `specs/25-adquisicion-youtube-y-search.md` | Piloto de 5 vídeos con UTM pendiente de ejecución; puerta 0,1 % sesiones/vista a 14 días. | Medio millón de vistas trimestrales y ~11 sesiones de referidos en 90 días: la mayor audiencia propia sin convertir. SPEC 34 no reimplementa UTM ni descripciones. | SPEC 34 **solo** mide el efecto de las sesiones YouTube sobre impresiones/ingreso AdSense y coordina la prioridad; la ejecución sigue en SPEC 25. |
| `specs/26-notificaciones-push-manuales.md` | Implementación lista; pendientes migración de producción, claves VAPID, verificación real y lectura de suscripciones. | 222 eventos `push_alerts_available` y solo 2 suscripciones en 11 días; hay margen para tráfico recurrente. | SPEC 34 incluye una campaña push **solo** cuando la SPEC 26 esté operativa; no duplica su implementación. |
| `specs/30-ctr-y-top-20-nirvana.md` y `specs/32-top-the-beatles-songs.md` | Sprint de 5 fichas + 7 control + TOP 20 Nirvana hasta lectura del 7 ene; TOP Beatles en lectura 14/28 días; umbral TOP 20 ≥25 clics continúa, ≥100 expande. | No se tocan sus páginas antes de la lectura. La expansión de TOP a Queen/MJ/GNR ya está condicionada a ese gate; no se inventa un umbral nuevo. | SPEC 34 respeta las ventanas y enlaza el gate existente; no modifica plantillas globales. |
| `specs/18-contenido-editorial-seo.md` | Lote 1 en medición hasta 31 dic; lotes 2–4 preparados y bloqueados hasta cerrar la ventana. | Los lotes 2–4 siguen bloqueados y son la palanca de contenido de las fichas con demanda. | SPEC 34 no reescribe cuerpos ni adelanta lotes; coordina el orden con SPEC 18 después del 31 dic. |
| `docs/estrategia/04-experimentos-contenido.md` | Baseline del lote 1 y del lote del 14 dic. | Sin contradicción: las ventanas siguen vigentes; el run-rate nuevo no invalida esas lecturas por URL. | Sin cambios; se referencia como regla de atribución. |
| `docs/operacion/01-cmp-adsense.md` | CMP publicada, Auto Ads/anclas desactivados, NPA opcional. | Sin contradicción. | Se mantiene: NPA apagado por defecto, nada de Auto Ads/anclas/sticky en esta spec. |
| `specs/TODO.md` | Lista de pendientes hasta SPEC 33. | Faltaba la siguiente iteración de ingresos. | Se añade la entrada de la SPEC 34. |

---

## Cotejo del grilling (2026-12-18)

Revisión adversarial del borrador contra las respuestas de los MCP, el código y
las specs activas. Los errores detectados se corrigieron en esta spec y en los
documentos afectados antes de pasar a estado aprobado.

| Afirmación del borrador | Dato real / verificación | Veredicto |
| --- | --- | --- |
| «GA4 28 días = 19 nov → 17 dic» | Esa ventana tiene **29 días**. Los 28 días terminados el 17 dic empiezan el 20 nov: bruto 608 sesiones / 1.035 PV / 241 con interacción (39,6 %); limpio 404 / 832 / 229 (56,7 %); 138 imp / 0 clics / MXN 1,8186. | **Corregido** en la sección 2, la línea base y `docs/medicion/04` y `docs/estrategia/00`. |
| «7–17 dic: MXN 1,386» | 1,386 era solo el ingreso de Organic Search. Total bruto: **MXN 1,4077**; limpio 1,3997. eCPM bruto 12,24 (limpio 12,39); RPM/PV bruto 2,55 (limpio 3,06). Run-rate 3,8–3,9/mes. | **Corregido** en spec, `00`, `02`, `04`, README y TODO. |
| «16–17 dic (post-reubicación) fill 37,2 %» | La reubicación se desplegó el 16 dic a las 19:38 UTC; la ventana incluye horas con el layout anterior. No es atribuible. | **Corregido**: se etiqueta como ventana mixta; la lectura válida es a 14/28 días (30 dic / 13 ene). |
| «Posición media ~9,5 (28 d) y ~8,9 (run-rate)» | Media ponderada por impresiones: 28 días **9,24**; 7–16 dic **8,96**; 6–16 dic 8,96. | **Corregido**. |
| Metas «CTR no-home 0,8–1,0 % y 400–600 clics/mes» | Sobre ~71.000 impresiones no-home/mes (23.676 en 10 días), 0,8–1,0 % son 568–710 clics no-home/mes (~650–800 totales con la home). 400–600 totales corresponde a ~0,5 % no-home (meta de 60 días), no a 0,8–1,0 %. | **Corregido**: 60 d ≥0,50 % (~430–460 clics totales/mes); 90 d ≥0,80–1,00 % (~600–800 totales/mes); 180 d hipótesis ≥1,5 % (~1.000–1.200). Actualizado en spec, `00`, `07`, README y TODO. |
| «Cambios de unidades de anuncio desde el 23 dic» | Home y `/read/*` están en ventanas activas de SPEC 33 (fill/CWV hasta 30 dic/13 ene) y de SPEC 30/32; cambiar formato el 23 dic contamina sus lecturas. Además `AdSlot` solo admite `auto|fluid|autorelaxed`: un tamaño fijo para sidebar exige extender el componente y tests. Colapsar un hueco `unfilled` tras pintar desplaza contenido y puede provocar CLS. | **Corregido**: auditoría 18–22 dic y plan de cambios; no se toca una unidad/página en ventana activa hasta después de su lectura (o dispensa explícita con ventana propia); una unidad por ventana; sidebar requiere cambio de `AdSlot` testeado; colapso `unfilled` solo si no hay desplazamiento visible/CLS y si no se descarta. |
| «Aplicación inmediata de metadatos a páginas no bloqueadas» | Las páginas con volumen están en ventanas activas (SPEC 30/33/18); las no bloqueadas con impresiones tienen volumen mínimo (p. ej. `we-will-rock-you` 23 imp; `aneurysm` y `come-as-you-are` 1 imp). Del 18 al 30 dic es preparación, no aplicación masiva. | **Corregido**: Fase 2 = preparación hasta que abran ventanas (30 dic, 31 dic, 7 ene, 13 ene); el lote se aplica con su ventana y control. |
| «Verificación SERP obligatoria» | La herramienta de búsqueda de EE. UU. ya falló en SPEC 33 y el usuario no pudo validarla; mantenerla como gate bloqueante detiene toda mejora de CTR. | **Corregido**: se exige intento documentado (Google.com `gl=us&hl=en` o navegador manual) y, si no es posible, dispensa explícita por lote registrada; no se presenta como hecha ni se omite en silencio. |
| «Campaña push cuando SPEC 26 esté lista» | SPEC 26 no tiene VAPID/migración/verificación y solo hay 2 suscripciones; su umbral de revisión es <3 suscripciones activas o sin uso. | **Corregido**: la campaña solo se plantea tras verificación real y ≥3 suscripciones activas (con señal de uso); si no, queda en backlog. |
| «Filtros de hostname siguen como el 16 dic» | No hay forma de leer los filtros de datos por API; solo la UI de GA4 los muestra. | **Corregido**: se cita como último estado documentado y la Fase 0 lo valida en la UI. |
| «Hoy ~1.500 PV/mes» | 551 PV brutos en 11 días ≈ 1.500/mes; en corte limpio son 458 PV ≈ 1.250/mes. | **Corregido**: se reportan ambos y la ecuación se mantiene en corte bruto/limpio coherente. |
| «0 clics sobre 138 impresiones no es concluyente» | Con CTR display típico 0,1–0,5 %, el valor esperado es 0–1 clics. | **Confirmado**; no se usa como umbral. |

### Decisiones cerradas en el grilling (2026-12-18)

1. La línea base se recalcula con 28 días reales (20 nov–17 dic) y se corrigen
   ingresos, eCPM y RPM; la baseline histórica de la SPEC 33 no se toca.
2. La meta principal es **CTR no-home**: ≥0,50 % a 60 días (~430–460 clics
   totales/mes) y ≥0,80–1,00 % a 90 días (~600–800 clics totales/mes); 180 días
   queda como hipótesis (≥1,5 %, ~1.000–1.200). Se actualizan `00` y `07`.
3. Los cambios de unidades de anuncio se quedan en **auditoría 18–22 dic**; no
   se toca ninguna unidad en páginas con ventana activa hasta después de su
   lectura (13 ene para la SPEC 33; o dispensa explícita con ventana propia).
   El sidebar requiere extender `AdSlot` y testearlo; el colapso de `unfilled`
   es opcional y se descarta si provoca CLS.
4. La Fase 2 (CTR) es preparación hasta que abran las ventanas; no se fuerza un
   lote sin páginas desbloqueadas con volumen.
5. La verificación SERP requiere intento documentado y dispensa explícita
   registrada si no puede hacerse; no bloquea indefinidamente.
6. La campaña push queda condicionada a SPEC 26 operativa y ≥3 suscripciones
   activas con señal de uso.
7. Los escenarios usan el run-rate de impresiones no-home (~71.000/mes) y
   ~204 clics no-home/mes actuales; se explicita la conversión a clics totales.

---

## Diagnóstico

### Lo que ya funciona

- La migración y la indexación nueva destaparon una demanda de búsqueda mucho mayor: posición media ~9 en decenas de miles de impresiones mensuales; la home mantiene CTR de marca (6,7 %).
- El tráfico orgánico limpio convierte bien: 68,9 % de interacción en Organic Search y aterriza cada vez más en fichas, no solo en la home.
- La mecánica de AdSense está operativa y medida: bloques manuales, `push` diferido, `ad_slot_view`/`ad_impression`, evento de 0 clics registrado, CMP publicada y cuenta Ready.
- `/read/*` es ya la mayor sección por impresiones e ingreso; la reubicación de álbumes/bandas está desplegada y el sistema de medición de fill funciona.

### Lo que limita el resultado

1. **CTR no-home 0,29 %.** Hay ~2.400 impresiones diarias y solo ~9,5 clics diarios; la mayoría de las consultas visibles no generan clic y las de mayor volumen son de intención baja o potencialmente *zero-click*.
2. **Volumen absoluto minúsculo.** 115 impresiones y MXN 1,408 en 11 días (~1.500 PV brutos/mes, ~1.250 limpios). Cualquier palanca de layout mueve céntimos mientras no crezca el tráfico.
3. **Fill visible 32,7 %.** Dos tercios de los bloques visibles no llenan; la home (45 %) y algunas fichas (0–80 %) muestran enorme varianza. Sin `requests`/`matched` por unidad no se sabe si es demanda, formato/colocación o inventario.
4. **Páginas de álbum y banda casi no monetizan** pese a sumar 8.539 impresiones GSC en 28 días (6.595 + 1.944): pocos clics, pocas PV y fill nulo en las muestras. El bloque in-content del 16 dic aún no tiene lectura.
5. **Tráfico de baja calidad.** Directo limpio: 111 sesiones/184 PV pero 2 impresiones; Singapur/China siguen siendo ~29 % de las sesiones brutas y 17 % de las PV brutas.
6. **Dependencia de una sola fuente y de un solo formato.** ~98 % del ingreso viene de Google orgánico; YouTube (audiencia propia) aporta 1 sesión en 11 días por falta de UTM/enlaces; push tiene 2 suscripciones; no hay afiliados ni producto propio.
7. **Metas y documentos desactualizados por el salto del 6 dic.** El objetivo de 55 clics/mes ya se superó; medir contra él oculta el problema real (CTR/conversión de tráfico) y desenfoca la priorización.

---

## Priorización

| # | Recomendación | Impacto esperado | Esfuerzo | Riesgo | Fase | Dependencia |
| ---: | --- | --- | ---: | --- | --- | --- |
| 1 | **Cerrar medición y ventanas abiertas:** ~~activar/validar loopback~~ y ~~leer `requests`/`matched` por sitio en AdSense~~ (hechos el 2026-12-28; lectura con `sbs-adsense`), congelar baseline 18 dic | Alto: sin esto no se distingue mecanismo de ruido | 0,5 día | Nulo | **P0** | SPEC 33 abierta |
| 2 | **Auditoría de fill por unidad/página:** cruzar `ad_slot_view`/`ad_impression` de GA4 con `requests`/`matched`/impresiones de la UI por bloque y formato | Alto en mecanismo; en dinero MXN 1–3/mes al volumen actual | 1 día + ventana 14/28 d | Bajo/Medio (UX/CWV si se toca un formato) | **P1** | #1 |
| 3 | **CTR cualificado e intención:** dejar de perseguir letras/nombres de álbum, SERP check, metadatos + Quick answer cuando abran ventanas; enlazado interno desde páginas de mayor visibilidad | **Muy alto:** de 0,29 % a 0,8–1,0 % son ~+364 a +506 clics no-home/mes (~650–800 clics totales/mes frente a ~285 actuales) | 2–3 días + ventanas | Medio (SEO/atribución) | **P1** | #1; lecturas 29/30 dic, 31 dic, 7 ene, 30 dic/13 ene; SERP check o dispensa |
| 4 | **Auditoría de fill por unidad y correcciones sin añadir bloques:** cruzar GA4/UI, validar `layoutKey` in-feed, formato/tamaño del sidebar (requiere extender `AdSlot`), revisar unidades con 0 impresiones; opcional, colapsar hueco `unfilled` si no provoca CLS | Medio en mecanismo; sube RPM/PV sin densidad | 1 día auditoría; cambios desde 13 ene + 14/28 d | Medio (CWV/revenue) | **P1–P2** | #2; cierre de ventanas activas |
| 5 | **Distribución:** ejecutar piloto UTM YouTube (SPEC 25), push solo tras verificación y ≥3 suscripciones (SPEC 26), expandir TOP si el gate SPEC 30 da ≥25 clics | Alto a medio plazo; sesiones propias de EE. UU./EN con mayor RPM | Ya presupuestado en SPEC 25/26; SPEC 34 añade lectura | Bajo/Medio | **P2** | SPEC 25/26 operativas; lectura 7 ene |
| 6 | **Contenido con demanda probada:** aplicar lotes 2–4 de SPEC 18 tras el 31 dic y priorizar por consultas con clic posible; añadir respuesta de género en banda Nirvana | Alto en clics/sesiones; se apoya en el trabajo editorial ya preparado | Ya presupuestado en SPEC 18 | Medio (ventanas) | **P2** | SPEC 18 lote 1 (31 dic) |
| 7 | **Diversificación de ingreso** (afiliados, newsletter, patrocinio) | Medio/largo plazo; reduce dependencia de AdSense | Fuera de esta spec | — | **P3** | Volumen > 10k PV/mes |

### Escenarios aritméticos (no promesas)

Sobre el run-rate actual de impresiones no-home (23.676 en 10 días ≈ 71.000/mes):

| CTR no-home | Clics no-home/mes estimados | Diferencia vs. ~204/mes actual |
| ---: | ---: | ---: |
| 0,29 % (hoy, 0,287 %) | ~204 | — |
| 0,50 % | ~355 | +151 |
| 0,80 % | ~568 | +364 |
| 1,00 % | ~710 | +506 |

Añadiendo la home (~80–110 clics/mes), 0,80–1,00 % en no-home equivale a
~650–800 clics GSC/mes. Con el RPM bruto actual de MXN 2,55 por 1.000 PV,
duplicar o triplicar sesiones sigue dejando ingresos de un dígito bajo al mes.
La meta de MXN 8–20/mes a 90 días exige a la vez **más clics, más fill y mejor
RPM**; se reporta como escenario, no como compromiso.

---

## Decisiones de la spec

1. **Prioridad al CTR y al tráfico cualificado, no a la densidad.** No se añade ningún bloque publicitario en home, `/read/*`, bandas, álbumes, tags ni vídeos en esta spec. No Auto Ads, anclas, sticky ni NPA por defecto.
2. **No duplicar trabajo de specs abiertas.** SPEC 33 (Fase 0, lote de metadatos y `AdSlot` de álbumes/bandas), SPEC 30 (sprint/control/TOP 20), SPEC 18 (lotes 2–4), SPEC 25 (UTM YouTube) y SPEC 26 (push) siguen siendo dueñas de su implementación. SPEC 34 solo añade lo no cubierto y mide el efecto en ingresos.
3. **Ventanas de no tocar.** Hasta sus lecturas: lote del 14 dic (29/30 dic), SPEC 18 lote 1 (31 dic), SPEC 30 (7 ene), SPEC 33 lote (30 dic 14d / 13 ene 28d), SPEC 33 Fase 2 álbumes/bandas (30 dic / 13 ene) y SPEC 32 (lecturas propias). Los límites son los de cada spec; si una fecha no está fijada, se toma la de su registro.
4. **Intención antes que impresiones.** El triage de consultas es obligatorio: se priorizan consultas de significado/historia/autoría con posición 4–10 y clic posible; se documentan y dejan de perseguir letras, ad-libs y nombres de álbum sin clic. No se usa «zero-click/AI Overviews» como hecho hasta la verificación SERP.
5. **La auditoría de fill manda antes de tocar anuncios.** Cualquier cambio de formato, `layoutKey`, tamaño o colapso de hueco se aplica solo con causa documentada (demanda vs. colocación vs. visibilidad), un cambio a la vez, con copia/reversión y lectura a 14/28 días. Se mantiene `minHeight` estable para evitar CLS. No se toca una unidad/página con ventana activa hasta después de su lectura (13 ene para la SPEC 33; o dispensa explícita con ventana propia). Un tamaño fijo del sidebar exige extender `AdSlot` y sus pruebas; el colapso de un hueco `unfilled` tras pintar puede causar CLS y se descarta si se mueve contenido visible.
6. **Límite de cambios de anuncios:** como máximo una unidad/familia de páginas por ventana; si el guardarraíl de CLS/LCP o engagement se degrada, se revierte. `requests`/`matched` de la UI de AdSense es el árbitro cuando exista; mientras no esté, se usa `ad_slot_view`/`ad_impression`.
7. **Tráfico de YouTube y push se miden por sesiones atribuidas y luego por impresiones/ingreso**, no por vistas de YouTube. Si el piloto UTM no cumple la puerta de la SPEC 25, no se escala y se documenta. La campaña push solo se activa cuando SPEC 26 esté verificada y haya ≥3 suscripciones activas con señal de uso; si no, queda en backlog.
8. **El ingreso se reporta, no se usa como umbral**, mientras las impresiones mensuales sean <1.000. Los umbrales de la spec son CTR, sesiones, fill y guardarraíles.
9. **Medición siempre limpia:** corte «sin centro de datos» (excluir Singapur y China) en toda lectura de sesiones/engagement; excluir `/admin/*` y `localhost`/`127.0.0.1`; GSC es la fuente de adquisición, GA4 la de eventos y comportamiento.
10. **Revisión de metas documentada:** se corrigen en `docs/estrategia/` las metas de clics obsoletas y se fijan las nuevas; cualquier cambio de meta se registra con fecha y no se reescribe el historial.

---

## Alcance

**Dentro:**

- **Fase 0 — cierre de medición (P0, 18–20 dic):**
  - Validar/activar `internal_dev_loopback` si sigue en Pruebas; si no, documentarlo como limitación de lectura.
  - Leer en la UI de AdSense, filtrada por `storiesbehindsongs.com`, `requests`, `matched`, `impressions`, clics e ingreso de los últimos 7 días; guardar la lectura en `docs/medicion/04-adsense-ga4-y-trafico-interno.md`.
  - Congelar la línea base operativa del 2026-12-18 (ver «Medición»).
- **Fase 1 — auditoría de fill y correcciones sin densidad (P1, auditoría 18–22 dic; cambios de unidades desde el 13 ene tras cerrar ventanas activas, o antes solo en unidades/páginas fuera de toda ventana activa y con dispensa explícita):**
  - Cruzar `ad_slot_view` y `ad_impression` por página (GA4) con la UI por unidad/formato (AdSense).
  - Clasificar cada bloque/página: «no se pide» (demanda/CMP/política) vs. «se pide y no llena» vs. «no se ve».
  - Revisar que el bloque in-feed tiene `layoutKey` válido y que el sidebar de escritorio usa un formato/tamaño con demanda. Un tamaño fijo requiere extender `AdSlot` (hoy solo acepta `auto|fluid|autorelaxed`) con pruebas; probar correcciones de una en una y con lectura a 14/28 días.
  - Evaluar el colapso de huecos `unfilled` solo si los datos muestran que el espacio vacío perjudica el scroll/engagement y si puede hacerse sin desplazar contenido visible (un colapso tras pintar puede provocar CLS); implementación dentro de `AdSlot` con predicado testeado, sin tocar el `push` diferido y con `perf:audit` antes de aceptar. Si provoca CLS, se descarta.
  - Repetir la lectura y revertir si CLS > 0,05, LCP > 2,5 s o cae engagement.
- **Fase 2 — CTR cualificado e intención (P1, preparación del 18 al 30 dic; aplicación por ventanas):**
  - Triage de consultas GSC a 14 días por intención y posición; lista de consultas/no consultas.
  - Verificación SERP de EE. UU. de las consultas prioritarias: intento documentado con Google.com (`gl=us&hl=en`) o navegador manual. Si la herramienta no está disponible, el usuario decide explícitamente por lote y se registra la dispensa; no se presenta como hecha.
  - Del 18 al 30 dic no hay páginas desbloqueadas con volumen material (las de mayor impresión están en SPEC 30/33/18): esta etapa es de preparación (triage, SERP, borradores de metadatos/Quick answer). No se fuerza un lote de bajo impacto.
  - Para páginas desbloqueadas tras 29/30 dic, 31 dic, 7 ene y 30 dic/13 ene: nueva ronda de metadatos/FAQ/respuesta si el dato lo justifica, usando el pipeline existente, coordinada con SPEC 18 y sin tocar plantillas globales.
  - Reforzar enlazado interno desde las páginas con más impresiones hacia historias y páginas TOP con demanda, sin editar páginas bloqueadas.
  - Respuesta explícita de género/contexto en `/bands/nirvana/` solo cuando abra su ventana (7 ene), sin tocar su override de la SPEC 30 antes.
- **Fase 3 — distribución y retorno (P2):**
  - Seguir la Fase 0/1 de SPEC 25: piloto UTM de 5 vídeos y lectura a 14 días; medir sesiones `utm_campaign`/`utm_source=youtube` y su cadena hasta `ad_impression`/`totalAdRevenue` en GA4.
  - Cuando SPEC 26 esté operativa (VAPID/migración/verificación) y existan ≥3 suscripciones activas con señal de uso, activar una campaña push con UTM y medir retorno; sin panel ni cron nuevos. Si no se cumple, queda en backlog.
  - No crear páginas TOP nuevas: la expansión a Queen/MJ/GNR queda condicionada al gate de la SPEC 30 (≥25 clics continúa, ≥100 expande) y a sus lecturas del 7 ene.
- **Fase 4 — cierre y revisión a 90 días (P3):**
  - Revisión de KPIs el 2027-03-18; actualizar `docs/` y archivar la spec cuando se cumplan los criterios o se decida su cierre.
  - Documentar como backlog fuera de alcance: afiliados/newsletter/patrocinio, traducción al español (umbral de `03-idioma-espanol.md`), ancla inferior (experimento #4 de `02-monetizacion-adsense.md`, condicionado a baseline de fill/UX).

**Fuera:**

- Añadir bloques de anuncio en home, `/read/*`, bandas, álbumes, tags o vídeos.
- Activar Auto Ads, anclas, sticky o NPA por defecto; construir CMP propia; tocar `ads.txt`.
- Tocar páginas en ventana activa antes de su fecha de lectura (SPEC 18, 30, 32, 33).
- Reescribir cuerpos o reaplicar lotes editoriales de SPEC 18 (los lotes 2–4 siguen bloqueados hasta 31 dic).
- Reimplementar el piloto UTM de YouTube (SPEC 25) o la infraestructura push (SPEC 26).
- Crear páginas TOP nuevas o traducir contenido.
- Cambiar las plantillas globales de metadata de todas las fichas.
- Prometer ingresos o usar el RPM como umbral con <1.000 impresiones/mes.

---

## Medición

### Línea base congelada (2026-12-18)

| Dato | Valor | Fuente / ventana |
| --- | ---: | --- |
| GSC clics / impresiones (run-rate) | 95 / 24.079 | GSC, 7–16 dic (10 días) |
| GSC CTR total / posición media | 0,395 % / 8,96 | GSC, 7–16 dic |
| GSC CTR no-home | **0,287 % (68 / 23.676)** | GSC, 7–16 dic |
| GSC CTR home | 6,70 % (27 / 403) | GSC, 7–16 dic |
| Consultas visibles con clic | 23 de 2.236 | GSC, 7–16 dic |
| Sesiones GA4 sin centro de datos | 232 (28 d: 404) | GA4, 7–17 dic (28 d: 20 nov–17 dic) |
| Páginas vistas sin centro de datos | 458 (28 d: 832) | GA4, 7–17 dic |
| Engagement sin centro de datos | 63,8 % (148/232) | GA4, 7–17 dic |
| Sesiones Organic Search limpias | 106 (73 con interacción, 68,9 %) | GA4, 7–17 dic |
| Impresiones AdSense | **115** (28 d: 138) | GA4/AdSense, 7–17 dic |
| Clics AdSense | 0 | GA4/AdSense, 7–17 dic |
| Ingreso AdSense | **MXN 1,408** bruto / 1,400 limpio (28 d: MXN 1,819) | GA4/AdSense, 7–17 dic |
| eCPM implícito | MXN 12,24 bruto / 12,39 limpio | 7–17 dic |
| RPM por 1.000 PV | MXN 2,55 bruto / 3,06 limpio | 7–17 dic |
| Run-rate mensual | ~MXN 3,8–3,9/mes | 7–17 dic |
| Fill visible | **32,7 % (69 / 211)** | GA4, 12–17 dic |
| `requests` / `matched` / visibles | 417 / 98 / 55,43 % | UI AdSense, 2026-12-16 (pendiente de actualizar) |

### KPIs y gates

- **KPI principal:** CTR de páginas no-home en GSC. Se heredan los objetivos operativos de la SPEC 33 (≥0,60 % a 14 días y ≥0,80 % a 28 días para el lote de CTR) y se añade el objetivo global: **≥0,50 % a 60 días (~355 clics no-home/mes; ~430–460 totales) y ≥0,80–1,00 % a 90 días (~568–710 no-home/mes; ~650–800 totales)**.
- **KPI secundario:** clics GSC no-home y sesiones orgánicas limpias; run-rate actual ~285 clics totales/mes (~204 no-home) → objetivo **~430–460 clics totales/mes a 60 días y ~650–800 a 90 días** (hipótesis a 180 días: ≥1.000–1.200 clics/mes y CTR no-home ≥1,5 %); sesiones orgánicas limpias ~106 en 11 días (~290/mes) → al menos +50 % en 60 días.
- **KPI de mecanismo (fill):** `ad_impression ÷ ad_slot_view` por página/unidad, y `requests ÷ matched ÷ impresiones` en la UI. Comparar contra 32,7 % (12–17 dic); objetivo operativo de trabajo ≥45–50 % a 60 días si la auditoría identifica causa accionable; sin umbral inventado si no.
- **KPI de comportamiento:** engagement sin centro de datos ≥20 % (hoy 63,8 % en la ventana limpia), páginas/sesión ≥1,27 (línea base histórica) o superior.
- **Guardarraíles:** CLS ≤0,05 y LCP ≤2,5 s en ficha, álbum y banda (`npm run perf:audit`, mediana de 3; la decisión de LCP de la SPEC 33 quedó cerrada el 2026-12-28 con waiver del umbral absoluto y se aplica la misma regla). **Actualizado 2026-12-21 (SPEC 35):** para los experimentos de unidad desde el 2027-01-14, el guardarraíl de LCP es relativo al mismo entorno (+10 % o +100 ms como máximo, el mayor de ambos, contra línea base local; CLS ≤0,05 absoluto); el umbral absoluto de 2,5 s se evalúa con campo/CrUX cuando exista. Sin tres días seguidos con `ad_slot_view > 0` y `ad_impression = 0`; sin caída del CTR de la home por debajo de 6 %; sesiones/ingreso siempre sin Singapur ni China y sin `localhost`/`127.0.0.1`.
- **Gate SERP (CTR):** verificación SERP previa para el lote de metadatos: intento documentado con Google.com (`gl=us&hl=en`) o navegador manual. Si no puede ejecutarse, el usuario decide explícitamente por lote y se registra la dispensa (como en SPEC 33), sin presentarla como hecha ni omitirla en silencio.
- **Gate YouTube (heredado SPEC 25):** 0,1 % de sesiones por vista a 14 días; si no pasa, no se escala a los 25 vídeos.
- **Gate TOP (heredado SPEC 30):** ≥25 clics a 28 días continúa; ≥100 expande a Queen/MJ/GNR.
- **Gate push (SPEC 26):** sin campaña hasta verificación real y ≥3 suscripciones activas con señal de uso.
- **Gate de paquetes de cambios de anuncios:** un cambio por ventana de 14 días, después de cerrar las ventanas activas (13 ene para SPEC 33) o con dispensa explícita y ventana propia; sin efecto medible o con degradación de guardarraíl, se revierte.

### Ventanas y fechas

| Hito | Fecha | Salida |
| --- | --- | --- |
| Lectura, redacción y grilling de SPEC 34 | 2026-12-18 | Baseline congelada, correcciones aplicadas y spec aprobada |
| Cierre Fase 0 (medición) | 2026-12-18 → 20 | Filtro loopback validado, lectura UI `requests`/`matched`, docs actualizados |
| Auditoría de fill por unidad | 2026-12-18 → 22 | Clasificación demanda/colocación/visibilidad y plan de cambios (sin tocar unidades en ventana) |
| Verificación SERP de consultas prioritarias | 2026-12-18 → 22 | Lista de consultas ganables y no ganables, o dispensa explícita registrada |
| Preparación de Fase 2 (CTR) | 2026-12-18 → 30 | Triage, borradores de metadatos/Quick answer; sin lotes de bajo impacto |
| Lectura lote del 14 dic | 29/30 dic | Decisión por URL (SPEC 30/33) |
| Lectura 14 días lote SPEC 33 + Fase 2 álbumes/bandas | 2026-12-30 | CTR, `ad_slot_view`, CWV (SPEC 33) |
| Cierre lote 1 SPEC 18 | 2026-12-31 | Decisión de lotes 2–4 |
| Lectura 28 días SPEC 30 (sprint/control/TOP 20) | 2027-01-07 | Decisión de ampliar TOP y desbloquear sus páginas |
| Lectura 28 días lote SPEC 33 + Fase 2 | 2027-01-13 | Decisión de ampliar/ajustar/revertir; fin del bloqueo de unidades en home/read |
| Cambios de unidades de anuncios (si la auditoría lo justifica) | desde 14 ene | Un cambio por ventana; lectura 14 d = 28 ene; 28 d = 11 feb |
| Revisión de idioma (sin cambios) | 2027-03-07 | Según `03-idioma-espanol.md` |
| Revisión 90 días SPEC 34 | 2027-03-18 | Cierre o continuación |

### Consultas reproducibles

```text
# GSC: run-rate y CTR por fecha (ajustar fechas al leer)
query_search_analytics
  site_url: "https://storiesbehindsongs.com/"
  start_date: "2026-12-07"  end_date: "2026-12-16"
  dimensions: ["date"]        # o ["page"], ["query"], ["country"], ["device"]

# GSC: no-home / home (por página, calcular fuera)
# GA4: ventana limpia «sin centro de datos»
run_report
  property_id: "443516093"
  date_ranges: [{ start_date: "2026-12-07", end_date: "2026-12-17" }]
  dimensions: ["sessionDefaultChannelGroup"]
  metrics: ["sessions","engagedSessions","screenPageViews","publisherAdImpressions","totalAdRevenue"]
  currency_code: "MXN"
  dimension_filter: country not in ["Singapore","China"]

# GA4: fill por página (12–17 dic)
run_report
  property_id: "443516093"
  date_ranges: [{ start_date: "2026-12-12", end_date: "2026-12-17" }]
  dimensions: ["pagePath"]
  metrics: ["eventCount"]
  dimension_filter: eventName = "ad_slot_view"   # repetir con "ad_impression"

# AdSense: solo vía UI filtrando la fila storiesbehindsongs.com
# (Sites: requests, matched, impressions, clicks, revenue, RPM, visibilidad)
```

---

## Plan de implementación

1. **Fase 0 — cierre de medición (18–20 dic, P0).** Validar/activar `internal_dev_loopback` en la UI de GA4; leer `requests`/`matched`/impresiones en AdSense UI y anotar la limitación de la API; actualizar la lectura en `docs/medicion/04-adsense-ga4-y-trafico-interno.md` y la baseline de este spec.
2. **Fase 1 — auditoría de fill y plan de cambios de unidades (18–22 dic auditoría, P1; cambios desde 14 ene o con dispensa/ventana propia).** Clasificar cada bloque y página; validar `layoutKey` in-feed y formato/tamaño del sidebar; documentar cambios propuestos con causa; corregir unidades solo tras cerrar las ventanas activas (13 ene para SPEC 33); si el sidebar requiere tamaño fijo, extender `AdSlot` con tests; colapsar `unfilled` solo si no provoca CLS; medir a 14/28 días.
3. **Fase 2 — CTR cualificado (preparación 18–30 dic; ejecución por ventanas).** Triage de consultas; verificación SERP o dispensa explícita; redactar metadatos/Quick answer de la siguiente ronda cuando abran las páginas; aplicar desde 30/31 dic, 7 ene y 13 ene según ventana, con fecha, backup, manifiesto y control; no solapar con SPEC 18/30/33.
4. **Fase 3 — distribución (P2).** Ejecutar el piloto UTM de 5 vídeos de SPEC 25 y leerlo a 14 días con su cadena de ingresos; cuando SPEC 26 esté verificada y haya ≥3 suscripciones activas con uso, una campaña push con UTM; revisar el gate de páginas TOP el 7 ene.
5. **Fase 4 — revisión 90 días y cierre.** Actualizar docs de estrategia, medición y README; archivar la spec si procede; dejar documentados los experimentos descartados y el backlog de diversificación.

---

## Criterios de aceptación

1. La línea base del 2026-12-18 está escrita y es reproducible con las consultas de esta spec; las cifras históricas de SPEC 33 no se sobrescriben.
2. Fase 0 cerrada: estado del filtro `internal_dev_loopback` documentado, lectura de `requests`/`matched`/impresiones de la UI de AdSense con fecha y `docs/medicion/04-adsense-ga4-y-trafico-interno.md` actualizado.
3. La auditoría de fill por unidad/página existe con clasificación de causa y fecha; no se modifica ningún bloque sin causa escrita.
4. Ninguna página ni unidad de anuncio en ventana activa (SPEC 18, 30, 32, 33) se toca antes de su fecha de lectura; las fechas quedan registradas. Los cambios de unidades en home/`/read/*` esperan a la lectura del 13 ene o a dispensa explícita con ventana propia.
5. No se añade ningún bloque nuevo ni se activan Auto Ads, anclas, sticky o NPA por defecto.
6. El triage de consultas distingue intención ganable (significado/historia) de letra/nombre de álbum; no se usa «zero-click» como hecho sin verificación SERP.
7. Si se aplica un lote de CTR, tiene verificación SERP (o dispensa explícita documentada), lista de URLs, antes/después, grupo de control, backup y fecha.
8. Todo cambio de anuncio se revierte si CLS > 0,05, LCP > 2,5 s o cae engagement; las lecturas a 14/28 días quedan documentadas. *Actualizado 2026-12-21 por SPEC 35:* para los experimentos de unidad desde el 2027-01-14 aplica el guardarraíl relativo local + CLS de SPEC 35 mientras no exista lectura de campo/CrUX o se cierre la decisión de LCP de SPEC 33.
9. Distribución: el piloto UTM de YouTube tiene sesiones atribuidas medidas y lectura a 14 días; la campaña push solo existe si SPEC 26 está operativa, verificada y con ≥3 suscripciones activas con señal de uso.
10. La cadena YouTube/push → sesiones → `ad_impression`/`totalAdRevenue` se mide con el corte sin centro de datos y se separa de los experimentos de CTR.
11. `docs/estrategia/00-objetivos-y-kpis.md`, `01-seo.md`, `02-monetizacion-adsense.md`, `07-adquisicion-youtube-y-search.md`, `docs/medicion/04-adsense-ga4-y-trafico-interno.md`, `docs/README.md` y `specs/TODO.md` reflejan las metas actualizadas y apuntan a esta spec.
12. Revisión del 2027-03-18 documentada con decisión escrita: continuar, ajustar o cerrar.

---

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El CTR no se mueve porque las impresiones son zero-click/intención baja | Verificación SERP temprana; foco en consultas con intención ganable; si no hay clic posible, se documenta y se pasa a contenido/distribución, no a más metadatos. |
| Se contamina la atribución de las SPEC 30/33/18 | No tocar sus páginas ni unidades de anuncio hasta sus lecturas (29/30 dic, 31 dic, 7 ene, 30 dic/13 ene); grupo de control y fecha en cada lote. |
| Tocar unidades de anuncio y empeorar LCP/CLS o UX | Un cambio por ventana tras cerrar ventanas activas, causa documentada, `perf:audit` y reversión; `minHeight` estable; no colapsar si provoca CLS; sidebar con extensión de `AdSlot` testeada. |
| La UI de AdSense mezcla los dos sitios de la cuenta | Leer siempre la fila `storiesbehindsongs.com` del informe Sites; si no se puede aislar, documentar la limitación y no inventar `requests`/`matched`. |
| El filtro loopback no se activa y quedan sesiones de desarrollo | Regla de lectura sin centro de datos y exclusión de `localhost`/`127.0.0.1`; documentar el estado sin bloquear la medición. |
| El piloto de YouTube no convierte (retención baja) | Puerta de 0,1 % sesiones/vista a 14 días heredada de SPEC 25; si no pasa, no se escalan los 25 vídeos y se corrige el CTA. |
| El volumen sigue siendo insuficiente y el ingreso no es material | Reportar ingreso como observación, no como umbral; enfocar en KPIs de CTR/sesiones/fill; diversificación fuera de esta spec cuando haya >10k PV/mes. |
| Interpretar el pico de impresiones como éxito de ingresos | La ecuación de ingreso y los escenarios están escritos; el run-rate (~MXN 3,8–3,9/mes) es explícito y no se promete MXN sin volumen. |

---

## Referencias

- `docs/estrategia/00-objetivos-y-kpis.md`
- `docs/estrategia/01-seo.md`
- `docs/estrategia/02-monetizacion-adsense.md`
- `docs/estrategia/04-experimentos-contenido.md`
- `docs/estrategia/07-adquisicion-youtube-y-search.md`
- `docs/medicion/04-adsense-ga4-y-trafico-interno.md`
- `docs/operacion/01-cmp-adsense.md`
- `docs/operacion/09-adquisicion-utm.md`
- `docs/operacion/10-notificaciones-push.md`
- `specs/18-contenido-editorial-seo.md`
- `specs/33-crecimiento-organico-ctr-fill-medicion.md`
- `specs/implementados/25-adquisicion-youtube-y-search.md`
- `specs/implementados/26-notificaciones-push-manuales.md`
- `specs/implementados/29-ingresos-adsense.md`
- `specs/implementados/30-ctr-y-top-20-nirvana.md`
- `specs/implementados/31-ingresos-fill-cmp-e-inventario.md`
- `specs/implementados/32-top-the-beatles-songs.md`
- `docs/README.md`
- `specs/TODO.md`

---

## Registro de implementación (2026-12-18)

> **Estado de esta pasada:** ejecutadas la Fase 0 (lo verificable por API), la
> Fase 1 (auditoría de fill por página/unidad) y la preparación de la Fase 2
> (triage y borradores), todo documentado; **sin cambios de código, contenido,
> bloques ni unidades de anuncio**. La spec no se archiva: las lecturas, la
> distribución y la revisión a 90 días siguen abiertas. **Dispensa SERP
> explícita concedida por el usuario el 2026-12-29** (el intento anti-bot del
> 2026-12-18 sigue documentado; la verificación no se presenta como hecha).

### Hecho

- **Fase 0 — medición:**
  - Línea base congelada del 2026-12-18 revisada en
    `docs/medicion/04-adsense-ga4-y-trafico-interno.md` y en `docs/estrategia/00`,
    `01`, `02`, `07`, `docs/README.md` y `specs/TODO.md`; la línea base histórica
    de SPEC 33 (31,5 %) no se sobrescribe.
  - `internal_dev_loopback`: sin tráfico de `127.0.0.1` en 12–17 dic; el
    usuario confirmó el 2026-12-28 que ya estaba **Activo** (no verificable por
    API).
  - Hallazgo de limpieza: la ventana 12–17 dic contiene **11 `ad_slot_view` de
    `localhost`** el 14 dic (2 sesiones / 11 PV; `/top-the-beatles-songs/` 6,
    `/` 2, `come-together` 2, `/videos/the-beatles/yesterday/` 1). El fill del
    sitio limpio es **69/200 = 34,5 %**; la base congelada 69/211 = 32,7 % se
    conserva como referencia con todos los hosts.
  - `requests`/`matched` de AdSense UI: pendientes de lectura manual (no
    accesibles por API; última lectura documentada 2026-12-16). No se inventan
    valores.
- **Fase 1 — auditoría de fill (2026-12-18):**
  `docs/medicion/06-auditoria-fill-unidad-2026-12-18.md`. Mapa de los 5 bloques
  y sus formatos/alturas; fill limpio por sección (home 49/23 = 46,9 %;
  `/read/*` 134/41 = 30,6 %; `/albums/*` 7/3 = 42,9 %; `/bands/*` 8/2 = 25,0 %;
  total 200/69 = 34,5 %); **16 páginas generan las 69 impresiones, 34 tienen
  `ad_slot_view` sin impresión y 16 con `AdSlot` tienen PV y 0 vista**. Se
  intentó consultar `customEvent:ad_slot` y GA4 devolvió 400: los parámetros
  `ad_slot`/`ad_format`/`ad_layout` **no estaban registrados como dimensiones
  personalizadas**, así que no había desglose empírico por bloque/formato
  (**resuelto el 2026-12-28**: registradas y validadas; valores desde el
  2026-12-23; ver `docs/medicion/04`). Clasificación provisional por
  familia y plan de cambios propuestos (sidebar/tamaño fijo con extensión de
  `AdSlot` y tests, validez del `layoutKey` in-feed, unidad `SLOT_HOME`
  reutilizada en 6 familias, revisión de páginas 0 impresión); colapso de
  `unfilled` descartado por ahora por riesgo de CLS. Ningún cambio aplicado.
- **Fase 2 — preparación de CTR (sin aplicar lotes):**
  `docs/estrategia/08-triage-consultas-ctr-2026-12-18.md`. GSC 3–16 dic:
  2.286 consultas visibles, 11.511 impresiones, 31 clics, **23 consultas con
  clic**; top 60 = 5.225 impresiones y 10 clics. Clasificación por intención
  (significado/historia/autoría prioritario; ad-libs, nombres/tracklist/fecha
  de álbum y solo-letra documentados como no perseguibles; género/contexto de
  banda para su ventana). El top 60 aterriza en páginas de ventanas activas
  (29/30 dic, 31 dic, 7 ene, 30 dic/13 ene, SPEC 32): **no hay páginas
  desbloqueadas con volumen material del 18 al 30 dic**. Borradores de
  metadatos y Quick answer propuestos para páginas que abren el 29/30 dic y el
  7 ene, marcados como no aplicados.
  - **SERP:** intento documentado con Google.com `gl=us&hl=en` para
    `another one bites the dust meaning` el 2026-12-18; Google devolvió
    página de error/anti-bot, sin SERP. El proveedor de búsqueda alterno dio
    resultados editoriales direccionales, que no sustituyen la verificación de
    EE. UU. **Dispensa explícita del usuario concedida el 2026-12-29:** «Para
    el tema del SERP de EEUU solicito la dispensa de forma explícita». Cubre el
    gate SERP para aplicar los lotes por ventanas; la verificación no se
    presenta como hecha y la limitación queda documentada en cada lote.
- **Fase 3/4 (distribución/cierre):** sin cambios; siguen dependientes de
  SPEC 25/26, lecturas del 7 ene y revisión del 2027-03-18.
- **Verificación:** cambios exclusivamente de documentación (`docs/medicion/04`,
  `docs/medicion/01`, `docs/estrategia/00`, `01`, `02`,
  `docs/README.md`, `specs/TODO.md`, `CLAUDE.md`, nuevos docs 06 y 08 y esta
  spec). Sin modificar `src/`, `content/` ni variables de anuncios.

### Pendiente (requiere UI o decisión humana)

1. ~~Validar/activar `internal_dev_loopback` en GA4 y registrar el estado.~~
   **Hecho (2026-12-28):** reportado por el usuario que ya estaba Active.
2. ~~Registrar dimensiones personalizadas de evento `ad_slot`, `ad_format` y
   `ad_layout` en GA4~~ y ~~leer `requests`/`matched`/impresiones en AdSense
   (fila `storiesbehindsongs.com`, 7 días)~~ (**hechos el 2026-12-28**: la
   lectura se hizo con `sbs-adsense`: 21–27 dic, 267 solicitudes / 72
   coincidentes / 68 impresiones / 0 clics / MXN 0,74 / 74,63 % visibilidad);
   actualizar `docs/medicion/04-adsense-ga4-y-trafico-interno.md`.
3. ~~Decisión explícita del usuario sobre la dispensa SERP para el primer lote
   de la siguiente ronda; sin ella se mantiene el gate.~~ **Hecho (2026-12-29):**
   el usuario concedió la dispensa explícita de la comprobación SERP de EE. UU.;
   queda registrada en esta spec, SPEC 33 (criterio 4), `docs/estrategia/08`,
   la checklist `docs/medicion/08`, `CLAUDE.md` y `specs/TODO.md`.
4. Lecturas de ventanas (29/30 dic, 31 dic, 7 ene, 30 dic/13 ene) y después
   aplicar/valorar los borradores y cambios de unidades propuestos (un cambio
   por ventana desde el 14 ene, con reversión si CLS > 0,05, LCP > 2,5 s o cae
   el engagement).
5. Fase 3 (piloto UTM YouTube y push condicionado) y revisión a 90 días
   (2027-03-18).

---

## Evaluación de cierre (2026-12-21)

Revisada tras el grilling de SPEC 35 (`specs/35-ingresos-adsense-estrategia-enfoque-mixto.md`).
**No se puede cerrar ni mover a `specs/implementados/` todavía.**
SPEC 35 coordina y cubre parte de la Fase 0 y de la medición, pero no satisface
los criterios ligados a ventanas, distribución ni revisión a 90 días.

| Criterio | Estado al 2026-12-21 | Qué falta |
| ---: | --- | --- |
| 1. Línea base 2026-12-18 reproducible sin sobrescribir SPEC 33 | ✅ Cumplido | Mantener la base histórica al añadir la lectura del 21 dic (SPEC 35). |
| 2. Fase 0 cerrada: loopback, lectura UI `requests`/`matched`, `docs/medicion/04` actualizado | ✅ Cumplido (2026-12-28) | `internal_dev_loopback` confirmado **Activo** (reportado por el usuario), `requests`/`matched` leídos con `sbs-adsense` (21–27 dic: 267/72/68 imp/MXN 0,74/74,63 % visibilidad) y `docs/medicion/04` actualizado (dimensiones de evento validadas). |
| 3. Auditoría de fill por unidad/página con causa y fecha | ⚠️ Parcial | Existe la auditoría del 18 dic con clasificación provisional; falta el desglose por unidad/formato (dimensiones GA4 + UI) para causa definitiva. |
| 4. No tocar páginas/unidades en ventana activa antes de su fecha | ✅ Cumplido hasta hoy | Mantener hasta 29/30 dic, 31 dic, 7 ene y 30 dic/13 ene. |
| 5. Sin bloques nuevos, Auto Ads, anclas, sticky ni NPA por defecto | ✅ Cumplido | Mantener. |
| 6. Triage de intención y no afirmar zero-click sin SERP | ✅ Cumplido (docs/estrategia/08) | Gate SERP **dispensado explícitamente por el usuario el 2026-12-29**; la hipótesis zero-click no se afirma como hecho. |
| 7. Lote de CTR con verificación SERP o dispensa, URLs, antes/después, control, backup y fecha | ⏳ No aplicado todavía por SPEC 34 | Dispensa SERP explícita concedida el 2026-12-29; al aplicar desde las ventanas abiertas basta documentar la limitación y registrar lista de URLs, antes/después, control, backup y fecha. |
| 8. Cambios de anuncio con guardarraíl y lecturas 14/28 días | ⏳ Sin cambios de anuncio de SPEC 34 aún | Experimentos de unidad desde 14 ene con el guardarraíl de LCP actualizado (nota prospectiva de SPEC 35), CLS/engagement y lecturas a 14/28 días. |
| 9. Piloto UTM YouTube con sesiones atribuidas y lectura a 14 días; push solo con SPEC 26 verificada y ≥3 suscripciones | ❌ Pendiente | Ejecutar el piloto de 5 vídeos (SPEC 25), medir sesiones y leer a 14 días. Push sigue condicionado. |
| 10. Cadena YouTube/push → sesiones → `ad_impression`/`totalAdRevenue` limpia y separada de CTR | ❌ Pendiente | Depende del criterio 9. |
| 11. Docs de estrategia/medición/README/TODO actualizados | ✅ Cumplido el 18 dic | Refrescar al cierre con resultados de SPEC 35 y lecturas. |
| 12. Revisión a 90 días (2027-03-18) documentada | ❌ Pendiente | Fecha futura; decisión escrita de continuar, ajustar o cerrar. |

**Requisitos mínimos para moverla a `specs/implementados/`:** cerrar los
criterios 2, 7, 8, 9, 10 y 12; los criterios 7/8 se cierran con los gates y
lecturas de cada lote/experimento, y el 12 con la revisión del **2027-03-18**.
La primera fecha posible de cierre es **2027-03-18**. Si se opta por retirarla
antes como «reemplazada por SPEC 35», debe ser una decisión explícita del
usuario y registrarse; no se hizo en este grilling.
