# Adquisición: UTM, filtros y verificación

> **Estado:** Vigente
> **Última actualización:** 2026-12-08
> **Responsable:** analítica / contenido

Runbook de la Fase 0 y la Fase 1 de
[`estrategia/07-adquisicion-youtube-y-search.md`](../estrategia/07-adquisicion-youtube-y-search.md).
Todo lo de aquí es manual: el MCP de YouTube es de solo lectura y no puede
editar descripciones.

## 1. Convención de UTM

No se inventan parámetros nuevos. La convención vive en
[`medicion/03-youtube.md`](../medicion/03-youtube.md) y es esta:

```text
https://storiesbehindsongs.com/read/{banda}/{cancion}/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content={video_id}
https://storiesbehindsongs.com/read/{banda}/{cancion}/?utm_source=youtube&utm_medium=shorts&utm_campaign=what-a-show-es&utm_content={video_id}
```

| Parámetro | Valores | Regla |
| --- | --- | --- |
| `utm_source` | `youtube` | Siempre el mismo. |
| `utm_medium` | `video` \| `shorts` | `shorts` solo para verticales de menos de 60 s. |
| `utm_campaign` | `stories-en` \| `what-a-show-es` | Identifica el canal, no el idioma del artículo. |
| `utm_content` | ID de YouTube | Sin el ID no se puede saber qué pieza trajo la visita. |

En GA4 se leen `sessionSource`, `sessionMedium`, `sessionCampaignName` y
`sessionManualAdContent`.

## 2. Selección de los 30 videos

Regla de selección, por canal:

1. Ordenar por vistas en los últimos 90 días.
2. Excluir Shorts (verticales de menos de 60 s). No se esperan clics de ahí.
3. Tomar los 15 primeros que tengan artículo equivalente en el sitio.

