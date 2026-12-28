# SPEC 25 — Adquisición: YouTube, búsqueda y medición

> **Estado:** Implementado revisado tras grilling y verificado con datos (2026-12-08).
> Sin cambios de código: la Fase 0 y la Fase 1 son operación y consola. La Fase 2
> es contenido editorial y **no** modifica plantilla.
> **Ejecución:** la Fase 0.3 y la 0.6 tienen artefactos de datos el 2026-12-08.
> **Piloto UTM de 5 vídeos etiquetado el 2026-12-28** (descripción + enlace
> clicable al final del vídeo + comentario fijado confirmado en ambos canales);
> lectura a 14 días el **2027-01-13**. Las tareas
> 0.1, 0.2, 0.5 y el resto de la Fase 1 siguen siendo manuales (GA4 y YouTube
> Studio).
> **Depende de:** SPEC 09 (medición), SPEC 17 (plataforma SEO), SPEC 18
> (contenido editorial), SPEC 22 (medición por proyecto), SPEC 23 (sitemaps)
> **Fecha:** 2026-12-08
> **Objetivo:** Convertir los dos canales de YouTube en un canal real de
> adquisición, subir el CTR de las fichas que ya tienen impresiones y dejar la
> medición en condiciones de decidir. **No se toca la plantilla, no se traduce
> el sitio y no se publican historias nuevas.**

## Por qué existe esta spec

El sitio recibe **una sesión orgánica al día** mientras sus canales de YouTube
suman **242.280 vistas por trimestre**. La distancia no se explica por falta de
contenido: las 75 fichas están en el sitemap, las muestras inspeccionadas están
indexadas y la sesión orgánica media dura 3–4 minutos. Se explica por tres
fugas:

1. Los enlaces de YouTube no llevan UTM (cero campañas en GA4 en 90 días), así
   que no se puede atribuir. Tres videos ni siquiera incluyen el dominio
   (heredado de la revisión manual del 2026-12-07).
2. Las fichas reciben impresiones pero no clics: en las últimas dos semanas,
   `patience` hizo 261 impresiones con 1 clic en posición 11,9, y
   `we-are-the-world` 200 impresiones con 0 clics en posición 13,2.
3. El 64 % de las sesiones de GA4 son bots que **aterrizan en fichas**, no en
   la home, y contaminan justo la métrica que se quiere leer.

La SPEC 23 dejó pendiente un paso manual que esta spec necesita: el sitemap
único. Aquí se **hereda y se verifica**; no se reimplementa.

## Evidencia que la justifica

| Dato | Valor | Fuente y ventana |
| --- | ---: | --- |
| Clics de búsqueda | 31 | GSC, 2026-11-10 → 12-07 |
| Impresiones de búsqueda | 2.034 | GSC, misma ventana |
| Clics e impresiones de la home | 24 / 305 | GSC, misma ventana |
| Clics e impresiones del resto | 7 / 1.729 (**0,40 %**) | GSC, misma ventana |
| `patience`, últimas 2 semanas | 261 imp. / 1 clic / pos. 11,9 | GSC, 2026-11-24 → 12-07 |
| `we-are-the-world`, últimas 2 semanas | 200 imp. / 0 clics / pos. 13,2 | GSC, misma ventana |
| Sesiones orgánicas | 108 en 90 días (83 en la home, **77 %**) | GA4, 2026-09-09 → 12-07 |
| Sesiones de Singapur | 707, con **3,25 % de interacción y 0,6 s** | GA4, misma ventana |
| Vistas de YouTube | 133.986 (EN) + 108.294 (ES) | YouTube Analytics, 2026-09-08 → 12-07 |
| Sesiones desde YouTube | 11 en 90 días (45 % de interacción) | GA4 (`youtube.com/referral`) |
| Cobertura de los 15 videos top por canal | **41 % de las vistas EN y 38 % de las ES** | YouTube Analytics, misma ventana |

Lectura: la conversión YouTube → sitio es del **0,01 %** sobre las vistas de
formato largo (unas 115.000 en 90 días). Y el problema de búsqueda ya no es de
posición —las dos fichas están en 12 y 13— sino de CTR: 0,4 % donde debería
haber 1–1,5 %.

