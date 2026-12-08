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
- [ ] La cobertura de vistas etiquetadas está anotada junto a las sesiones.
- [ ] El piloto de 5 videos se leyó a 14 días y hay decisión escrita.
- [ ] `/sitemap.xml` es el único sitemap en GSC.
- [ ] La línea base de sesiones desde YouTube está anotada con fecha.
