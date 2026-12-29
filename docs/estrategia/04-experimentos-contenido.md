# Experimentos de contenido

> **Estado:** Vigente
> **Última actualización:** 2026-12-29
> **Responsable:** lead editorial / implementador

## Regla

Cada lote de la SPEC 18 se registra aquí antes de aplicar y se cierra a los 28
días completos. Sin ventana completa no hay decisión. Un lote no se solapa con el
siguiente hasta que su medición esté cerrada. El procedimiento operativo
—comandos, backup, fuentes, auditoría y reversión— vive en
[../operacion/04-contenido-editorial-lotes.md](../operacion/04-contenido-editorial-lotes.md).

## Plantilla por lote

```md
### Lote N — YYYY-MM-DD

- **Fichas:** lista de `banda/canción`.
- **Álbumes:** lista de `banda/álbum`.
- **Cambio aplicado:** título, descripción, cuerpo, FAQ, `fact_sheet`, enlaces
  internos y fuentes.
- **Baseline:** CTR, posición e impresiones por URL en los 28 días anteriores
  (GSC, ventana exacta y fecha de exportación).
- **Resultado a 28 días:** misma tabla, con la ventana exacta.
- **Decisión por URL:** mantener / revertir / revisar sin revertir.
- **Decisión de lote:** continuar o pausar y revisar el estándar.
- **Backup usado para revertir:** ruta en `content/seo/backup/`.
```

Regla de decisión, por URL:

- **Mantener:** el CTR mejora, o la posición mejora ≥ 2 puestos sin perder CTR.
- **Revertir:** el CTR cae ≥ 20 % relativo y la posición no mejora.
- **Revisar sin revertir:** las impresiones cambian > 30 % (estacionalidad o
  cambio del universo de consultas).

Si menos de la mitad de las URLs del lote mejoran, se pausa el lote siguiente y
se revisa el estándar antes de continuar. La reversión se hace con el backup
exportado y el manifiesto de `content/seo/manifest.json`.

## Lote 1 — 2026-12-03

- **Fichas (5):**
  - `guns-n-roses/patience`
  - `guns-n-roses/estranged`
  - `guns-n-roses/dont-cry`
  - `michael-jackson/we-are-the-world`
  - `pearl-jam/better-man`
- **Cambio aplicado:** `seo_title`, `seo_description`, cuerpo completo, FAQ de 4
  respuestas, `fact_sheet` con fuentes primaria y secundaria, y 2–3 enlaces
  contextuales dentro del cuerpo. Aplicado con `apply-seo-content.ts --apply`,
  con backup previo.
- **Backup:** `content/seo/backup/2026-12-03T23-55-48-820Z/stories.json`.
- **Baseline:** exportación por URL de GSC del **2026-11-01 al 2026-11-30**
  (PT), descargada el **2026-12-04**. La API devuelve filas principales, no el
  universo completo; se usa como foto de partida, no como censo.

  | URL | Clics | Impresiones | CTR | Posición |
  | --- | ---: | ---: | ---: | ---: |
  | `/read/michael-jackson/we-are-the-world/` | 2 | 320 | 0,63 % | 24,1 |
  | `/read/guns-n-roses/patience/` | 1 | 505 | 0,20 % | 18,4 |
  | `/read/guns-n-roses/dont-cry/` | 1 | 69 | 1,45 % | 15,0 |
  | `/read/guns-n-roses/estranged/` | 0 | 143 | 0,00 % | 37,1 |
  | `/read/pearl-jam/better-man/` | 0 | 67 | 0,00 % | 19,4 |

  Total de las cinco: 4 clics, 1.104 impresiones, CTR 0,36 % y posición media
  ponderada por impresiones 22,3. El sitio completo en la misma ventana: 22 clics, 1.708
  impresiones, CTR 1,29 % y posición media 20,2.
- **Resultado a 28 días:** pendiente. Ventana objetivo: 2026-12-04 a
  2026-12-31.
- **Decisión:** pendiente de la ventana completa.
- **Estado:** en medición. No se aplica el lote 2 hasta cerrar este.

### Nota de plataforma dentro de la ventana (2026-12-07)

La SPEC 22 se cerró el 2026-12-07 con cambios que tocan la plantilla de ficha:
fachada de YouTube (`VideoFacade`), cuatro bloques manuales de AdSense (dos en
ficha: in-article tras Quick facts y multiplex al cierre) y portada de álbum por
`next/image`.