El detalle y las fases completas están en
[`docs/estrategia/07-adquisicion-youtube-y-search.md`](../docs/estrategia/07-adquisicion-youtube-y-search.md).

## Observaciones confirmadas el 2026-12-08

Las cifras de GSC, GA4 y YouTube Analytics que sostienen el alcance se volvieron
a medir con los MCP del proyecto el 2026-12-08. Quedan como heredadas, y así se
marcan, dos cosas que no se pueden comprobar por API: el recuento de videos sin
dominio en la descripción y el reparto Shorts/formato largo, ambos de la
revisión manual del 2026-12-07 en `docs/medicion/03-youtube.md`.

El 2026-12-08 se auditó además la descripción de **los 30 seleccionados** con la
metadata pública de cada video: **28 de 30 no incluyen el dominio**, 1 lo tiene
como texto sin URL, 1 con URL sin UTM y **0 con UTM**. No contradice el «tres»
heredado: aquel recuento miró los 12 videos más vistos de la ventana, en su
mayoría Shorts. El recuento del canal completo sigue siendo manual.

| Observación | Dato confirmado | Cómo se comprobó |
| --- | --- | --- |
| El bot aterriza en fichas, no en la home | `billie-jean` 35 sesiones, `man-in-the-mirror` 34, `beat-it` 31, `hey-jude` 26, `dont-cry` 25; 3,25 % de interacción y 0,6 s | GA4, `country` = Singapore × `landingPage`, 90 días |
| El tráfico de desarrollo es identificable | `hostName`: `localhost` **27**, `www.storiesbehindsongs.com` 7, `127.0.0.1` **4** | GA4, dimensión `hostName`, 90 días |
| Cero campañas etiquetadas | `sessionCampaignName` solo devuelve `(direct)`, `(organic)`, `(referral)`, `(not set)` y dos `company_profile` | GA4, `sessionCampaignName` × `sessionMedium`, 90 días |
| YouTube ya cuenta como «Organic Video» | Las 11 sesiones desde `youtube.com / referral` caen en ese grupo de canal | GA4, grupo de canal por defecto, 90 días |
| Las URLs legacy `/bandas/` siguen vivas en el índice | `/bandas/michael-jackson/` responde **301** a `/bands/michael-jackson/`, pero Google la tiene como **canónica de sí misma**, último rastreo 2026-11-11; aporta 46 impresiones a posición 7,1 con 0 clics; las cuatro `/bandas/` suman 88 impresiones y 1 clic | `curl -I` + `inspect_url` + GSC por `page` |
| Los sitemaps legacy siguen asociados | `inspect_url` sobre `patience` lista `sitemapImg.xml`, `sitemapNews.xml`, `sitemapVideo.xml` y `sitemaps/stories.xml` | `inspect_url`, 2026-12-08 |
| La intención de `patience` está partida | 98 consultas, 408 impresiones; **44 consultas y 171 impresiones (42 %) son de «lyrics»** | GSC, `query` filtrado por página, 2026-11-10 → 12-07 |
| La cobertura de los 15 top es ~40 % | EN 55.394 de 133.986 (**41 %**); ES 41.537 de 108.294 (**38 %**) | YouTube Analytics, `video` ordenado por vistas, 90 días |
| Había dos metas de 90 días en conflicto | `00-objetivos-y-kpis.md` decía «+25 % clics» (31) y esta spec pedía 120 | Lectura cruzada; resuelto en la meta de 55 |

Dos consecuencias operativas que salen de esto:

- **El bot no se arregla excluyendo la home.** Cualquier lectura de fichas
  necesita la comparación «sin centro de datos»; «tráfico válido» solo quita el
  desarrollo.
- **`/bandas/` no es una oportunidad.** Son 88 impresiones y 1 clic que Google
  aún atribuye a URLs que ya redirigen. No se trabajan: desaparecen al rastrear.
  Si siguen apareciendo a los 60 días, se abren como incidencia de indexación.

## Lo que el grilling corrigió de la primera redacción

1. **«El 95 % de las sesiones orgánicas aterrizan en la home» era falso.** La
   suma de `landingPage` filtrada a `Organic Search` da 108 sesiones, con 83 en
   la home: **77 %**. El 87 era `google / organic`, no todo el orgánico.