Los artículos existen para las bandas actuales (Beatles, Queen, Nirvana,
Michael Jackson, Guns N' Roses, Pearl Jam, Led Zeppelin, The Rolling Stones), así
que la mayoría mapea directo. Si un video no tiene artículo, se anota como
candidato de contenido y **no** se le pone enlace genérico a la home: un enlace
a la home no atribuye y no convierte.

**La cobertura se anota y se reporta.** Los 15 videos más vistos de cada canal
suman el 41 % de las vistas del canal EN y el 38 % del ES (2026-09-08 →
12-07). Etiquetar 30 videos no cubre «todo YouTube»: las metas de sesiones se
calculan sobre las vistas de los videos etiquetados, no sobre el total del
canal.

**Orden de trabajo:** 5 videos piloto (3 EN, 2 ES) → lectura a 14 días → si
alcanzan 0,1 % de sesiones por vista, los 25 restantes en lotes de 5.

**Resultado (2026-12-08).** La lista está en
[`10-lista-30-videos.md`](10-lista-30-videos.md): 15 EN + 15 ES, con artículo,
vistas de 90 días, duración, enlaces UTM y estado de la descripción. Cubre
**26,4 %** de las vistas de los dos canales: **37,9 % del EN** y **12,1 % del
ES**. La asimetría es real: el canal ES concentra sus vistas en Shorts y en
«TOP N» sin artículo único. La lista es un borrador para la revisión del lead
(tarea 0.3), no se edita nada hasta que la apruebe.

Verificación del mapeo con el MCP (solo lectura):

```text
tools["sbs-youtube-analytics"].map_videos({ video_ids: [...] })
```

Devuelve título, canal y vistas totales, suficiente para confirmar banda y
canción antes de editar.

## 3. Plantilla de descripción

```text
{hook de una línea que promete la historia, no la canción}

Read the full story: https://storiesbehindsongs.com/read/{banda}/{cancion}/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content={video_id}

{una línea con la fuente o el dato más fuerte del video}
```

- El enlace va en la **segunda línea**: YouTube solo muestra las dos primeras
  antes del «…más».
- Se añade el mismo enlace como **comentario fijado**. En móvil es el sitio más
  visible y sobrevive a los cambios de descripción.
- No se pone más de un enlace al sitio por descripción: dos enlaces al mismo
  destino duplican el UTM y ensucian la atribución.

## 4. Comparaciones de tráfico en GA4

**No usar filtros de datos.** GA4 solo permite filtrar por tráfico interno (IP
del cliente tal como la ve Google), tráfico de desarrollador y parámetros de
evento. Un filtro por IP con `127.0.0.1` no excluye `localhost`, porque la
petición le llega desde la IP pública del equipo, y no existe filtro por país.

Se crean dos **comparaciones guardadas** en los reportes de GA4. Son
retroactivas, auditables y no dependen del etiquetado.

| Comparación | Condición | Para qué |
| --- | --- | --- |
| «Tráfico válido» | `hostName` **no coincide** con `localhost` ni `127.0.0.1` | Quitar las sesiones de desarrollo |
| «Sin centro de datos» | `country` **no es** Singapur ni China | Quitar el crawler |

Base verificada el 2026-12-08 (90 días): `hostName` devuelve `localhost` 27,
`127.0.0.1` 4 y `www.` 7; Singapur suma 707 sesiones con **3,25 % de interacción
y 0,6 s de duración media**, y China 82 con 26,8 %.

La misma lógica, medida en los 28 días de la línea base (2026-11-10 → 12-07):
crudo 503 sesiones y 23,7 % de interacción; **«tráfico válido» 470 y 22,1 %**;
**«sin centro de datos» 255 y 42,4 %**. Quitar los centros de datos casi duplica
la tasa de interacción; quitar el desarrollo no quita el bot. El detalle está en
[`../medicion/05-linea-base-adquisicion.md`](../medicion/05-linea-base-adquisicion.md).

La API de GA4 **no crea comparaciones guardadas**; se crean en la interfaz. Hasta
entonces, se replican con los filtros de las consultas de la línea base y se
anota el filtro usado.

Reglas de lectura:

- Toda lectura de decisión indica qué comparación usó y desde qué fecha.
- Se reporta con **sesiones con interacción** y `engagement_rate`, no con
  sesiones totales.
- Comparar con GSC antes de concluir una caída: GSC no cuenta los bots de la
  misma forma y es el árbitro de la adquisición.

Verificación: un reporte de 28 días con «tráfico válido» no muestra `localhost`
ni `127.0.0.1` en `hostName`; con «sin centro de datos», Singapur no aparece
entre los cinco primeros países.

## 5. Sitemap único

Pendiente manual de la SPEC 23. En Search Console:

1. Sitemaps → enviar `https://storiesbehindsongs.com/sitemap.xml`.
2. Eliminar `sitemaps/stories.xml`, `sitemaps/sitemapImg.xml`,
   `sitemaps/sitemapNews.xml` y `sitemaps/sitemapVideo.xml`.
3. Guardar captura y anotar la fecha en el TODO de `specs/`.

Verificación: `inspect_url` sobre `patience` deja de listar los legacy. Puede
tardar días porque es caché de GSC; no es un fallo del sitio.

**Estado 2026-12-08:** la inspección de `patience` sigue devolviendo
`referring_urls` con `sitemaps/sitemapVideo.xml` (y `feed/rss.xml`). El envío de
`/sitemap.xml` y la retirada de los cuatro legacy siguen pendientes en la
interfaz de Search Console. La verificación posterior es la misma inspección:
solo `/sitemap.xml` asociado.

## 6. Reporte semanal

Una consulta por bloque, sin más:

```text
# Sitio, por canal
tools["sbs-google-analytics"].run_report({
  property_id: "443516093",
  date_ranges: [{ start_date: "28daysAgo", end_date: "yesterday" }],
  dimensions: ["sessionSource", "sessionMedium", "sessionCampaignName"],
  metrics: ["sessions", "engagedSessions", "engagementRate"]
})

# Búsqueda, por página
tools["sbs-search-console"].query_search_analytics({
  site_url: "https://storiesbehindsongs.com/",
  start_date: "<28 días atrás>",
  end_date: "<ayer>",
  dimensions: ["page"]
})
```

Métrica puente: **sesiones desde YouTube / vistas largas × 1.000**. Se calcula a
mano porque YouTube Analytics no reporta clics salientes y el MCP no admite
`insightTrafficSourceType` junto con `views` (devuelve 400). Las vistas largas
se leen en YouTube Studio.

## 7. Qué es «hecho»

- [ ] Los 30 videos tienen UTM y comentario fijado.
- [ ] Ningún video de la lista apunta a la home ni a un artículo inexistente.
- [ ] Las comparaciones «tráfico válido» y «sin centro de datos» existen y están
      documentadas, con la fecha de la primera lectura válida.
- [x] La cobertura de vistas etiquetadas está anotada junto a las sesiones.
- [ ] El piloto de 5 videos se leyó a 14 días y hay decisión escrita.
- [ ] `/sitemap.xml` es el único sitemap en GSC.
- [x] La línea base de sesiones desde YouTube está anotada con fecha.

**Estado 2026-12-08.** La lista de 30 y la línea base están hechas; la cobertura
(26,4 %) y las sesiones desde YouTube (2 en 28 días) están anotadas con fecha.
Las comparaciones están documentadas y verificadas con consultas, pero **no
creadas** en la interfaz; el sitemap único y el etiquetado del piloto siguen
pendientes. La lista espera la revisión del lead antes de editar descripciones.