- **Qué no cambia:** la decisión del lote 1 se toma con **CTR, posición e
  impresiones de GSC**, que se miden en la SERP y no dependen de la plantilla.
  No se reinicia la ventana.
- **Qué no se compara:** engagement, CWV y comportamiento de esta ventana no se
  comparan con los días anteriores al 2026-12-07. La SPEC 22 ya advirtió que no
  promete subir posiciones con CWV.
- **Si la posición a 28 días es ambigua:** se documenta el confundidor y se
  extiende la lectura 14 días antes de decidir revertir. El CTR sigue siendo el
  criterio principal.

La tabla de posición 2026-11-09 → 2026-12-06 de
[01-seo.md](01-seo.md) es la línea base de la SPEC 22; no sustituye la línea
base por URL del lote 1 (2026-11-01 → 2026-11-30).

## Lote 2 — preparado, sin aplicar (2026-12-04; verificado 2026-12-07)

- **Fichas (6):**
  - `the-rolling-stones/gimme-shelter`
  - `the-beatles/let-it-be`
  - `pearl-jam/rearviewmirror`
  - `led-zeppelin/kashmir`
  - `the-beatles/i-want-to-hold-your-hand`
  - `michael-jackson/smooth-criminal`
- **Sexta ficha:** `smooth-criminal` fue la pendiente del grupo A con más
  impresiones en la exportación 2026-11-01 → 2026-11-30 (63), por delante de
  `i-just-cant-stop-loving-you` (22), `here-comes-the-sun` (20) y `black-dog`
  (16). La elección usa la foto de GSC, no intuición.
- **Contenido preparado:** 6 JSON en `content/seo/stories/`, con 627–801
  palabras de cuerpo, `seoTitle` de 40–52 caracteres, `seoDescription` de
  130–139, 3 enlaces internos contextuales, FAQ de 43–57 palabras por respuesta
  y `factSheet` con 3–4 fuentes. Las 19 URLs de fuentes respondieron 200 el
  2026-12-04 y se volvieron a verificar el 2026-12-07 (19/19).
- **Dry-run:** `npm run content:apply` muestra 6 `update` y ningún `conflict`.
  **No se aplicó**: la base sigue con 5 fichas y `content_updated_at` no cambió.
- **Pendiente antes de aplicar:** cerrar la ventana del lote 1 (2026-12-31),
  revisar hechos/fuentes/tono con el lead editorial, exportar el baseline por
  URL de estas 6 fichas con la ventana **2026-12-04 → 2026-12-31** (los 28 días
  inmediatamente anteriores a la aplicación, prevista para el **2027-01-04**
  tras leer el cierre del lote 1), y entonces ejecutar el runbook.
- **Verificación (2026-12-07):** dry-run con 6 `update` y 0 `conflict`; la base
  sigue con 5 fichas y `content_updated_at` sin cambios; 19/19 fuentes del lote
  responden 200; 65/65 enlaces internos de las 22 fichas apuntan a rutas
  existentes; `npm run lint`, `npx tsc --noEmit`, `npm test`,
  `npm run build` y `content:audit -- --strict` en verde.
- **Álbumes:** los 32 tienen contexto desde el 2026-12-04 (incluidos
  *Bleach* y *Nevermind*) y al menos una fuente en `albums.sources`. Las 64
  fuentes primaria + secundaria son una mejora opcional.
- **Brecha de la SPEC 22 que cierra el lote 2:** `smooth-criminal` conserva un
  `<iframe>` de YouTube en `body_html`; al aplicar el lote se sustituye el
  cuerpo y se elimina. Los otros 3 iframes de las 22 fichas
  (`i-just-cant-stop-loving-you`, `thriller`, `territorial-pissings`) se limpian
  en los lotes 3 y 4. Las 19 fichas restantes con iframe quedan fuera de esta
  spec.

## Lote 3 — preparado en borradores (2026-12-04)

- **Fichas (6):**
  - `michael-jackson/i-just-cant-stop-loving-you`
  - `the-beatles/here-comes-the-sun`
  - `led-zeppelin/black-dog`
  - `the-rolling-stones/jumpin-jack-flash`
  - `guns-n-roses/knockin-on-heavens-door`
  - `nirvana/aneurysm`
