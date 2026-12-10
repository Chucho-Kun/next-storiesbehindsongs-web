# SPEC 30 — CTR de búsqueda y piloto TOP 20 de Nirvana

> **Estado:** Grilling cerrado (2026-12-10). Aprobado para implementar; la comprobación exacta del SERP de EE. UU. queda documentada como pendiente.
> **Depende de:** SPEC 29 (ya publicada), SPEC 18 (contenido editorial), SPEC 27 (visibilidad en IA).
> **Fecha:** 2026-12-10
> **Objetivo:** Convertir el pico de impresiones de Search Console (3.776 en 7–9 dic) en clics y sesiones, y validar con **un solo** piloto si una página TOP 20 por banda aporta tráfico SEO. **No se amplían playlists de shorts en esta entrega.**

## Lo que muestran los datos (2026-12-10)

| Señal | 30 nov–6 dic | 7–9 dic | Cambio |
| --- | ---: | ---: | ---: |
| Impresiones GSC | 729 | 3.776 | 5,2× |
| Clics GSC | 12 | 15 | +25 % |
| CTR | 1,65 % | **0,40 %** | −76 % |
| Posición media | 14,3 | **8,6** | +5,7 |
| Sesiones orgánicas/día (GA4) | ~1 | 7–16 | ~10× |
| Impresiones AdSense | 19 | 22 | +16 % |
| Ingreso AdSense | MXN 0,384 | MXN 0,355 | −8 % |

Lectura:

- El crecimiento es de **visibilidad**, no de clics. La posición media mejoró casi 6 puestos, pero el CTR cayó porque las impresiones crecieron mucho más rápido que los clics.
- El ingreso de AdSense quedó plano: 22 impresiones y MXN 0,355 en 3 días. En 28 días son 45 impresiones y MXN 0,766.
- **La SPEC 29 ya está publicada.** Las 22 impresiones de 7–9 dic son la línea base **previa** a la nueva colocación; no se mezclan con las impresiones post-SPEC 29. La línea base de CTR de búsqueda (7–9 dic) sigue siendo válida porque depende del SERP, no de los anuncios.
- Una parte del pico podría ser **zero-click / AI Overviews**: hay consultas con posición 1–5 y 0 clics (“patience song meaning”, 9 impresiones, posición 4). Es una hipótesis a verificar, no un hecho.
- El embudo actual es: 1.000 impresiones GSC → ~4 clics → ~8 páginas vistas → ~2 impresiones AdSense → MXN 0,04. Por eso 3.776 impresiones no mueven la aguja.

Páginas con más impresiones y su CTR (GSC, 7–9 dic). La columna **Papel** distingue el sprint del grupo de control:

| Página | Impresiones | Clics | CTR | Posición | `seoTitle` | Papel |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| `/read/michael-jackson/smooth-criminal/` | 654 | 1 | 0,15 % | 9,3 | **null** | Sprint |
| `/read/queen/another-one-bites-the-dust/` | 332 | 0 | 0 % | 9,1 | **null** | Control |
| `/read/nirvana/polly/` | 305 | 3 | 0,98 % | 8,0 | **null** | Sprint |
| `/read/michael-jackson/we-are-the-world/` | 266 | 1 | 0,38 % | 8,9 | definido | Sprint |
| `/read/guns-n-roses/patience/` | 259 | 0 | 0 % | 5,9 | definido | Sprint |
| `/read/queen/killer-queen/` | 256 | 1 | 0,39 % | 7,9 | **null** | Sprint |
| `/read/pearl-jam/better-man/` | 231 | 0 | 0 % | 8,4 | definido | Control |
| `/read/nirvana/breed/` | 191 | 0 | 0 % | 8,2 | **null** | Control |
| `/read/queen/crazy-little-thing-called-love/` | 173 | 0 | 0 % | 7,3 | **null** | Control |
| `/bands/nirvana/` | 161 | 0 | 0 % | 10,3 | plantilla | Override |
| `/read/nirvana/drain-you/` | 154 | 0 | 0 % | 8,7 | **null** | Control |
| `/read/guns-n-roses/dont-cry/` | 132 | 0 | 0 % | 6,0 | definido | Control |
| `/albums/led-zeppelin/physical-graffiti/` | 89 | 0 | 0 % | 12,0 | plantilla | Override |
| `/read/queen/somebody-to-love/` | 76 | 0 | 0 % | 7,9 | **null** | Control |

