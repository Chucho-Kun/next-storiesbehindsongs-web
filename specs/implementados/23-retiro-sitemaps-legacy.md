# SPEC 23 — Retiro de los sitemaps legacy y limpieza de la señal SEO

> **Estado:** Documentación y verificación ejecutadas (2026-12-07, rama
> `spec-23-retiro-sitemaps-legacy`). La retirada en Search Console queda como
> paso manual y la lectura a 28 días es el 2027-01-04.
> **Depende de:** SPEC 09 (medición), SPEC 17 (plataforma SEO), SPEC 22
> (orden de sitemaps)
> **Fecha:** 2026-12-07
> **Objetivo:** Retirar los cuatro sitemaps legacy de Search Console, reenviar
> `/sitemap.xml` como único sitemap y dejar una lectura a 28 días que diga si la
> exposición de Imágenes y Vídeos se mantiene. **No se construye un sitemap de
> imágenes ni de vídeos en esta spec.**

## Ejecución (2026-12-07)

- Rama: `spec-23-retiro-sitemaps-legacy`. Sin cambios de código:
  `src/app/sitemap.ts` no se toca.
- Producción verificada con `curl`: `/sitemap.xml` **200**;
  `/sitemaps/stories.xml` **301** → `/sitemap.xml`; `sitemapImg.xml`,
  `sitemapNews.xml` y `sitemapVideo.xml` **404**.
- Línea base releída por MCP (solo lectura), ventana 2026-11-09 → 2026-12-06:
  Imagen **84** impresiones / 0 clics / posición 48,8; Vídeo **7** / 0 / 57,
  solo desde la URL legacy. Noticias y Discover en 0. La spec había anotado 83
  de Imagen; GSC revisó el dato a 84 el mismo día. El umbral se mantiene en
  ≥ 83.
- Inspección de `/videos/michael-jackson/we-are-the-world/`: indexada con
  `Videos` en Rich Results, pero aún asocia `sitemapVideo.xml` (último rastreo
  2026-11-30); `patience` lo lista en `referring_urls`. Es caché de GSC.
- Documentación actualizada: `docs/operacion/05-indices-y-capa-ia.md`
  (procedimiento, estado HTTP, línea base y criterio a 28 días),
  `docs/estrategia/01-seo.md`, `docs/README.md` y `CLAUDE.md`.
- Pendiente manual: enviar `/sitemap.xml`, retirar los cuatro legacy y guardar
  la captura; reinspeccionar a los pocos días; leer GSC el 2027-01-04.

## Por qué existe esta spec

La SPEC 22 dejó pendiente retirar cuatro sitemaps legacy. Antes de hacerlo se
midió su estado real y la exposición que hoy sostienen. El resultado cambió el
alcance: los archivos ya están muertos y la exposición de medios es mínima.

### Estado de los archivos (2026-12-07)

| Sitemap | Respuesta | Lectura |
| --- | --- | --- |
| `/sitemaps/stories.xml` | **301** → `/sitemap.xml` | Duplicado: ya apunta al sitemap nuevo. |
| `/sitemapImg.xml` | **404** | Ya no existe. |
| `/sitemapNews.xml` | **404** | Ya no existe. |
| `/sitemapVideo.xml` | **404** | Ya no existe. |

`/sitemap.xml` responde 200 con **249 URLs**. No declara `<image:image>` ni
`<video:video>`, pero Google ya descubre las imágenes en el HTML y los videos
por el `VideoObject` de cada página.

### Exposición real (GSC, 2026-11-09 → 2026-12-06)

| Tipo de búsqueda | Impresiones | Clics | Detalle |
| --- | --- | --- | --- |
| Imagen | 83 | 0 | Casi todo desde `/`, `/en/` y `/es/` legacy; las fichas nuevas suman ~5. |
| Vídeo | 7 | 0 | Solo la URL legacy `/videoclip/michael-jackson/we-are-the-world/` (posición 57). |
| Noticias | 0 | — | El sitio no está en Publisher Center. |
| Discover | 0 | — | Sin datos. |

Las 75 páginas de `/videos/` están en el sitemap; la muestra inspeccionada
(`/videos/` y `/videos/michael-jackson/we-are-the-world/`) está **indexada** y
Google detecta `Videos` en Rich Results por su `VideoObject`. Aun así, las URLs
nuevas de video tienen 0 impresiones en web y 0 en vídeo. GSC todavía asocia
`/videos/` al `sitemaps/sitemapVideo.xml` legacy, que devuelve 404.

## Lo que el grilling corrigió de la primera redacción