- **Selección:** las 4 pendientes del grupo A con más impresiones
  (`i-just-cant-stop-loving-you` 22, `here-comes-the-sun` 20, `black-dog` 16,
  `jumpin-jack-flash` 5) más 2 de las tres que empataban a 3 impresiones
  (`knockin-on-heavens-door`, `aneurysm`, `thriller`). Se eligieron las dos con
  cuerpo más delgado y más margen de posición: `knockin` (265 palabras,
  posición 41) y `aneurysm` (364 palabras, posición 7). `thriller` (629
  palabras, posición 9,3) queda para el lote 4.
- **Baseline (GSC 2026-11-01 → 2026-11-30):**

  | URL | Clics | Impresiones | CTR | Posición |
  | --- | ---: | ---: | ---: | ---: |
  | `/read/michael-jackson/i-just-cant-stop-loving-you/` | 0 | 22 | 0,00 % | 14,6 |
  | `/read/the-beatles/here-comes-the-sun/` | 0 | 20 | 0,00 % | 28,4 |
  | `/read/led-zeppelin/black-dog/` | 0 | 16 | 0,00 % | 18,2 |
  | `/read/the-rolling-stones/jumpin-jack-flash/` | 0 | 5 | 0,00 % | 15,8 |
  | `/read/guns-n-roses/knockin-on-heavens-door/` | 0 | 3 | 0,00 % | 41,0 |
  | `/read/nirvana/aneurysm/` | 0 | 3 | 0,00 % | 7,0 |

  Total: 0 clics, 69 impresiones, CTR 0,00 %, posición media ponderada 20,3.
- **Contenido preparado:** 6 JSON en `content/seo/drafts/lote-3/` (fuera del
  alcance de `content:apply`), con 631–679 palabras, títulos de 47–52,
  descripciones de 128–140, 3 enlaces internos, FAQ de 42–56 palabras y
  `factSheet` con 3 fuentes (18 URLs verificadas 200 el 2026-12-04).
- **Estado:** preparado, sin aplicar. Se mueve a `content/seo/stories/` y se
  aplica cuando cierre la medición del lote 2.
- **Álbumes:** siguen pendientes y sin tocar.

## Lote 4 — preparado en borradores (2026-12-04)

- **Fichas (5):**
  - `michael-jackson/thriller`
  - `the-beatles/love-me-do`
  - `the-rolling-stones/i-cant-get-no-satisfaction`
  - `nirvana/territorial-pissings`
  - `pearl-jam/black`
- **Baseline (GSC 2026-11-01 → 2026-11-30):**

  | URL | Clics | Impresiones | CTR | Posición |
  | --- | ---: | ---: | ---: | ---: |
  | `/read/michael-jackson/thriller/` | 0 | 3 | 0,00 % | 9,3 |
  | `/read/the-beatles/love-me-do/` | 0 | 2 | 0,00 % | 9,0 |
  | `/read/the-rolling-stones/i-cant-get-no-satisfaction/` | 0 | 2 | 0,00 % | 92,0 |
  | `/read/nirvana/territorial-pissings/` | 0 | 1 | 0,00 % | 4,0 |
  | `/read/pearl-jam/black/` | 0 | 1 | 0,00 % | 58,0 |

  Total: 0 clics, 9 impresiones, CTR 0,00 %, posición media ponderada 32,4.
- **Contenido preparado:** 5 JSON en `content/seo/drafts/lote-4/`, con 601–637
  palabras, títulos de 40–52, descripciones de 123–146, 3 enlaces internos, FAQ
  de 41–57 palabras y `factSheet` con 3 fuentes (15 URLs verificadas 200 el
  2026-12-04).
- **Estado:** preparado, sin aplicar. Se mueve a `content/seo/stories/` cuando
  cierre la medición del lote 3.
- **Álbumes:** siguen pendientes y sin tocar.

Con esto, las 22 fichas de la SPEC 18 tienen contenido final: 5 aplicadas y 17
redactadas en borradores o listas para aplicar.

## Álbumes — fuentes preparadas (2026-12-04)

- Las **64 entradas** de fuentes de los 32 álbumes (2 por álbum, una primaria y
  una secundaria) están en
  [../operacion/06-fuentes-albumes.md](../operacion/06-fuentes-albumes.md), con
  el bloque que acepta el campo **Sources** del admin. Son una **mejora
  opcional**, no un requisito: Wikipedia ya cubre el mínimo.