Inventario para el TOP 20: 75 historias y 8 bandas. Solo Nirvana tiene 17 historias; ninguna banda llega a 20. MJ tiene 8, Queen 10, Beatles 9, GNR/LZ/Pearl Jam 8 y Stones 7. Por eso el piloto es **Nirvana** y no las 8 bandas.

## Lo que el grilling corrigió de la primera redacción

- **12 páginas → 5 con ángulo propio.** Las páginas con título ya definido y 0 clics no se reescriben a ciegas; pasan a control.
- **Metadatos solos → metadatos + Quick answer.** La comprobación del SERP mostró que Songfacts, American Songwriter y Wikipedia dominan; un título genérico “Meaning & Real Story” no basta.
- **Verificación SERP antes de escribir.** Si el pico es zero-click/AI Overviews, la fase 1 cambia a contenido citable y el TOP 20 pasa a ser el experimento principal.
- **Umbral del TOP 20: 100/300 → 25/100.** 100 clics/28 días era el doble de todos los clics que recibe hoy el sitio.
- **Plantillas globales → 2 overrides.** Solo `/bands/nirvana/` y `/albums/led-zeppelin/physical-graffiti/`; las otras 38 páginas quedan intactas.
- **Dos anuncios → uno.** Un display después de la 10.ª entrada; el multiplex se evalúa a 28 días.
- **Another One Bites the Dust fuera del sprint.** La consulta dominante es el modismo; pasa a control.
- **Grupo de control de 7 fichas.** Sin él, el ruido de la ventana se confundiría con el efecto del sprint.
- **Playlists fuera.** Las páginas `/videoclip/` no llevan anuncios y el piloto generó 4 páginas vistas en 28 días; no es una palanca de AdSense.

## Verificación previa obligatoria (grilling 2026-12-10)

El pico de impresiones puede ser **zero-click / AI Overviews**. Evidencia: consultas con posición 1–5 y 0 clics; el CTR cayó a 0,40 % justo cuando las impresiones se multiplicaron. Antes de escribir metadatos, la fase 0 incluye una comprobación manual de 10 consultas en un SERP de EE. UU. (30–60 min). Si el sitio no tiene un resultado orgánico clicable, la fase 1 cambia a respuestas directas y el TOP 20 pasa a ser el experimento principal.

Comprobación preliminar del 2026-12-10 (búsqueda web disponible, no SERP de Google EE. UU.):

- “patience song meaning”: Songfacts, Neon Music, American Songwriter, Wikipedia y Pick Up The Guitar dominan; el sitio no aparece en los primeros resultados.
- “annie are you ok smooth criminal meaning”: Songfacts, American Songwriter, Extra Chill, AllMusic y el blog de CPR; el sitio tampoco.
- “another one bites the dust meaning”: Wiktionary, Dictionary.com, Cambridge y Collins. La intención es el **modismo**, no la canción; esa consulta no se usa como objetivo del sprint.

No es una prueba concluyente, pero confirma que los títulos genéricos “Meaning & Real Story” no compiten contra Songfacts/Wikipedia y que algunas consultas tienen una intención que el sitio no puede ganar. La verificación de la fase 0 decide entre la variante A (metadatos + Quick answer) y la variante B (solo contenido citable + TOP 20).

### Resultado de la comprobación (2026-12-10)

La herramienta de búsqueda disponible dejó de responder después de las 3 primeras consultas; las 7 restantes se clasifican con GSC y competencia conocida, no con un SERP en vivo. No sustituye al SERP de Google EE. UU. de la fase 0, pero ya permite decidir el rumbo.

