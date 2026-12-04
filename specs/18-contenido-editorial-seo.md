# SPEC 18 — Contenido editorial SEO por lotes

> **Estado:** En ejecución — lote 1 aplicado y en medición; lotes 2, 3 y 4 preparados, sin aplicar
> **Depende de:** SPEC 17 (Fase 0 + plataforma)
> **Fecha:** 2026-12-03
> **Objetivo:** Reescribir 22 fichas y completar 27 álbumes con hechos verificables y fuentes, en lotes medibles de dos semanas, para mejorar el CTR y la posición de las URLs con demanda sin publicar relleno ni romper la atribución.
>
> **Nota de implementación (2026-12-04):** el lote 1 (5 fichas: `patience`, `estranged`, `dont-cry`, `we-are-the-world`, `better-man`) está aplicado en producción con `seo_title`, `seo_description`, `fact_sheet`, Quick facts, `MusicRecording` y enlaces contextuales. Está en medición hasta el 2026-12-31, con baseline por URL de GSC (2026-11-01 → 2026-11-30) anotado en `docs/estrategia/04-experimentos-contenido.md`. El lote 2 (6 fichas: las 5 más cortas más `smooth-criminal`, elegida por 63 impresiones) tiene JSON, fuentes verificadas 200 y dry-run en verde, pero **no se ha aplicado**: espera el cierre de la ventana y la revisión del lead. El lote 3 (6 fichas: `i-just-cant-stop-loving-you`, `here-comes-the-sun`, `black-dog`, `jumpin-jack-flash`, `knockin-on-heavens-door`, `aneurysm`) y el lote 4 (5 fichas: `thriller`, `love-me-do`, `i-cant-get-no-satisfaction`, `territorial-pissings`, `black`) también están redactados y viven en `content/seo/drafts/lote-3/` y `drafts/lote-4/`; el pipeline no los lee, así que no pueden aplicarse junto al lote 2. Con esto las 22 fichas tienen contenido final. `apply-seo-content.ts` ya soporta `--restore <backup>` para revertir con el backup exportado. Los 32 álbumes siguen sin `sources` en la base, pero sus 64 entradas (2 por álbum, una primaria) están preparadas y verificadas 200 en `docs/operacion/06-fuentes-albumes.md`; *Bleach* y *Nevermind* no tienen contexto.

## Por qué existe esta spec

Con el dominio migrado por Hospedalia y la plataforma lista (SPEC 17), el contenido es el trabajo que queda. Los datos de noviembre de 2026 sostienen el diagnóstico:

| Métrica (GSC, 2026-11-01 → 2026-11-30, PT) | Valor |
| --- | --- |
| Clics | 22 |
| Impresiones | 1.708 |
| CTR | 1,29 % |
| Posición media | 20,2 |
| Clics del home | 16 de 22 (CTR 5,7 %, posición 7,3) |

Las fichas reciben impresiones y no las convierten. Además, el cuerpo medio de las 75 historias es de ~1.961 caracteres (~320 palabras) y 8 están por debajo de 1.200 caracteres. El título de `Patience` es `Patience by Guns N Roses | Stories Behind Songs` y su descripción tiene 50 caracteres sin intención de búsqueda.

Pero este trabajo **no se hace de golpe**. Se hace en lotes, con línea base, para poder revertir lo que no funcione.

## Selección de las 22 fichas

**Grupo A — 17 fichas observadas en la exportación de GSC del 2026-11-01 al 2026-11-30** (la API devuelve filas principales, no el universo completo; se documenta como foto, no como censo):

`michael-jackson/we-are-the-world`, `guns-n-roses/patience`, `guns-n-roses/estranged`, `guns-n-roses/dont-cry`, `pearl-jam/better-man`, `michael-jackson/smooth-criminal`, `michael-jackson/i-just-cant-stop-loving-you`, `the-beatles/here-comes-the-sun`, `led-zeppelin/black-dog`, `the-rolling-stones/jumpin-jack-flash`, `michael-jackson/thriller`, `guns-n-roses/knockin-on-heavens-door`, `nirvana/aneurysm`, `the-beatles/love-me-do`, `the-rolling-stones/i-cant-get-no-satisfaction`, `nirvana/territorial-pissings`, `pearl-jam/black`.

**Grupo B — 5 fichas con cuerpo más corto que no están en el grupo A:**

`the-rolling-stones/gimme-shelter` (897 caracteres), `the-beatles/let-it-be` (954), `pearl-jam/rearviewmirror` (1.081), `led-zeppelin/kashmir` (1.110), `the-beatles/i-want-to-hold-your-hand` (1.128).

Total: **22**. Las otras 53 no se reescriben en esta spec; conservan su contenido actual.