- **53 URLs únicas** verificadas con `curl` y respondieron 200 ese día.
- Organizadas en 4 bloques de 7/7/7/6 álbumes más la revisión de los 5 de Guns
  N' Roses: 7 + 7 + 7 + 6 + 5 = 32.
- **Estado de carga:** los 32 álbumes tienen ya **una entrada de Wikipedia en
  español** en `albums.sources`, aceptada como mínimo por la SPEC 18. Las 64
  entradas de esta ficha **no están aplicadas**; son una mejora opcional y
  sustituirán esa línea o se sumarán a ella según lo que se pegue en el campo.
- **Contexto completado:** *Bleach* y *Nevermind* tenían 0 palabras. El
  2026-12-04 se cargaron 282 y 241 palabras, respectivamente, con hechos
  verificados y dos fuentes cada uno: Wikipedia en español (terciaria) y
  Ultimate Classic Rock (secundaria). Backup previo en
  `content/seo/backup/2026-12-04T17-58-35-899Z/albums.json`. La auditoría
  `npm run content:audit -- --strict` cierra en verde con **32/32 álbumes**.
- Las 64 entradas de fuentes de esta ficha para primaria + secundaria siguen
  sin aplicar; son una mejora opcional.

## Ampliación de CTR fuera de la ventana (2026-12-14)

Fichas fuera del sprint y del grupo de control de la SPEC 30 que se trabajan
sin esperar al 24 de diciembre:

- `led-zeppelin/black-dog`
- `nirvana/territorial-pissings`
- `michael-jackson/thriller`
- `the-beatles/love-me-do`

- **Cambio aplicado:** `seo_title` y `seo_description` con `npm run meta:apply
  -- --apply` (backup en
  `content/seo/meta/backup/2026-12-14T15-44-34-976Z/meta.json`), bloque
  **Quick answer** con respuesta directa propia y metadatos sincronizados en
  los borradores de los lotes 3 y 4. No se tocan cuerpo, FAQ ni `fact_sheet`:
  los lotes editoriales siguen su secuencia.
- **Baseline GSC (2026-11-15 → 2026-12-12):**

  | URL | Clics | Impresiones | CTR | Posición |
  | --- | ---: | ---: | ---: | ---: |
  | `/read/led-zeppelin/black-dog/` | 0 | 337 | 0,00 % | 9,1 |
  | `/read/nirvana/territorial-pissings/` | 0 | 246 | 0,00 % | 6,0 |
  | `/read/michael-jackson/thriller/` | 0 | 188 | 0,00 % | 8,4 |
  | `/read/the-beatles/love-me-do/` | 0 | 139 | 0,00 % | 9,1 |
  | **Total** | **0** | **910** | **0,00 %** | — |

- **Medición:** ventana de 14 días desde 2026-12-15; lectura el 2026-12-29 o
  30 (GSC publica con ~2 días de rezago). El bloque no toca las 12 fichas de
  la SPEC 30.