**Limitación documentada (2026-12-10):** no se dispone de un navegador con ubicación en EE. UU. para leer el SERP exacto de Google. La comprobación exacta de las 10 consultas queda pendiente y se repetirá cuando haya acceso a un SERP de EE. UU.; no bloquea la implementación, pero se anota en la lectura de 14 días.

| Consulta | GSC 7–9 dic | Fuentes principales | Intención | Decisión |
| --- | --- | --- | --- | --- |
| `patience song meaning` | 10 imp, 0 clics, pos 4,1 | Songfacts, Neon Music, American Songwriter, Wikipedia | Significado de la canción | Mantener; probar Quick answer, no solo título |
| `annie are you ok` | 181 imp, 0 clics, pos 11,2 | Songfacts, American Songwriter, Extra Chill, AllMusic | Frase + historia de la canción | Mantener Smooth Criminal con el ángulo Annie/CPR |
| `another one bites the dust meaning` | 151 imp, 0 clics, pos 9,6 | Wiktionary, Dictionary.com, Cambridge, Collins | **Modismo** | **Sale del sprint; pasa a control** |
| `polly nirvana meaning` | 33 imp, 2 clics, pos 8,4 | No verificado; Songfacts/Genius/Wikipedia esperados | Significado de la canción | Mantener; es la única con clics |
| `what is killer queen about` | 20 imp, 0 clics, pos 8,2 | No verificado; Songfacts/Wikipedia/American Songwriter | Significado de la canción | Mantener |
| `we are the world michael jackson` | 8 imp, 0 clics, pos 24 | No verificado; Wikipedia/Songfacts | Historia de la canción | Mantener la página por su volumen total, sin esperar clics de esta consulta |
| `nirvana genre` | 15 imp, 0 clics, pos 10,1 | No verificado; Wikipedia/Britannica/AllMusic | Género | Override; observación |
| `physical graffiti` | 75 imp, 0 clics, pos 12,5 | No verificado; Wikipedia/AllMusic/Discogs | Álbum | Override; observación |
| `breed nirvana meaning` | 23 imp, 0 clics, pos 8,0 | No verificado; Songfacts/Genius | Significado de la canción | Control; candidato a fase 1b |
| `somebody to love queen meaning` | 9 imp, 0 clics, pos 8,7 | No verificado; Songfacts/Wikipedia | Significado de la canción | Control; poco volumen |

Conclusión:

- **9 de 10** consultas tienen 0 clics; solo `polly nirvana meaning` genera 2.
- **7 de esas 9** están en posiciones 7–12; `patience song meaning` está en 4,1 con 0 clics y `we are the world michael jackson` en 24. Las primeras posiciones están ocupadas por Songfacts, Wikipedia, American Songwriter y AllMusic.
- **1 consulta es de modismo** (`another one bites the dust meaning`) y **1 está en posición 24** (`we are the world michael jackson`); ninguna justifica un cambio de metadatos.
- No hay evidencia para la **variante A sola** (metadatos). Se mantiene la variante A **híbrida** (5 páginas + Quick answer) y el **TOP 20 pasa a ser el experimento principal**.
- La comprobación confirma que `another one bites the dust` debe salir del sprint y quedar como control.

## Decisiones cerradas (2026-12-10)