## Alcance

**Dentro:**

### 1. Estándar editorial por ficha

Cada una de las 22 fichas debe cumplir:

- **Cuerpo:** objetivo 600–1.200 palabras visibles. Si con hechos verificables no se llega a 600, **no se rellena**: se acepta desde 400 y se registra `wordCountException` con la razón. El relleno es peor que un texto corto y preciso.
- **Primer párrafo:** responde quién, cuándo y por qué en las dos primeras frases. Sin rodeos ni “descubre la historia de…”.
- **Título:** `seo_title` absoluto, sin «| Stories Behind Songs», con canción + banda + una intención (`Meaning`, `Story`, `Lyrics`). Objetivo ≤ 60 caracteres. Si la canción y la banda no caben, se permite hasta 70 y se registra `titleException` con la razón; nunca se mutila el nombre de la canción.
- **Descripción:** 120–155 caracteres, con la intención de búsqueda. Si no cabe, se permite 100–160 y se registra la excepción.
- **FAQ:** 4 preguntas alineadas con «People Also Ask»; respuestas de 40–60 palabras.
- **Enlaces internos:** 2–3 enlaces contextuales dentro del cuerpo a otras fichas de la misma banda o tag, con texto ancla descriptivo. El bloque automático **More stories from {band}** no cuenta como esos 2–3.
- **`fact_sheet`:** obligatorio, con `songwriters`, `releaseDate`, al menos una fuente primaria y una secundaria. Los campos que no se puedan verificar se omiten; no se adivinan.
- **Voz:** inglés, en tercera persona, sin promesas que el cuerpo no cumpla.

### 2. Calidad de fuentes

- **Primaria:** discográfica, artista, entrevista publicada, libro de referencia, archivo de listas oficiales.
- **Secundaria:** prensa musical reconocida (Billboard, Rolling Stone, NME, AllMusic, etc.).
- **No aceptadas:** wikis de fans, blogs sin autoría, agregadores sin edición, contenido generado por IA sin revisión, foros.
- Cada hecho del `fact_sheet` debe poder rastrearse a una de las fuentes listadas. Si una fuente no responde 200, no se publica el hecho.

### 3. Álbumes

- Completar los **27 contextos vacíos** y revisar los 5 de Guns N' Roses con el mismo estándar.
- Extensión: **150–400 palabras**, con al menos un hecho verificable y **dos fuentes** (una primaria).
- `albums.sources` se llena en el formulario; el bloque **Sources** lo renderiza la SPEC 17.
- Las **4 portadas faltantes** (*Dangerous*, *In Utero*, *Hot Space*, *Beggars Banquet*) se resuelven con una imagen oficial o autorizada. Si no hay derechos, se deja el placeholder y se registra la excepción; no se sube arte de terceros sin permiso.
  > **Excepción anotada (SPEC 19, 2026-12-03):** las 4 se completan con el arte oficial de Deezer bajo el mismo uso editorial que las 28 portadas ya publicadas, sin añadir álbumes nuevos. En la misma pasada se mejora la resolución de las 24 portadas que son miniaturas de YouTube (480×360 o 316×316) a 1000×1000. Procedimiento: `docs/operacion/03-portadas-album.md`.
- Los 2 álbumes sin historias (*The Spaghetti Incident*, *Off The Wall*) se completan igual; su página usará el fallback a la banda.

### 4. Lotes y cadencia

| Lote | Fichas | Álbumes | Duración | Medición |
| --- | ---: | ---: | --- | --- |
| 1 | 5–6 | 7 | 2 semanas | 28 días después de aplicar |
| 2 | 5–6 | 7 | 2 semanas | 28 días después de aplicar |
| 3 | 5–6 | 7 | 2 semanas | 28 días después de aplicar |
| 4 | 5–6 | 6 | 2 semanas | 28 días después de aplicar |

- Cada lote se aplica con `apply-seo-content.ts --export --apply` y se anota en `docs/estrategia/04-experimentos-contenido.md`.
- **No se solapan lotes:** el lote siguiente no se aplica hasta cerrar la medición del anterior. El calendario completo ronda las 16 semanas.
- **Roles:** el lead editorial (Jesus Peralta) aprueba hechos, fuentes y tono; el implementador ejecuta el pipeline, la auditoría y el despliegue. Si no hay segundo revisor, el lead revisa su propio lote contra la checklist.

### 5. Regla de éxito y reversión

Por cada URL reescrita, a los 28 días de aplicar el lote:

- **Se mantiene** si el CTR mejora respecto de la línea base, o si la posición mejora ≥ 2 puestos sin perder CTR.
- **Se revierte** si el CTR cae ≥ 20 % relativo y la posición no mejora. La reversión usa el backup exportado y el manifiesto.
- **Se revisa sin revertir** si las impresiones cambian > 30 %: puede ser estacionalidad o cambio de universo de consultas.
- **Criterio de lote:** si menos de la mitad de las URLs del lote mejoran, se pausa el lote siguiente y se revisa el estándar antes de continuar.

Ninguna decisión se toma con menos de 28 días completos ni con datos de un solo día.

### 6. Análisis de idioma

La Fase 0 de la SPEC 17 produce `docs/estrategia/03-idioma-espanol.md` antes de T0. Esta spec lo consume:

- Si la recomendación es mantener solo inglés, los 301 de `/es/` y `/bandas/` de la Fase 0 se quedan como están.
- Si la recomendación es relanzar `/es/`, se abre una spec aparte; **no se traduce en esta spec**.

**Fuera de alcance:**

- Código de plataforma, pipeline, schema o índices (SPEC 17).
- DNS o corte del dominio (lo ejecuta Hospedalia). Los 301 viven en la Fase 0 de la SPEC 17.
- Reescribir las 53 historias restantes.
- Traducir al español o crear `/es/`.
- Publicar historias nuevas.
- AdSense, CMP o bloques.
- Cambiar el diseño visual.

## Modelo de datos

No hay cambios de esquema en esta spec: usa `seo_title`, `seo_description`, `fact_sheet`, `content_updated_at` y `albums.sources` de la SPEC 17.

Cada ficha se edita en `content/seo/stories/{banda}/{cancion}.json`:

```json
{
  "band": "guns-n-roses",
  "song": "patience",
  "seoTitle": "Patience by Guns N' Roses: Meaning & Real Story",
  "seoDescription": "What Patience by Guns N' Roses is really about: who wrote it, when, and the story behind the lyrics.",
  "bodyHtml": "<p>…</p><p>…<a href=\"/read/guns-n-roses/dont-cry/\">Don't Cry</a>…</p>",
  "faqs": { "author": "…", "meaning": "…", "facts": "…", "lyrics": "…" },
  "factSheet": {
    "songwriters": ["Axl Rose", "Izzy Stradlin"],
    "producers": ["Mike Clink"],
    "releaseDate": "1989-04-01",
    "label": "Geffen Records",
    "chartPeak": "No. 4 (US Billboard Hot 100)",
    "recordedAt": "1988",
    "sources": [
      { "label": "Fuente primaria", "url": "https://…" },
      { "label": "Fuente secundaria", "url": "https://…" }
    ]
  },
  "titleException": false,
  "wordCountException": false
}
```

`bodyHtml` es el cuerpo completo, sin campo `intro`. El `factSheet` y las excepciones son opcionales en el tipo, pero obligatorios para las 22 fichas de esta spec.

## Plan de implementación

1. **Lote 1 — 5 fichas y 7 álbumes.** Elegir las 5 de mayor impresión (`patience`, `we-are-the-world`, `estranged`, `dont-cry`, `better-man`) y 7 álbumes pendientes (por ejemplo, los 5 de Michael Jackson y 2 de Queen). Exportar backup, aplicar, auditar y anotar en el registro de experimentos. Verificación: `audit-content.ts --strict` en verde para el lote y build sin errores.
2. **Medición del lote 1.** Esperar 28 días completos y comparar CTR, posición e impresiones por URL contra la línea base. Verificación: tabla de resultados y decisión mantener/revertir documentada.
3. **Lote 2 — 6 fichas y 7 álbumes.** Incluir las 5 más cortas y un álbum por banda pendiente. Verificación: mismo estándar y medición.
4. **Lote 3 — 6 fichas y 7 álbumes.** Verificación: mismo estándar y medición.
5. **Lote 4 — 5 fichas y 6 álbumes.** Verificación: mismo estándar y medición; cierre de los 32 álbumes.
6. **Cierre editorial.** Revisar que las 22 fichas tengan `fact_sheet` con fuentes, enlaces internos y excepciones registradas; que los 32 álbumes tengan ≥ 150 palabras y fuentes; actualizar `docs/estrategia/01-seo.md`, `docs/README.md` y `CLAUDE.md` con el resultado por lote.

## Criterios de aceptación