- **Resultado a 14 días (lectura 2026-12-29):** corte GSC **2026-12-15 →
  2026-12-27** (13 de los 14 días de la ventana: el 2026-12-28 aún no estaba
  publicado en GSC al consultar; la ventana completa termina el 2026-12-28).
  Consulta `sbs-search-console.query_search_analytics`, propiedad
  `https://storiesbehindsongs.com/`, tipo web; la ventana previa comparable
  (`2026-12-01 → 2026-12-14`, 14 días) se añade para contexto porque el
  baseline congelado es de 28 días.

  | URL | Clics | Impresiones | CTR | Posición |
  | --- | ---: | ---: | ---: | ---: |
  | `/read/led-zeppelin/black-dog/` | 1 | 216 | 0,46 % | 10,3 |
  | `/read/nirvana/territorial-pissings/` | 3 | 569 | 0,53 % | 7,9 |
  | `/read/michael-jackson/thriller/` | 0 | 91 | 0,00 % | 9,9 |
  | `/read/the-beatles/love-me-do/` | 0 | 175 | 0,00 % | 9,0 |
  | **Total** | **4** | **1.051** | **0,38 %** | **8,7** |

  | URL | Baseline 28 d (15 nov → 12 dic) | Previo 14 d (1 → 14 dic) | Lectura 13 d (15 → 27 dic) | Impresiones/día vs baseline | Impresiones/día vs previo |
  | --- | ---: | ---: | ---: | ---: | ---: |
  | `black-dog` | 0 clics / 337 imp / 0,00 % / pos 9,1 | 0 / 433 / 0,00 % / 8,4 | 1 / 216 / 0,46 % / 10,3 | +38 % | −46 % |
  | `territorial-pissings` | 0 / 246 / 0,00 % / 6,0 | 1 / 395 / 0,25 % / 6,1 | 3 / 569 / 0,53 % / 7,9 | +398 % | +55 % |
  | `thriller` | 0 / 188 / 0,00 % / 8,4 | 1 / 239 / 0,42 % / 8,4 | 0 / 91 / 0,00 % / 9,9 | +4 % | −59 % |
  | `love-me-do` | 0 / 139 / 0,00 % / 9,1 | 0 / 182 / 0,00 % / 9,4 | 0 / 175 / 0,00 % / 9,0 | +171 % | +4 % |
  | **Total** | **0 / 910 / 0,00 % / 8,1** | **2 / 1.249 / 0,16 % / 7,8** | **4 / 1.051 / 0,38 % / 8,7** | **+149 %** | **−9 %** |

  - **Contexto del sitio:** en el mismo corte el sitio completo suma 71 clics
    / 13.848 impresiones (CTR 0,51 %, 1.065 imp/día) frente a 87 / 20.932
    (0,42 %, 1.495 imp/día) en el previo de 14 días: las impresiones/día del
    sitio caen −29 % (triage de la caída en `docs/medicion/09-triage-gsc-2026-12-28.md`),
    mientras el lote cae solo −9 % y mejora su CTR. La comparación contra el
    baseline de 28 días está confundida por el salto de tráfico del 6 dic y por
    esa caída posterior; se usa sobre todo frente al previo de 14 días.
  - **Señal por URL:** solo `territorial-pissings` (3 clics, CTR 0,53 %; el
    desglose de consultas no muestra los clics por anonimización) y `black-dog`
    (1 clic, en `black dog led zeppelin meaning`, 50 imp, posición 10,72)
    convierten clic tras el cambio; sus posiciones empeoran (6,0 → 7,9 y
    9,1 → 10,3).
    `thriller` y `love-me-do` siguen con 0 clics; `thriller` pierde
    impresiones y posición, `love-me-do` mantiene posición e impresiones sin
    clic. El total del lote son **4 clics**, muestra insuficiente para concluir.
  - **GA4 (apoyo descriptivo, ventana completa 2026-12-15 → 2026-12-28, solo
    `hostName = storiesbehindsongs.com`, sin `localhost`/`127.0.0.1` ni
    `/admin/*`):** las 4 URLs pasan de 16 sesiones / 3 con interacción (18,8 %)
    / 16 PV en el baseline de 28 días a 16 / 10 (62,5 %) / 16 PV en 14 días
    (0,57 → 1,14 sesiones/día; 0,11 → 0,71 con interacción/día). Por URL:
    `black-dog` 3→4 sesiones (1→3 con interacción), `territorial-pissings`
    2→5 (0→5), `thriller` 9→4 (1→2), `love-me-do` 2→3 (1→0). Volúmenes
    mínimos: no se usa como prueba causal.
  - **Decisión por URL (regla de `docs/estrategia/04-experimentos-contenido.md`):**
    - `black-dog`: **revisar sin revertir** (mantener). CTR 0 → 0,46 % con 1
      clic; posición empeora 1,2 puestos; impresiones/día +38 % vs baseline
      pero −46 % vs previo. Evidencia débil.
    - `territorial-pissings`: **revisar sin revertir** (mantener; señal
      positiva). CTR 0 → 0,53 % con 3 clics; posición empeora 1,8 puestos;
      impresiones/día +398 % vs baseline y +55 % vs previo (> 30 %: cambio de
      universo). No se le atribuye todavía el resultado.
    - `thriller`: **revisar sin revertir** (mantener; sin evidencia). 0 clics;
      posición empeora 1,5 puestos; impresiones/día −59 % vs previo. No hay
      caída de CTR desde baseline 0 %, así que no aplica revertir.
    - `love-me-do`: **revisar sin revertir** (mantener; sin evidencia). 0
      clics; posición estable (9,1 → 9,0); impresiones/día +4 % vs previo.
  - **Decisión de lote:** **no revertir** ninguna URL ni ampliar el lote con
    base en esta lectura. 2 de 4 URLs mejoran CTR (la mitad exacta, no se
    cumple «menos de la mitad»), pero 3 de 4 tienen cambio de impresiones
    > 30 % frente al baseline, el total de clics es 4 y el sitio está en caída
    de impresiones. Se mantienen las 4 fichas y se difiere cualquier ampliación
    o nuevo borrador hasta la lectura a 28 días.
  - **Limitación y siguiente lectura:** el corte es de 13/14 días porque GSC no
    había publicado el 2026-12-28 al consultar el 2026-12-29; si se publica el
    30 dic se confirma el día restante sin cambiar la decisión esperada. La
    lectura a 28 días (ventana 2026-12-15 → 2027-01-11) queda para el
    **2027-01-13** (con rezago de GSC), junto con las lecturas de SPEC 33 y
    SPEC 25.