1. **Prioridad: CTR verificable, no más páginas.** La fase 0 comprueba que el clic sea posible; si es zero-click, la prioridad pasa a respuestas directas y al TOP 20.
2. **5 páginas en el sprint, no 12.** Smooth Criminal, Polly, We Are the World, Patience y Killer Queen. `another-one-bites-the-dust` queda en control porque la consulta es de modismo, no de canción.
3. **Un solo TOP 20: Nirvana.** No se crean 8 páginas. La expansión se decide a 28 días.
4. **Sin playlists de shorts.** No se curan nuevas playlists ni se amplían páginas `/videoclip/`. Si YouTube es objetivo, se abre un proyecto aparte y se mide en YouTube.
5. **Sin eventos nuevos.** Se mide con `page_view`, `scroll`, `ad_impression` y `view_more`, que ya existen.
6. **Sin Auto Ads, anclas ni sticky.** Se mantiene la política de la SPEC 29.
7. **Ventanas:** 14 días para mecanismo (CTR y CLS); 28 días para clics, cobertura y decisión de expansión.
8. **El TOP 20 admite canciones sin historia.** Son 20 entradas: 17 con enlace a su ficha y 3 con una nota editorial y enlace al álbum (o sin enlace). No se inventan fichas nuevas.
9. **Un solo bloque en el TOP 20.** Un display después de la 10.ª entrada; el multiplex se evalúa a 28 días y no se monta ahora. Nunca antes de la primera entrada.
10. **Fase 1: metadatos + Quick answer.** No se reescribe `bodyHtml`; se añade un bloque `Quick answer` con datos existentes (`subtitle` + `faqs.meaning`) en las 5 páginas. Si a 14 días el CTR sigue por debajo de 0,8 %, se amplía a las páginas de control.
11. **Solo 2 overrides de banda/álbum.** `/bands/nirvana/` y `/albums/led-zeppelin/physical-graffiti/`; las plantillas globales y las otras 38 páginas no se tocan.

## Alcance

**Dentro:**

- `content/seo/meta/` con 5 archivos `{ band, song, seoTitle, seoDescription }` y `scripts/apply-story-meta.ts` (dry-run por defecto, `--apply`, backup y manifiesto). No toca `bodyHtml`, `faqs`, `factSheet` ni `short_*`.
- Actualización de los 5 `seo_title` / `seo_description` del sprint, incluidos los 3 que hoy son `null`.
- `src/shared/sections/StoryQuickAnswer.tsx`: bloque de respuesta directa con `subtitle` + primeras frases de `faqs.meaning`, solo para los slugs del sprint. Sin migración ni campos nuevos.
- `src/lib/seo-overrides.ts`: solo dos overrides, uno para `/bands/nirvana/` y otro para `/albums/led-zeppelin/physical-graffiti/`. Las plantillas globales de banda y álbum **no se tocan**.
- `content/top-songs/nirvana.json` + `src/lib/top-songs.ts` (tipos y validación pura) + `src/lib/top-songs.test.ts`.
- `src/app/bands/[band]/top-20/page.tsx` (solo bandas con lista; el resto, 404) y `src/shared/sections/TopSongsList.tsx`.
- `ItemList` + `BreadcrumbList` en JSON-LD, canonical, Open Graph y entrada en `src/app/sitemap.ts`.
- Enlace visible desde `/bands/nirvana/` a `/bands/nirvana/top-20/` y enlace de vuelta desde el TOP 20 a la banda y a cada ficha.
- Un bloque `AdSlot` en el TOP 20: `SLOT_HOME` tras la 10.ª entrada (`minHeight="250px"`). El multiplex queda fuera de esta entrega.
- Las 7 fichas de control no se tocan: sirven para separar el efecto del sprint del ruido de la ventana.
- `docs/estrategia/01-seo.md`, `docs/estrategia/02-monetizacion-adsense.md`, `docs/README.md`, `CLAUDE.md` y `specs/TODO.md` al cerrar.

**Fuera:**

- Playlists de shorts, `/videoclip/`, canal de YouTube y cualquier curación de vídeo nueva.
- Más de un TOP 20 por banda.
- Reescribir el cuerpo de las historias, crear fichas nuevas o traducir.
- Auto Ads, anclas, sticky móvil o colapso de huecos.
- Eventos nuevos (`story_read_75`, `ad_slot_view`).
- Cambios en `AdSenseScript`, `NonPersonalizedAdSense`, `ads.txt` o la CMP.

## Diseño técnico

### 1. Metadatos y Quick answer de las 5 fichas

Formato de archivo (`content/seo/meta/<band>/<song>.json`):