- **No hay exposición que perder al retirarlos.** Tres de los cuatro sitemaps
  ya devuelven 404 y el cuarto redirige al nuevo. Retirarlos de GSC no
  desindexa URLs ni quita elegibilidad: el sitemap es una ayuda de
  descubrimiento, no un requisito de indexación.
- **El sitemap de medios no era la palanca.** Google ya detecta el video por
  `VideoObject` y las imágenes por el HTML. Con 7 impresiones de vídeo y 83 de
  imagen en 28 días, construir y mantener `<image:image>` y `<video:video>` no
  tiene retorno demostrado.
- **Noticias no aplica.** 0 impresiones y sin alta en Publisher Center. Un
  *news sitemap* solo sirve a publicadores aprobados y a artículos de las
  últimas 48 h; no se toca en esta spec.
- **El problema de vídeo es de contenido, no de sitemap.** Las páginas nuevas
  están indexadas y con `Videos` detectado, pero no reciben impresiones. Si a 28
  días siguen en 0, la siguiente palanca es contenido y enlazado interno de
  `/videos/`, no un archivo XML.
- **El estado de GSC puede quedar desactualizado.** La inspección de una URL
  puede seguir mostrando un sitemap legacy después de retirarlo; se corrige
  cuando Google vuelve a rastrear. No es un fallo del sitio.

## Decisiones cerradas en el grilling

1. **Alcance: solo higiene.** Retirar los cuatro sitemaps legacy y reenviar
   `/sitemap.xml`. No se implementa sitemap de imágenes ni de vídeos.
2. **El retiro es ahora, como limpieza.** No se espera a construir un sitemap
   de medios, porque los legacy ya no aportan y uno de ellos (vídeo) ni siquiera
   existe.
3. **Un solo sitemap enviado:** `https://storiesbehindsongs.com/sitemap.xml`.
4. **Criterio a 28 días:** mantener Imagen ≥ 83 impresiones y Vídeo ≥ 7, y ver
   al menos 1 impresión en una URL nueva de `/videos/`. Si no se mueve, no se
   sigue invirtiendo en sitemaps de medios.
5. **Si en el futuro se reabre un sitemap de vídeo**, las decisiones técnicas ya
   están tomadas: miniatura **`hqdefault.jpg` siempre** (evita 404 de
   `maxresdefault`) y **solo los cuatro campos obligatorios** (`thumbnail_loc`,
   `title`, `description`, `player_loc`). Sin `publication_date` inventada, sin
   `family_friendly` ni `live`.
6. **Si se reabre un sitemap de imágenes**, empezar por portadas de ficha y
   álbum, no por las 368 imágenes de cuerpo de 303 px. La decisión de incluirlas
   se toma con datos de Impresiones de Imagen, no por completitud.
7. **Noticias queda fuera.** Si se busca Google News, se abre otra spec con alta
   en Publisher Center, política editorial y sitemap de noticias.

## Alcance

**Dentro:**

- Retirar de Search Console los cuatro sitemaps legacy.
- Reenviar `https://storiesbehindsongs.com/sitemap.xml` y confirmar que es el
  único sitemap de la propiedad.
- Documentar la línea base y el criterio a 28 días con fuente y fecha.
- Actualizar `docs/operacion/05-indices-y-capa-ia.md`,
  `docs/estrategia/01-seo.md`, `docs/README.md` y `CLAUDE.md`.

**Fuera de alcance:**

- Añadir `<image:image>` o `<video:video>` a `/sitemap.xml`.
- Crear `sitemap-images.xml`, `sitemap-videos.xml` o `sitemapNews.xml`.
- Google News / Publisher Center.
- Cambiar URLs, canónicas, contenido de fichas o páginas de video.
- Reintroducir los archivos legacy como archivos físicos.
- Cualquier cambio de código, AdSense, CMP o GA4.

## Diseño (manual, en Search Console)

El MCP de Search Console es de **solo lectura**: no puede enviar ni retirar
sitemaps. El procedimiento es en la interfaz.

1. **Sitemaps → Añadir un sitemap nuevo:** enviar
   `https://storiesbehindsongs.com/sitemap.xml`.
2. En la lista, abrir el menú de cada sitemap legacy y **Retirar sitemap**:
   - `https://storiesbehindsongs.com/sitemaps/stories.xml`
   - `https://storiesbehindsongs.com/sitemapImg.xml`
   - `https://storiesbehindsongs.com/sitemapNews.xml`
   - `https://storiesbehindsongs.com/sitemapVideo.xml`
3. Confirmar que la lista queda solo con `/sitemap.xml` y que su estado es
   *Correcto*.
4. Guardar una captura del reporte en `docs/operacion/` y anotar la fecha.
5. Volver a inspeccionar `/videos/` y una ficha a los pocos días: el campo de
   sitemap debe apuntar a `/sitemap.xml` y no a `sitemapVideo.xml`. Si sigue el
   legacy, es caché de GSC; se revisa de nuevo a la semana.