2. **«CTR sin marca 0,40 %» estaba mal etiquetado.** No hay forma de separar
   marca de no marca en la API; lo medido es *páginas distintas de la home*. Se
   renombra y se declara como proxy.
3. **«Posición 15–18» estaba obsoleto.** La media de 28 días incluye octubre. En
   las últimas dos semanas son 11,9 y 13,2. La premisa correcta es **CTR**, no
   ranking, y eso cambia el trabajo de la Fase 2.
4. **«Los 15 videos top cubren ~85 % de las vistas» era invención.** Suman 41 %
   (EN) y 38 % (ES). El objetivo de sesiones se recalcula sobre la cobertura
   real, no sobre el total.
5. **El filtro de GA4 propuesto no es implementable.** Los filtros de datos solo
   admiten tráfico interno por IP (que no excluye `localhost`, porque Google ve
   la IP pública), desarrollador y parámetros de evento. No hay filtro por país.
   Se sustituye por **comparaciones guardadas** (`hostName` y país), que
   funcionan de forma retroactiva. Verificado: `hostName` devuelve `localhost`
   (27) y `127.0.0.1` (4).
6. **El objetivo de 120 clics/mes no salía de ningún cálculo.** Sobre 2.034
   impresiones exigía un 5,9 % de CTR, más propio de la posición 1 que de la 12.
   Se rebaja a 55 clics a 90 días y 100 a 180, con la cuenta escrita en la
   estrategia.
7. **La spec no era cerrable.** Incluía como criterio de aceptación una decisión
   de idioma que se toma el 2027-03-07 (día 90) y unas metas de 180 días. La
   Fase 3 sale de esta spec y queda como decisión programada.
8. **Se iba a editar la ficha de `patience` sin saber qué consultas puede
   ganar.** El 42 % de sus impresiones (171 de 408) son de «lyrics». Competir
   ahí es perder contra Genius y AZLyrics, y perseguirlo habría desviado el
   trabajo. La Fase 2 se limita a la intención de significado y autoría.

## Decisiones cerradas

1. **Primero medir.** La Fase 0 no mueve tráfico; sin ella las demás fases no
   se pueden evaluar.
2. **No se toca la plantilla.** La posición está subiendo y un cambio de
   plantilla reinicia la lectura. Las Fases 0–2 no modifican `src/`.
3. **Los reportes de decisión se leen con comparaciones, no con filtros.** Dos
   comparaciones guardadas: «tráfico válido» (excluye `hostName` = `localhost` y
   `127.0.0.1`) y «sin centro de datos» (excluye Singapur y China). Se anota
   cuál se usó en cada lectura.
4. **La métrica de búsqueda es por URL, no de propiedad.** La media de la
   propiedad la mueve la home y la marca; no sirve para decidir sobre fichas.
5. **Se prioriza el formato largo.** Los Shorts son el 53 % y 52 % de las vistas
   y no llevan enlace clicable; no fijan metas.
6. **Piloto de 5 videos antes de editar 25.** Si esos 5 no alcanzan un 0,1 % de
   sesiones por vista en 14 días, se revisa el enfoque antes de gastar el resto
   del trabajo manual.
7. **Un enlace por descripción y ninguno a la home.** Si el video no tiene
   artículo, se anota como candidato de contenido.
8. **`utm_source=youtube` ya cae en «Organic Video».** Verificado: las 11
   sesiones actuales se clasifican ahí aunque el referrer llegue sin UTM. Se
   compara por `sessionSource` y `sessionCampaignName`, no por grupo de canal.
9. **Los enlaces internos entrantes no se añaden a las 5 fichas del lote 1.**
   Editar su cuerpo durante la ventana de medición contamina el experimento
   editorial.
10. **El idioma no se decide aquí.** Sigue vigente
    [`docs/estrategia/03-idioma-espanol.md`](../docs/estrategia/03-idioma-espanol.md);
    la revisión es el 2027-03-07 y hoy las consultas en español son ~0,9 % de
    las impresiones frente a un umbral del 10 %.
11. **La Fase 3 no entra en esta spec.** Listas «TOP N», más shorts y decisión
    de idioma se abren en su propia spec.