```ts
export type StoryMeta = {
  band: string;
  song: string;
  seoTitle: string; // 30–60 caracteres recomendado
  seoDescription: string; // 120–160 caracteres recomendado
};
```

El script:

- Valida slugs, longitudes y que la pareja `band/song` exista en la base.
- Dry-run por defecto; `--apply` escribe `stories.seo_title`, `stories.seo_description` y `stories.content_updated_at = now()`.
- Backup previo en `content/seo/meta/backup/<timestamp>/meta.json` y manifiesto en `content/seo/meta/manifest.json`.
- Nunca toca `body_html`, `faqs`, `fact_sheet`, `short_*` ni `views`.
- Idempotente: una segunda ejecución sin cambios reporta `noop`.
- Reutiliza `truncate` y las validaciones de longitud del proyecto; no duplica la lógica de `content-sync`.

Títulos y descripciones propuestos (se validan a 60 y 160 caracteres):

| Página | Título propuesto | Descripción propuesta | Ángulo |
| --- | --- | --- | --- |
| `smooth-criminal` | Who Is Annie in Smooth Criminal? The Real Story | The “Annie, are you OK?” line comes from a CPR mannequin. The real story behind Michael Jackson's Smooth Criminal. | Maniquí de RCP |
| `polly` | Polly by Nirvana: The Newspaper Story Behind the Song | Kurt Cobain wrote Polly after reading a newspaper report. The real story, the lyrics and what the song means. | Recorte de periódico |
| `we-are-the-world` | We Are the World: One Night, 45 Stars, One Song | How Michael Jackson and Lionel Richie wrote We Are the World in one night and recorded it with 45 stars for famine relief. | Una noche, 45 estrellas |
| `patience` | Patience: The Izzy Stradlin Story Behind Guns N' Roses | Izzy Stradlin wrote the acoustic ballad in a hotel where an assassination had happened. The real story behind Patience. | Izzy y el hotel |
| `killer-queen` | Killer Queen: The Real Woman Behind the Song | Freddie Mercury's portrait of a high-class call girl: the story, the lyrics and what Killer Queen really means. | Freddie y la mujer de clase alta |

`another-one-bites-the-dust` **no entra**: la consulta dominante es el modismo, no la canción. Queda en control y no se toca en esta entrega.

Las páginas `we-are-the-world` y `patience` ya tienen `seoTitle`; se cambian porque el título actual es genérico y el ángulo propio es más específico. `another-one-bites-the-dust`, `better-man`, `dont-cry`, `breed`, `crazy-little-thing-called-love`, `drain-you` y `somebody-to-love` quedan como control: no se tocan en esta entrega.

El bloque **Quick answer**:

- `src/shared/sections/StoryQuickAnswer.tsx` (servidor) se renderiza entre `StoryHero` y `YoutubeChannelPromo`, antes del primer párrafo y sin anuncio.
- Usa `story.subtitle` y las primeras 2–3 frases de `story.faqs.meaning`; si no hay `faqs`, usa solo el subtítulo. No inventa datos ni reescribe `bodyHtml`.
- Solo se muestra para los slugs del sprint (`QUICK_ANSWER_SLUGS`); el resto de fichas queda igual y sirve de control.
- Estilo: tarjeta blanca, `h2` “Quick answer”, texto de 2–3 frases, `mb-4`; sin `content-visibility` ni alturas reservadas.
- Si el bloque funciona (CTR ≥ 1,2 % a 14 días), se generaliza a las páginas de control en la fase 1b.

### 2. Overrides de banda y álbum (2 páginas)

No se cambian las plantillas globales `buildBandMetadata` ni `buildAlbumMetadata`. Se añade un mapa de overrides que solo afecta a dos URLs:

```ts
export const BAND_SEO_OVERRIDES: Record<string, { title: string; descriptionPrefix?: string }> = {
  nirvana: {
    title: "Nirvana Songs, Stories & Genre",
    descriptionPrefix: "Grunge.",
  },
};

export const ALBUM_SEO_OVERRIDES: Record<string, { title: string }> = {
  "led-zeppelin/physical-graffiti": {
    title: "Physical Graffiti (1975): Songs, Story & Full Album",
  },
};
```

