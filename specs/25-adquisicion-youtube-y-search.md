# SPEC 25 — Adquisición: YouTube, búsqueda y medición

> **Estado:** Borrador revisado tras grilling (2026-12-08). Sin cambios de
> código: la Fase 0 y la Fase 1 son operación y consola. La Fase 2 es contenido
> editorial y **no** modifica plantilla.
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
   que no se puede atribuir. Tres videos ni siquiera incluyen el dominio.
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
| 1.6 | Reporte semanal por `utm_campaign` y `utm_content` | Serie de 6 semanas |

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
- [ ] **Fase 0.2** Sitemap único (hereda el pendiente de SPEC 23).
- [ ] **Fase 0.3** Lista de 30 videos con artículo, revisada con el lead.
- [ ] **Fase 0.4** Piloto: 5 videos etiquetados.
- [ ] **Fase 0.5** Descripciones sin dominio corregidas.
- [ ] **Fase 0.6** Línea base y cobertura anotadas.
- [ ] **Fase 1.1** Lectura del piloto a 14 días y decisión.
- [ ] **Fase 1.2–1.5** Plantilla, 25 videos restantes, outro y pantalla final.
- [ ] **Fase 1.6** Seis reportes semanales.
- [ ] **Fase 2.1–2.4** Dos fichas prioritarias y 9 de cola larga.
- [ ] **Fase 2.5** Lotes 2–4 tras el 2026-12-31.
- [ ] **Fase 2.6** Nota de intención ganable.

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