12. **No se compite por consultas de «lyrics».** El 42 % de las impresiones de
    `patience` son de letra y ahí no se gana contra Genius o AZLyrics. La
    intención que se trabaja es significado, autoría e historia; la letra se
    conserva en la página por lectura, no por ranking.
13. **Las URLs legacy `/bandas/` no se trabajan.** Redirigen bien; sus 88
    impresiones son un artefacto de indexación en retirada. Se vuelven a mirar a
    los 60 días y solo entonces se tratan como incidencia.
14. **La meta de 90 días vive en un solo sitio.** `00-objetivos-y-kpis.md` y esta
    spec dicen lo mismo (55 clics/mes); si cambia, se cambia en los dos.

## Alcance

### Fase 0 — Instrumentación (días 0–7)

| # | Tarea | Tipo | Verificación |
| --- | --- | --- | --- |
| 0.1 | Crear y documentar las comparaciones «tráfico válido» y «sin centro de datos» en GA4 | Consola | Un reporte de 28 días sin `localhost` ni Singapur al aplicarlas |
| 0.2 | Cerrar el pendiente de la SPEC 23: `/sitemap.xml` y retirada de los 4 legacy | Consola | `inspect_url` sobre `patience` sin sitemaps legacy |
| 0.3 | Lista de 30 videos con su artículo equivalente, revisada con el lead | MCP + Studio | 30 filas con `video_id`, banda, canción y vistas |
| 0.4 | Etiquetar los 5 videos del piloto (3 EN, 2 ES) | Studio | 5/5 con UTM y comentario fijado |
| 0.5 | Corregir los videos sin dominio en la descripción | Studio | 0 pendientes en la lista |
| 0.6 | Congelar la línea base: sesiones desde YouTube de 28 días y cobertura de vistas etiquetadas | MCP | Tabla con fecha |

### Fase 1 — Funnel YouTube → sitio (días 8–60)

| # | Tarea | Verificación |
| --- | --- | --- |
| 1.1 | Lectura del piloto a 14 días | ≥0,1 % de sesiones por vista; si no, decisión escrita de ajuste |
| 1.2 | Plantilla de descripción de tres líneas en todo video nuevo | Checklist por publicación |
| 1.3 | UTM y comentario fijado en los 25 videos restantes | 30/30 |
| 1.4 | CTA hablado en el outro (al inicio en el canal EN, 37 s de media) | Revisión de 5 piezas |
| 1.5 | Pantalla final o tarjeta hacia el artículo cuando la pieza lo permita | Revisión de 5 piezas |
| 1.6 | Reporte semanal por `utm_campaign` y `utm_content`, con el recuento de impresiones de `/bandas/` | Serie de 6 semanas |

### Fase 2 — CTR de las fichas con demanda (días 30–90)

| # | Tarea | Tipo | Verificación |
| --- | --- | --- | --- |
| 2.1 | `patience`: reescribir `subtitle` y primer párrafo para responder «quién la escribió y por qué» en ≤150 caracteres visibles sobre el video | Contenido | `subtitle` antes/después y posición |
| 2.2 | `we-are-the-world`: mismo patrón para «quién la escribió, cuándo y por qué» | Contenido | Ídem |
| 2.3 | 3 enlaces internos entrantes por ficha, **desde historias fuera del lote 1** | Contenido | Enlaces en el HTML |
| 2.4 | 9 fichas con posición ≤15 y 0–1 clic: mismo patrón, por orden de impresiones | Contenido | Lista con posición antes/después |
| 2.5 | Lotes 2–4 de la SPEC 18 después del 2026-12-31 | Contenido | Manifiesto por lote |
| 2.6 | **No** se compite por consultas de «lyrics»: se documenta la intención ganable | Decisión | Nota en `07-adquisicion` |

El trabajo de 2.1 y 2.2 es `subtitle` + primer párrafo + metadatos, que ya
existen en la base. El bloque `YoutubeChannelPromo` entre el hero y el cuerpo
retrasa el primer párrafo: se acepta como limitación conocida y se revisa en una
spec de plantilla, no aquí.

## Plan de implementación