- `buildBandMetadata` y `buildAlbumMetadata` consultan el override antes de su título actual; si no hay clave, no cambia nada.
- Solo se tocan `/bands/nirvana/` y `/albums/led-zeppelin/physical-graffiti/`. Las otras 38 páginas de banda/álbum conservan su metadata actual y sirven de referencia.
- Los overrides quedan documentados y se retiran o generalizan a 28 días, según el CTR de esas dos páginas.
- Validación en `seo-overrides.test.ts`: claves existentes, títulos ≤60 y sin duplicados.

### 3. TOP 20 de Nirvana

Ruta: `/bands/nirvana/top-20/`. `generateStaticParams()` devuelve solo las bandas con archivo en `content/top-songs/`; una banda sin lista responde 404.

Datos:

```ts
export type TopSong = {
  rank: number; // 1..20, único
  song: string;
  album: string;
  year: number;
  story?: string; // slug de /read/nirvana/<story>/
  note: string; // 1–2 frases, contenido original
};

export type TopSongs = {
  version: 1;
  band: string;
  title: string;
  intro: string;
  updatedAt: string; // ISO date, para el sitemap
  songs: TopSong[]; // exactamente 20
};
```

Reglas:

- Exactamente 20 entradas y 20 rangos únicos.
- 17 entradas apuntan a fichas existentes de Nirvana; las 3 restantes son *All Apologies*, *Pennyroyal Tea* y *You Know You're Right*, con nota editorial y enlace al álbum si existe (o sin enlace).
- Sin canciones duplicadas ni enlaces a slugs inexistentes.
- El orden es editorial; las vistas internas se usan solo como desempate.
- El agente redacta un borrador de las 20 notas a partir de las fichas y fuentes existentes; el lead aprueba el orden y el texto antes de publicar. Ninguna nota se publica sin revisión.

Render:

- Intro de 2–3 frases que explique el criterio (“las 20 canciones que mejor representan…”), no una lista seca.
- Cada entrada: rango, canción, álbum/año, nota y enlace **Read the story** cuando exista.
- `AdSlot` con `SLOT_HOME` después de la 10.ª entrada (`minHeight="250px"`). Ningún bloque antes de la 1.ª entrada y ningún multiplex en esta entrega.
- JSON-LD `ItemList` con 20 `ListItem` (posición, nombre, URL si hay ficha) y `BreadcrumbList` Home › Bands › Nirvana › Top 20.
- Metadatos: título `The 20 Best Nirvana Songs, Ranked` (36), descripción con “stories behind” y canonical `/bands/nirvana/top-20/`.
- Enlaces internos: desde `/bands/nirvana/` cerca de `BandInfo`; desde el TOP 20 a cada ficha y a la banda; desde las fichas de Nirvana al TOP 20 mediante `StoryContextLinks` (solo si el archivo existe).
- Sitemap: `/bands/nirvana/top-20/`, prioridad 0.7, `lastModified` de `updatedAt`.

### 4. Medición

Línea base congelada: GSC 7–9 dic y 28 días (12 nov–9 dic); GA4 7–9 dic; AdSense 2–8 dic.

| KPI | Línea base | Objetivo 14 días | Objetivo 28 días |
| --- | ---: | ---: | ---: |
| CTR de las 5 páginas del sprint | 0,40 % | ≥ 1,2 % | ≥ 1,5 % |
| Clics GSC / 3 días en las 5 páginas | 6 | ≥ 20 | ≥ 30 |
| CTR del grupo de control (7 fichas) | 0,40 % | sin cambio | sin cambio |
| CTR de los 2 overrides (Nirvana, Physical Graffiti) | 0,40 % | observación | observación |
| Clics del TOP 20 / 28 días | 0 | — | ≥ 25 (continuar) / ≥ 100 (expandir) |
| Páginas/sesión | ~1,6 | — | ≥ 1,8 |
| `ad_impression` ÷ `scroll` en `/read/` | 0,77 (pre-SPEC 29) | — | ≥ 1,1, con línea base re-congelada a 7 días de la publicación |
| CLS / LCP en la ficha | — | ≤ 0,05 / ≤ 2,5 s | ≤ 0,05 / ≤ 2,5 s |