No se edita `src/app/sitemap.ts`: el sitemap nuevo ya existe y responde 200.
Lo que cambia es qué archivo queda enviado en GSC.

## Plan de implementación

1. Enviar `/sitemap.xml` y retirar los cuatro legacy.
2. Verificar que la propiedad solo tiene `/sitemap.xml` y guardar evidencia.
3. Comprobar en la inspección de `/videos/` y de una ficha que el sitemap
   asociado ya es el nuevo (puede tardar).
4. Actualizar la documentación con la fecha, la captura y la línea base.
5. A 28 días, leer GSC por tipo de búsqueda (Web, Imagen, Vídeo) y comparar con
   la tabla de exposición real.
6. Si Vídeo sigue en 0 en las URLs nuevas, abrir una spec de contenido y
   enlazado de `/videos/`. No reabrir el sitemap como primera medida.

## Criterios de aceptación

- [ ] `/sitemap.xml` es el único sitemap enviado en la propiedad. *(pendiente
      manual)*
- [ ] Los cuatro sitemaps legacy ya no están enviados. *(pendiente manual)*
- [ ] El reporte de sitemaps no muestra errores de cobertura. *(pendiente
      manual; se comprueba tras el envío)*
- [ ] La inspección de una ficha y de `/videos/` deja de asociar
      `sitemapVideo.xml` (puede requerir días). *(pendiente; el 2026-12-07 aún
      lo asocia por caché)*
- [x] La línea base queda documentada con fuente (GSC), ventana
      (2026-11-09 → 2026-12-06) y fecha de lectura.
- [ ] A 28 días: Imagen ≥ 83 impresiones, Vídeo ≥ 7 y al menos 1 impresión en
      una URL nueva de `/videos/`; el resultado se anota aunque no se cumpla.
      *(lectura el 2027-01-04)*
- [x] No hay cambios de código, URLs ni canónicas.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Retirar un sitemap desindexa contenido | No: el sitemap no es un requisito de indexación. Las URLs siguen enlazadas, con canónica y en `/sitemap.xml`. |
| GSC tarda en olvidar `sitemapVideo.xml` | Es caché de inspección; se revisa a la semana y se documenta la fecha. |
| Las impresiones de Imagen/Vídeo bajan | Se compara con la línea base a 28 días. La causa no sería el retiro: los legacy ya daban 404/301. |
| Noticias no mejora | Fuera de alcance; requiere Publisher Center y otra spec. |
| Alguien reabre el sitemap de medios sin datos | La sección de reapertura exige un disparador medido y deja las decisiones técnicas ya tomadas. |
| Se confunde con la SPEC 22 | La SPEC 22 ya no incluye el retiro; esta spec es la dueña del paso manual. |

## Reapertura futura (solo si los datos lo justifican)

Disparadores:

- Las URLs nuevas de `/videos/` siguen con **0 impresiones de Vídeo** a 28 días
  después de mejorar contenido y enlazado interno.
- Las impresiones de Imagen crecen y las portadas no aparecen, pese a estar en
  páginas indexadas.

Si se reabre:

- **Vídeo:** un solo `/sitemap.xml` con `<video:video>` en
  `/videos/{banda}/{canción}/`; `thumbnail_loc` con `hqdefault.jpg`; solo
  `thumbnail_loc`, `title`, `description` y `player_loc`.
- **Imágenes:** empezar por portadas de ficha (`/covers/...`) y de álbum; no
  incluir las 368 imágenes de cuerpo sin evidencia de que aportan.
- **Medición:** misma línea base y comparación por tipo de búsqueda a 28 días.

## Verificación

```text
GSC (manual):
  Sitemaps → solo https://storiesbehindsongs.com/sitemap.xml

MCP (solo lectura), cuando GSC haya actualizado:
  sbs-search-console.inspect_url
    https://storiesbehindsongs.com/videos/
    → sitemap: https://storiesbehindsongs.com/sitemap.xml

  sbs-search-console.query_search_analytics
    search_type: image | video
    ventana: 28 días desde la ejecución
    → comparar con 83 y 7 impresiones de la línea base
```

## Referencias

- Sitemaps y Search Console:
  <https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview>
- Retirar un sitemap:
  <https://support.google.com/webmasters/answer/7451001>
- Imágenes (solo si se reabre):
  <https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps>
- Vídeos (solo si se reabre):
  <https://developers.google.com/search/docs/crawling-indexing/sitemaps/video-sitemaps>
- Noticias (fuera de alcance):
  <https://developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap>