- [ ] **Fase 0.1** Comparaciones «tráfico válido» y «sin centro de datos».
      Documentadas y verificadas con consultas el 2026-12-08; la creación en la
      interfaz de GA4 sigue pendiente.
- [ ] **Fase 0.2** Sitemap único (hereda el pendiente de SPEC 23). `inspect_url`
      del 2026-12-08 sigue listando `sitemapVideo.xml`; retirada manual pendiente.
- [ ] **Fase 0.3** Lista de 30 videos con artículo, revisada con el lead.
      Borrador de 15 EN + 15 ES entregado; falta la revisión del lead.
- [ ] **Fase 0.4** Piloto: 5 videos etiquetados. **Parcial (2026-12-28):** 5/5
      con UTM en la descripción, enlace clicable en la sección final del vídeo y
      comentario fijado confirmado en los canales EN y ES (reportado por el
      usuario).
- [ ] **Fase 0.5** Descripciones sin dominio corregidas. Auditoría: 28/30 sin
      dominio, 1 con texto y 1 con URL; 0/30 con UTM. Piloto hecho (5/5);
      25 restantes pendientes.
- [x] **Fase 0.6** Línea base y cobertura anotadas.
- [ ] **Fase 1.1** Lectura del piloto a 14 días y decisión. **Lectura objetivo:
      2027-01-13** (ventana 2026-12-28 → 2027-01-10).
- [ ] **Fase 1.2–1.5** Plantilla, 25 videos restantes, outro y pantalla final.
      **Parcial:** enlace clicable al final aplicado en los 5 del piloto
      (2026-12-28); resto pendiente.
- [ ] **Fase 1.6** Seis reportes semanales.
- [ ] **Fase 2.1–2.4** Dos fichas prioritarias y 9 de cola larga.
- [ ] **Fase 2.5** Lotes 2–4 tras el 2026-12-31.
- [ ] **Fase 2.6** Nota de intención ganable.

## Ejecución 2026-12-08

Artefactos de datos de la Fase 0, sin cambios en `src/`:

- **[`docs/operacion/10-lista-30-videos.md`](../docs/operacion/10-lista-30-videos.md)**
  — 15 videos EN + 15 ES con `video_id`, banda, canción, artículo, vistas de 90
  días, duración, piloto, estado de la descripción y los 30 enlaces UTM listos
  para pegar. Los 26 artículos únicos responden 200.
- **[`docs/medicion/05-linea-base-adquisicion.md`](../docs/medicion/05-linea-base-adquisicion.md)**
  — línea base del 2026-12-08: 2 sesiones desde YouTube en 28 días, 0 con
  `utm_source=youtube`, 470 sesiones «tráfico válido» y 255 «sin centro de
  datos», 31 clics y 2.034 impresiones en GSC, 63.899 vistas de los 30
  seleccionados y cobertura del 26,4 %.
- La lista cubre **37,9 % del EN** y **12,1 % del ES**, no el ~40 % heredado.
  La cifra del 38 % del ES era del top 15 de todos los formatos; el canal ES
  concentra sus vistas en Shorts y «TOP N» sin artículo único. La lista propone
  al lead la excepción de los «TOP N» (≈16.400 vistas) y el cambio del puesto 15
  de EN por `patience`.
- La auditoría de descripciones corrige el alcance de 0.5: **28/30 sin dominio**,
  no tres. La tarea 0.5 y la 1.3 son la misma edición por video.
- `inspect_url` de `patience` sigue con `sitemapVideo.xml` asociado: la tarea
  0.2 no se puede cerrar desde el MCP.

Pendiente manual antes de la primera lectura del piloto: crear las dos
comparaciones en GA4, retirar los cuatro sitemaps legacy, aprobar la lista con el
lead y etiquetar los 5 videos del piloto (3 EN, 2 ES) con enlace y comentario
fijado. La fecha de inicio del piloto es la del etiquetado, no la de esta spec.

## Ejecución 2026-12-28 — Piloto UTM (Fases 0.4 y 1.5)

El usuario completó en YouTube Studio el etiquetado de los **5 videos del
piloto (3 EN, 2 ES)**:

- **Canal EN (`stories`):**
  - `8sZntxphT4A` — *Somebody to Love* → `/read/queen/somebody-to-love/`
  - `1B7NX634aO4` — *Don't Stop Me Now* → `/read/queen/dont-stop-me-now/`
  - `vF9LbtE8ASw` — *Bohemian Rhapsody* → `/read/queen/bohemian-rhapsody/`
- **Canal ES (`what-a-show`):**
  - `sFnLoRHMdYc` — *We Are The World* → `/read/michael-jackson/we-are-the-world/`
  - `9PC6ZohffeY` — *November Rain* → `/read/guns-n-roses/november-rain/`

En cada video se colocó el enlace UTM de su artículo en la **descripción** y,
además, el mismo enlace como **enlace clicable en la sección final del video**
(pantalla final/tarjeta de cierre), para que el espectador pase al sitio con un
clic sin copiar la URL. Se usa la convención de la spec: `utm_source=youtube`,
`utm_medium=video`, `utm_campaign=stories-en` o `what-a-show-es` y
`utm_content={video_id}`. No se añadió un segundo destino.

- **Fecha de inicio del piloto:** 2026-12-28.
- **Ventana de lectura de 14 días:** 2026-12-28 → 2027-01-10 (inclusive).
- **Lectura objetivo:** **2027-01-13** (YouTube Analytics publica con 2–3 días
  de rezago; se anotará la cobertura real).
- **Puerta:** ≥0,1 % de sesiones por vista en los 5 videos (~4 sesiones sobre
  las 7.531 vistas de los 28 días previos); si no se cumple, decisión escrita
  de ajuste antes de tocar los 25 restantes.
- **Comentario fijado:** confirmado por el usuario el **2026-12-28** en los
  canales EN y ES (Fase 0.4 cubierta en el piloto). CTA en el outro sigue
  pendiente.
- **Verificación:** el MCP de YouTube es de solo lectura y no expone
  descripción ni pantalla final; el estado se registra como reportado por el
  usuario. La verificación de efecto se hará en GA4 por `sessionSource=youtube`,
  `sessionCampaignName` (`stories-en`/`what-a-show-es`) y
  `sessionManualAdContent` (`video_id`), y su cadena a `ad_impression` /
  `totalAdRevenue`.
- **Alcance:** los **25 videos restantes** siguen pendientes (Fase 1.3) y no se
  tocan hasta leer el piloto. Sin cambios de código.

Los documentos de trabajo actualizados son
[`docs/operacion/10-lista-30-videos.md`](../docs/operacion/10-lista-30-videos.md),
[`docs/operacion/09-adquisicion-utm.md`](../docs/operacion/09-adquisicion-utm.md),
[`docs/medicion/03-youtube.md`](../docs/medicion/03-youtube.md),
[`docs/estrategia/07-adquisicion-youtube-y-search.md`](../docs/estrategia/07-adquisicion-youtube-y-search.md),
[`docs/estrategia/02-monetizacion-adsense.md`](../docs/estrategia/02-monetizacion-adsense.md)
y [`docs/medicion/04-adsense-ga4-y-trafico-interno.md`](../docs/medicion/04-adsense-ga4-y-trafico-interno.md).

## Criterios de aceptación

1. Los 30 videos tienen `utm_source=youtube`, `utm_medium=video`,
   `utm_campaign` correcto y `utm_content` igual a su `video_id`.
2. Ningún video de la lista enlaza a la home ni a un artículo inexistente.
3. Existen y están documentadas las dos comparaciones de GA4; toda lectura de
   decisión indica cuál se usó. Un reporte de 28 días con «tráfico válido» no
   muestra `localhost` ni `127.0.0.1`.
4. `/sitemap.xml` es el único sitemap asociado a `patience` en `inspect_url`.
5. El piloto de 5 videos alcanza ≥0,1 % de sesiones por vista en 14 días, o
   existe una decisión escrita de ajuste antes de continuar.
6. Al día 60, GA4 registra ≥50 sesiones/mes con `utm_source=youtube` y la
   cobertura de vistas etiquetadas está anotada (línea base en 0.6).
7. Al día 90, GSC reporta ≥55 clics/mes, CTR de páginas distintas de la home
   ≥1,5 % y posición ≤11 en `patience` y `we-are-the-world` por URL.