Reglas de lectura:

- A 14 días se lee **mecanismo** (CTR y CLS), no ingreso.
- El grupo de control sirve para separar el efecto del sprint del ruido: si su CTR sube igual que el del sprint, el cambio no fue el causante y se vuelve al diagnóstico.
- A 28 días se decide: si el TOP 20 no llega a 25 clics, no se expande; si llega a 100, se replica en Queen, MJ y GNR con Top 10/15.
- Si el CTR de las 5 páginas no sube de 0,8 % a 14 días, se activa la fase 1b (respuestas directas y FAQ), no se añaden más páginas.
- El ingreso se reporta como observación; con < 1.000 impresiones/mes no es umbral estable.
- Antes de leer, filtro de tráfico interno de GA4 y exclusión de Singapur/China en sesiones.

## Criterios de aceptación

1. `scripts/apply-story-meta.ts --dry-run` reporta 5 `update` y 0 `conflict`; `--apply` escribe solo `seo_title`, `seo_description` y `content_updated_at`, con backup y manifiesto.
2. Una segunda ejecución reporta 5 `noop` y no cambia la base.
3. `npm test` cubre el parser de metadatos, la validación del TOP 20 (20 entradas, rangos únicos, slugs existentes) y sigue en verde.
4. Las 5 páginas del sprint renderizan su nuevo título en `<title>` y su nueva descripción en `<meta name="description">`; las 3 que tenían `seoTitle` nulo dejan de usar el fallback `{Song} by {Band}`.
5. Las 5 páginas muestran el bloque **Quick answer** antes del primer párrafo; las 7 fichas de control no lo muestran.
6. `/bands/nirvana/` responde 200 con el título `Nirvana Songs, Stories & Genre`; `/albums/led-zeppelin/physical-graffiti/` con `Physical Graffiti (1975): Songs, Story & Full Album`; las otras 38 páginas de banda/álbum conservan su título actual.
7. `/bands/nirvana/top-20/` responde 200, muestra 20 entradas, 17 enlaces a `/read/nirvana/*` y 1 `<ins>` después de la 10.ª entrada, sin ningún bloque antes de la primera.
8. Una banda sin archivo (`/bands/queen/top-20/`) responde 404.
9. El TOP 20 emite `ItemList` + `BreadcrumbList` válidos, canonical propio y aparece en `/sitemap.xml`.
10. `/bands/nirvana/` enlaza al TOP 20 y el TOP 20 enlaza a la banda y a las 17 fichas.
11. No hay `data-ad-slot` duplicado en la misma página y `/about/` sigue con 0 bloques.
12. `npm run lint`, `npx tsc --noEmit`, `npm test` y `npm run build` en verde.
13. `docs/estrategia/01-seo.md`, `docs/estrategia/02-monetizacion-adsense.md` y `CLAUDE.md` registran la línea base, el piloto y la decisión de no ampliar playlists.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El pico de impresiones es zero-click/AI Overviews y el CTR no sube | Verificar 10 consultas en un SERP de EE. UU.; si se confirma, pasar a la variante B (contenido citable + TOP 20) y no crear más páginas. |
| La SPEC 29 acaba de publicarse y la ventana de transición puede distorsionar el fill/CLS | No se usa para decidir; se esperan 7 días y se re-congela la línea base de `ad_impression`. |
| Los metadatos tardan semanas en reflejarse | Medir a 28 días, no a 3; no cambiar títulos dos veces en la misma ventana. |
| La muestra de 5 páginas es pequeña y el resultado puede ser ruido | Grupo de control de 7 fichas y lectura de CTR relativo, no de clics absolutos. |
| El TOP 20 canibaliza `/bands/nirvana/` | Intención distinta (“best songs” vs “band/stories”), enlace bidireccional y canonical propio; no duplicar el listado de “Most Popular Songs”. |
| Solo hay 17 historias de Nirvana | 3 entradas sin ficha, con nota original y enlace al álbum; si no hay álbum, sin enlace. |
| Página fina o opinión sin respaldo | Cada nota cita un hecho verificable del catálogo; revisión editorial antes de publicar. |
| Un solo bloque puede no monetizar la página | Se mide a 28 días; si hay tráfico y fill, se añade el multiplex como experimento separado. |
| Dos overrides hardcodeados en código | Se documentan y se revisan a 28 días; si el CTR no mejora, se retiran; si mejora, se generalizan a la plantilla. |
| El override de 2 páginas no generaliza al resto | Se compara su CTR con las 7 fichas de control; solo se generaliza si la mejora es clara. |