- [ ] Las 22 fichas del alcance tienen `seo_title` y `seo_description` en rango (o excepción registrada) y responden la intención en las dos primeras frases.
- [ ] Las 22 fichas tienen ≥ 400 palabras; las que no llegan a 600 tienen `wordCountException` con razón.
- [ ] Las 22 fichas tienen `fact_sheet` con `songwriters`, `releaseDate`, una fuente primaria, una secundaria y URLs `https` que responden 200.
- [ ] Las 22 fichas tienen 2–3 enlaces contextuales internos en el cuerpo, además del bloque **More stories from {band}**.
- [ ] Las 22 fichas pasan `audit-content.ts --strict`.
- [ ] Los 32 álbumes tienen ≥ 150 palabras de contexto y al menos dos fuentes (una primaria) en `albums.sources`.
- [ ] Las 4 portadas faltantes están resueltas con imagen autorizada o excepción documentada; no se subió arte de terceros sin permiso.
- [ ] Ningún lote se aplicó antes de cerrar los 28 días de medición del anterior.
- [ ] `docs/estrategia/04-experimentos-contenido.md` registra, por lote: fecha, URLs, baseline, resultado a 28 días y decisión mantener/revertir.
- [ ] Si un lote no alcanza la mitad de URLs con mejora, el siguiente se pausó y se dejó constancia de la revisión del estándar.
- [ ] Las reversiones usan el backup exportado y dejan la ficha en su estado anterior verificable.
- [ ] `docs/estrategia/03-idioma-espanol.md` se consumió: se mantiene el 301 al inglés o se abrió una spec aparte, sin traducir en esta spec.
- [ ] `npm run build`, `npx tsc --noEmit`, `npm run lint` y `npm test` terminan sin errores al cierre de cada lote.
- [ ] No se reescribieron las 53 historias fuera del alcance.

## Decisiones

- **Sí:** 22 fichas y no 75. La selección combina demanda observada en GSC con delgadez; reescribir las 75 retrasa la medición sin evidencia de demanda.
- **Sí:** por lotes de 5–6 fichas y 7 álbumes. Permite atribuir, revertir y corregir el estándar sin tirar meses de trabajo.
- **Sí:** 28 días por lote. Es la ventana que exige `docs/estrategia/00-objetivos-y-kpis.md`; menos es ruido.
- **Sí:** excepciones registradas para título y palabras. Los límites son objetivos editoriales, no dogmas; una canción con nombre largo o un hecho escaso no se resuelve mutilando el título ni rellenando.
- **Sí:** fuentes primaria y secundaria. Una sola fuente débil convierte la tabla de hechos en una afirmación sin respaldo.
- **Sí:** no subir portadas sin derechos. El arte de álbum es contenido de terceros; el placeholder es preferible a un reclamo.
- **Sí:** reversión con backup. Si el CTR cae, se vuelve al estado anterior sin depender de la memoria.
- **No:** publicar las 22 de golpe. Sin lotes no hay atribución y una caída obliga a revertir todo.
- **No:** rellenar hasta 600 palabras. El relleno diluye la respuesta y empeora la lectura.
- **No:** traducir al español en esta spec. La decisión vive en `03-idioma-espanol.md` y, si sale positiva, va en su propia spec.
- **No:** tocar el código de plataforma. Si falta una pieza, se corrige en la SPEC 17 antes de seguir.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El CTR baja tras cambiar los títulos y no se sabe si es el título o la estacionalidad | Lotes pequeños, 28 días, baseline por URL y registro de decisiones; reversión con backup. |
| El contenido se alarga con relleno para cumplir 600 palabras | Excepción de palabras con razón; la auditoría mide intención, no solo longitud. |
| Una fuente desaparece o cambia | Se verifica 200 antes de publicar y se guarda la URL; si cae, se retira el hecho o se sustituye la fuente. |
| Se suben portadas sin derechos y llega un reclamo | Solo imagen oficial/autorizada; placeholder y excepción si no hay derechos. |
| El lote se retrasa y la spec queda abierta | Cadencia de dos semanas y estado por lote; el cierre no depende de haber terminado los 4. |
| La línea base se contamina con cambios de plataforma | La SPEC 17 se cierra antes del lote 1; durante los lotes no se toca schema, índices ni plantillas. |
| El lead editorial no tiene tiempo para revisar 22 fichas | Lotes de 5–6 con dos semanas; si no hay revisión, el lote no se aplica. |
| Las 53 historias restantes siguen delgadas y afectan la calidad del sitio | Reciben autoría, migas y enlaces automáticos; su reescritura se decide con datos después de los 4 lotes. |
| El español aporta y se decide tarde | `03-idioma-espanol.md` se produce en la SPEC 17, antes de T0; el 301 es reversible. |

## Qué **no** entra en esta spec

- Código de plataforma, pipeline, schema, índices o medición (SPEC 17).
- DNS, 301 o infraestructura. El DNS lo ejecuta Hospedalia; los 301 viven en la Fase 0 de la SPEC 17.
- Las 53 historias restantes.
- Traducción al español o `/es/`.
- Historias nuevas.
- AdSense, CMP o bloques.
- Cambiar el diseño visual.