8. `patience` y `we-are-the-world` tienen `subtitle` y primer párrafo que
   responden a la consulta ganable, y 3 enlaces internos entrantes cada una,
   ninguno desde las 5 fichas del lote 1.
9. La ventana del lote 1 de la SPEC 18 no se reinicia ni se solapa.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El canal EN retiene 37 s: la audiencia puede no querer leer | Piloto de 5 videos antes de editar 25; se mide por `utm_content` |
| La cobertura de vistas etiquetadas es solo ~40 % | Se reporta cobertura junto a las sesiones; la meta es de sesiones, no de porcentaje |
| Editar 30 descripciones a mano se eterniza | Piloto de 5, luego lotes de 5 por sesión de trabajo |
| Un update de Google revierte la posición | No tocar plantilla; comparar la curva de 28 días |
| Las comparaciones se olvidan y se lee tráfico sucio | Criterio 3: toda lectura anota qué comparación usó |
| El tráfico de YouTube contamina la lectura editorial | La decisión del lote 1 se toma solo con CTR/posición por URL |
| El CTR de `patience` no se mueve con el `subtitle` | A los 28 días se decide entre snippet, enlazado o contenido; no se prueba todo a la vez |

## Lo que **no** entra en esta spec

- Traducción al español, `hreflang` y `/es/` indexable (decisión del 2027-03-07).
- Páginas de lista «TOP N» y su plantilla.
- Extensión de `/videoclip/` a más canciones.
- Cambios en componentes de ficha, home, sitemap o en el orden del bloque
  `YoutubeChannelPromo`.
- Compra de tráfico, campañas pagadas o Google Ads.
- Publicación de historias nuevas fuera del pipeline de la SPEC 18.
- Automatización de la edición de YouTube (el MCP es de solo lectura).

## Verificación

```text
# Adquisición por canal y campaña
tools["sbs-google-analytics"].run_report({
  property_id: "443516093",
  date_ranges: [{ start_date: "28daysAgo", end_date: "yesterday" }],
  dimensions: ["sessionSource", "sessionMedium", "sessionCampaignName"],
  metrics: ["sessions", "engagedSessions", "engagementRate"]
})

# Tráfico válido por host (base de la comparación 0.1)
tools["sbs-google-analytics"].run_report({
  property_id: "443516093",
  date_ranges: [{ start_date: "28daysAgo", end_date: "yesterday" }],
  dimensions: ["hostName"],
  metrics: ["sessions", "engagementRate"]
})

# Búsqueda por página
tools["sbs-search-console"].query_search_analytics({
  site_url: "https://storiesbehindsongs.com/",
  start_date: "...", end_date: "...", dimensions: ["page"]
})

# Estado de indexación y sitemaps
tools["sbs-search-console"].inspect_url({
  site_url: "https://storiesbehindsongs.com/",
  inspection_url: "https://storiesbehindsongs.com/read/guns-n-roses/patience/"
})

# Mapeo video → artículo
tools["sbs-youtube-analytics"].map_videos({ video_ids: [...] })
```

Alcance de los datos: GSC devuelve filas principales, no el universo de
consultas; YouTube Analytics no reporta clics salientes y el MCP no admite
`insightTrafficSourceType` con `views` (400). Las vistas de formato largo se leen
en YouTube Studio.

## Referencias

- [`docs/estrategia/07-adquisicion-youtube-y-search.md`](../docs/estrategia/07-adquisicion-youtube-y-search.md)
- [`docs/operacion/09-adquisicion-utm.md`](../docs/operacion/09-adquisicion-utm.md)
- [`docs/estrategia/00-objetivos-y-kpis.md`](../docs/estrategia/00-objetivos-y-kpis.md)
- [`docs/medicion/03-youtube.md`](../docs/medicion/03-youtube.md)
- [`docs/estrategia/01-seo.md`](../docs/estrategia/01-seo.md)
- [`docs/estrategia/03-idioma-espanol.md`](../docs/estrategia/03-idioma-espanol.md)
- [`specs/implementados/23-retiro-sitemaps-legacy.md`](implementados/23-retiro-sitemaps-legacy.md)