## Plan de implementación

1. **Fase 0 — línea base, SERP y verificación de la SPEC 29 (0,5 día + 7 días de transición).** Congelar las tablas de esta spec; comprobar 10 consultas en un SERP de EE. UU. (la aproximación del 2026-12-10 queda documentada; la verificación exacta se repite cuando haya navegador de EE. UU.); verificar que la SPEC 29 está en producción y dejar 7 días de transición para re-congelar `ad_impression` y CLS. La línea base de CTR de búsqueda sigue siendo 7–9 dic. Si el sitio no tiene resultado orgánico clicable, se activa la variante B (contenido citable + TOP 20) y no se escriben metadatos.
2. **Fase 1 — metadatos y Quick answer (1–2 días).** Crear `content/seo/meta/`, el script y los tests; dry-run/apply de las 5 fichas; crear `StoryQuickAnswer` y montarlo en las mismas fichas; crear `seo-overrides.ts` solo para Nirvana y Physical Graffiti; verificar 3 páginas y que las 7 fichas de control siguen intactas.
3. **Fase 2 — TOP 20 (1–2 días).** Crear el JSON, el validador, la ruta, el componente, el JSON-LD, el sitemap y los enlaces internos; montar el bloque único después de la 10.ª entrada.
4. **Fase 3 — lectura (14 y 28 días).** CTR, clics, CLS, páginas/sesión y `ad_impression`; decidir fase 1b o expansión.
5. **Fase 4 — cierre.** Actualizar docs, `CLAUDE.md` y `specs/TODO.md`; archivar la spec en `specs/implementados/` si se cierra; registrar la decisión sobre playlists.

## Cierre del grilling (2026-12-10)

- **Decisiones cerradas:** 5 páginas + Quick answer; 7 fichas de control; TOP 20 solo de Nirvana; un solo bloque de anuncio; 2 overrides de banda/álbum; umbral 25/100; playlists fuera.
- **Comprobación SERP:** 3 consultas con búsqueda en vivo y 7 con GSC; el sitio no aparece en los primeros resultados de las 3 comprobadas y 9 de 10 consultas tienen 0 clics. La comprobación exacta de EE. UU. queda pendiente por falta de navegador y se documenta en esta spec.
- **Consecuencia:** no se implementa la variante A sola; se mantiene la variante A híbrida (metadatos + Quick answer) y el TOP 20 como experimento principal.
- **Pendiente antes de la lectura de 14 días:** repetir el SERP exacto de EE. UU.; verificar SPEC 29/CMP; re-congelar `ad_impression` a 7 días.

## Lo que **no** entra en esta spec

- Playlists de shorts, curación de vídeo nuevo o cambios en `/videoclip/`.
- Más de un TOP 20 o una página por cada banda.
- Reescribir historias, crear fichas para las 3 canciones sin historia o traducir.
- Auto Ads, anclas, sticky móvil o colapso de huecos.
- Eventos nuevos o cambios en la CMP.
- Campañas de YouTube, redes sociales o afiliados.