- **Aprendizajes para futuros lotes (lectura 2026-12-29):**
  1. **No cerrar un lote con 4 clics.** A 14 días solo se lee el mecanismo; la
     decisión de mantener/ampliar/revertir se toma a 28 días completos.
  2. **Comparar contra una ventana previa de igual duración además del baseline
     congelado**, y usar impresiones/día cuando las ventanas tengan distinta
     longitud. El salto del 6 dic y la caída del sitio desde el 15 dic
     distorsionan las comparaciones crudas de 13–28 días.
  3. **Tratar como «revisar sin revertir» todo cambio de impresiones > 30 %**
     (aquí 3 de 4 URLs vs baseline) y no atribuir el CTR a los metadatos cuando
     el universo de consultas cambió (`territorial-pissings`).
  4. **Separar señal por URL:** 2 de 4 convierten clic (3 y 1), ambas pierden
     posición; las otras 2 siguen a 0. Registrar consulta del clic cuando GSC la
     expone y anotar cuando la anonimización la oculta.
  5. **Documentar el rezago de GSC:** un corte de 13/14 días se publica como
     parcial, sin imputar el día faltante. No ampliar el lote ni redactar una
     nueva ronda con muestra tan pequeña hasta la lectura a 28 días
     (~2027-01-13).

## Experimento SPEC 32 — TOP The Beatles Songs (2026-12-14)

- **Hipótesis:** la playlist vertical de The Beatles en una página propia, con
  enlaces a las fichas y anuncios manuales, aumenta reproducciones y visitas a
  `/read/the-beatles/*` desde `/bands/the-beatles/` sin empeorar CWV ni
  engagement.
- **Cambio:** sección compacta con 5 miniaturas en `/bands/the-beatles/` (encima
  de «Listen Full Album»), página `/top-the-beatles-songs/` con los 30 vídeos de
  la playlist `PLK3tj8T5ktko`, botón al artículo en las 9 canciones con ficha y
  3 bloques `AdSlot` en la página nueva.
- **Baseline (2026-11-16 → 2026-12-13):** GA4 `/bands/the-beatles/` 2 páginas
  vistas / 2 sesiones, 0 impresiones AdSense y MXN 0; GSC 17 impresiones, 0
  clics, CTR 0 %, posición 12,4; `/read/the-beatles/*` 16 páginas vistas (más 1
  legacy `/leer/...` y 1 `/bandas/...`). Página nueva: 0.
- **Medición:** 14 días para mecanismo y 28 días para decisión; `video_play` y
  `short_to_story` con `location=top_beatles_songs`; `ad_slot_view` /
  `ad_impression` de la página; guardarraíles CLS ≤ 0,05 y LCP ≤ 2,5 s.
- **Decisión:** mantener con ≥ 1 clic a artículo y guardarraíles verdes;
  expandir a otras bandas solo con ≥ 10 sesiones en la página y ≥ 3 clics a
  artículos. Con 0 sesiones, se mantiene como contenido y se registra la falta
  de distribución (enlace desde YouTube fuera de alcance).
- **Estado:** implementado en código (rama `spec-32-top-beatles-songs`);
  lectura pendiente. Detalle en `specs/32-top-the-beatles-songs.md`.

## Lote CTR SPEC 33 — preparado en rama (2026-12-16)

- **Objetivo:** subir el CTR de páginas no-home (línea base GSC 0,30 %,
  63/21.326; ventana 2026-11-17 → 2026-12-14) sin solaparse con la SPEC 30, el
  lote del 14 dic ni el lote 1 de la SPEC 18.
- **Lote de álbumes y bandas (21 páginas):** páginas accionables con ≥ 100
  impresiones, es decir las prioritarias por impresiones más
  `guns-n-roses/use-your-illusion-i` (145), `michael-jackson/off-the-wall`
  (119), `pearl-jam/vs` (115), `nirvana/bleach` (108) y `pearl-jam/ten` (103).
  Se aplican con `src/lib/seo-batch-overrides.ts`, módulo nuevo con `title` y
  `description?`; `band-seo.ts` y `album-seo.ts` lo consultan sin tocar
  `src/lib/seo-overrides.ts` ni su test. Títulos ≤ 60 y descripciones 120–160
  caracteres, cubiertos por `src/lib/seo-batch-overrides.test.ts`.
- **Fichas libres (4):** `michael-jackson/i-just-cant-stop-loving-you`,
  `led-zeppelin/stairway-to-heaven`, `the-beatles/here-comes-the-sun` y
  `the-rolling-stones/jumpin-jack-flash`. Archivos nuevos en
  `content/seo/meta/<banda>/<canción>.json`; `npm run meta:apply` (dry-run del
  2026-12-16) reporta 4 `update` y 0 `conflict`.
- **Grupo de control (sin tocar):** 14 páginas de álbum/banda con 20–99
  impresiones (`use-your-illusion-ii`, `let-it-be`, `the-game`,
  `a-day-at-the-races`, `incesticide`, `sheer-heart-attack`, `the-works`,
  `led-zeppelin-iv`, `led-zeppelin-ii`, `jazz`, `led-zeppelin-iii`,
  `mtv-unplugged-in-new-york`, `/bands/the-rolling-stones/`,
  `/bands/the-beatles/`; 629 impresiones y 1 clic). También quedan intactas las
  páginas de 7–15 impresiones (`news-of-the-world`, `a-night-at-the-opera`) y
  los paneles de control abiertos de fichas (SPEC 30, lote 14 dic y lote 1).
- **Estado:** aplicado en la base de producción el **2026-12-16 16:35 UTC**:
  `npm run meta:apply -- --apply` escribió 4 `update` (backup en
  `content/seo/meta/backup/2026-12-16T16-35-03-512Z/meta.json`, manifiesto
  actualizado) y una segunda pasada da 13 `noop`. Código desplegado con el
  merge a `main`; `npm test`, `lint`, `tsc` y `build` en verde. La verificación
  SERP de 10 consultas en EE. UU. no pudo ejecutarse (el usuario confirmó el
  2026-12-16 que no puede validarla y autorizó aplicar y desplegar documentando
  la limitación).
- **Registro completo (URLs, antes/después, baseline y pendientes):**
  `specs/33-crecimiento-organico-ctr-fill-medicion.md`, sección «Registro de
  implementación (2026-12-16)».

## Lotes pendientes

| Lote | Fichas | Álbumes | Estado |
| --- | ---: | ---: | --- |
| 2 | 6 | 7 | Preparado y verificado (2026-12-07); espera cierre del lote 1 |
| 3 | 6 | 7 | Preparado en `content/seo/drafts/lote-3/`; espera cierre del lote 2 |
| 4 | 5 | 6 | Preparado en `content/seo/drafts/lote-4/`; espera cierre del lote 3 |

Las 53 historias fuera de la SPEC 18 no se reescriben en estos lotes.

## Para continuar

1. **Baseline del lote 1:** hecho (tabla de arriba; exportación GSC del
   2026-11-01 → 2026-11-30 descargada el 2026-12-04).
2. No tocar el lote 2 antes del 2026-12-31.
3. **Lote 2 preparado y verificado (2026-12-07):** las 6 fichas ya tienen JSON;
   la sexta es `smooth-criminal`. Falta revisión editorial y exportar el
   baseline por URL (ventana 2026-12-04 → 2026-12-31) antes de aplicar.
4. **Lote 3 preparado en borradores:** no se mueve a `stories/` hasta cerrar la
   medición del lote 2.
5. **Lote 4 preparado en borradores:** no se mueve a `stories/` hasta cerrar la
   medición del lote 3.
6. Seguir el runbook
   [../operacion/04-contenido-editorial-lotes.md](../operacion/04-contenido-editorial-lotes.md).
7. **Mejorar las fuentes de álbumes (opcional)** desde `/admin/albums/` usando
   [../operacion/06-fuentes-albumes.md](../operacion/06-fuentes-albumes.md);
   Wikipedia ya cubre el mínimo, la primaria + secundaria es una mejora.
