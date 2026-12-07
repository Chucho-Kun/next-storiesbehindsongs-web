# SPEC 23 — Sitemap con imágenes y vídeos, y retiro seguro de los legacy

> **Estado:** Propuesta (para trabajar después de la SPEC 22)
> **Depende de:** SPEC 09 (medición), SPEC 17 (plataforma SEO), SPEC 22
> (rendimiento y orden de sitemaps)
> **Fecha:** 2026-12-07
> **Objetivo:** Mantener la señal de descubrimiento de Imágenes y Vídeos al
> retirar los sitemaps legacy. Un solo `/sitemap.xml` declara las imágenes que
> aparecen en cada página y los 75 videos con los campos que Google exige; los
> cuatro archivos antiguos se retiran de Search Console solo después de
> verificar ese reemplazo.

## Por qué existe esta spec

La SPEC 22 dejó pendiente retirar cuatro sitemaps legacy de Search Console.
Antes de hacerlo se verificó su estado real el 2026-12-07:

| Sitemap | Respuesta actual | Lectura |
| --- | --- | --- |
| `/sitemaps/stories.xml` | **301** → `/sitemap.xml` | Duplicado: ya apunta al sitemap nuevo. |
| `/sitemapImg.xml` | **404** | Ya no existe; no aporta imágenes hoy. |
| `/sitemapNews.xml` | **404** | Ya no existe; además News exige Publisher Center. |
| `/sitemapVideo.xml` | **404** | Ya no existe; no aporta videos hoy. |

El `/sitemap.xml` nuevo responde 200 y tiene **249 URLs**, pero **no incluye**
`<image:image>`, `<video:video>` ni `<news:news>`: es un sitemap de páginas, no
de medios. Con los legacy ya muertos o redirigidos, retirarlos de GSC no quita
indexación por sí mismo, pero deja al sitio sin ninguna declaración explícita de
imágenes y videos en sitemap. Esta spec repone esa señal antes de retirarlos.

La exposición que hoy existe en Imágenes y Vídeos viene del HTML y del JSON-LD
de cada página, no de los archivos legacy. El sitemap es una ayuda de
descubrimiento; no controla ranking ni elegibilidad.

### Lo que se conserva y lo que no

- **Se conserva:** URLs indexadas, canónicas, `BlogPosting`, `VideoObject`,
  `BreadcrumbList` y la estructura actual del sitio. No se crean ni se mueven
  páginas.
- **Se añade:** extensiones de imagen y video al sitemap existente.
- **No se promete:** aparecer en Google News. Un *news sitemap* solo aplica a
  publicadores aprobados en Publisher Center y a artículos de las últimas 48 h;
  no es parte de esta spec.

## Decisiones

1. **Un solo sitemap.** Las imágenes y los videos se declaran como extensiones
   dentro de `/sitemap.xml`, no en archivos separados. Menos URLs que enviar y
   un único lugar que verificar.
2. **Imágenes por página, no un catálogo global.** Cada `<image:image>` se
   asocia a la URL donde la imagen aparece:
   - ficha `/read/{banda}/{canción}/`: portada + imágenes del cuerpo;
   - álbum `/albums/{banda}/{álbum}/`: portada;
   - banda `/bands/{banda}/`: logo.
3. **Videos solo en la página canónica del video.** Los 75 videos se declaran
   en `/videos/{banda}/{canción}/`, que es la URL dedicada y ya lleva
   `VideoObject`. La ficha puede mostrar la fachada, pero no duplica la entrada
   de video.
4. **URLs de medios sin el optimizador.** Las `<image:loc>` usan la ruta real
   (`/covers/...`, `/stories/...`, `/media/albums/{id}/cover/`), nunca
   `/_next/image?...`. Para las portadas de álbum se conserva el `?v=` de la
   ruta de Postgres porque es la URL pública que responde 200.
5. **Orden obligatorio:** desplegar y verificar el sitemap con medios primero;
   después retirar los cuatro legacy en Search Console. Nunca al revés.
6. **Noticias fuera de alcance.** Si en el futuro se busca Google News, se abre
   otra spec con alta en Publisher Center, política editorial y sitemap de
   noticias con ventana de 48 h.

## Alcance

**Dentro:**

- Extender `getAllStoriesForSitemap` con los datos que necesitan las entradas:
  título, subtítulo, portada, `youtubeId`, `contentUpdatedAt` y cuerpo (para
  extraer las imágenes del cuerpo).
- Extraer las imágenes del cuerpo desde `body_html` y convertirlas a URL
  absoluta, filtrando solo rutas locales del sitio y deduplicando.
- Añadir `images` a las entradas de ficha, álbum y banda en
  `src/app/sitemap.ts`.
- Añadir `videos` a las entradas de `/videos/{banda}/{canción}/` con
  `thumbnail_loc`, `title`, `description`, `player_loc` y
  `publication_date`.
- Helpers puros y pruebas en `src/lib/sitemap-media.ts` /
  `src/lib/sitemap-media.test.ts`, añadidos a `npm test`.
- Verificar el XML desplegado y retirar los cuatro sitemaps legacy de Search
  Console (paso manual).
- Actualizar `docs/estrategia/01-seo.md`,
  `docs/operacion/05-indices-y-capa-ia.md`, `docs/README.md` y `CLAUDE.md`.

**Fuera de alcance:**

- Crear páginas, mover URLs o cambiar canónicas.
- Google News / Publisher Center / `sitemapNews.xml`.
- Reescribir títulos, descripciones, cuerpos o metadatos de las fichas.
- Cambiar `next/image`, el CMP, AdSense o GA4.
- Generar sitemaps separados (`sitemap-images.xml`, `sitemap-videos.xml`).
- Incluir imágenes de terceros que no se sirvan desde el dominio.
- Reintroducir los archivos legacy como archivos físicos.

## Diseño

### 1. Datos

`getAllStoriesForSitemap` pasa de:

```ts
{ band: string; song: string; publishedAt: Date }[]
```

a incluir:

```ts
{
  band: string;
  song: string;
  title: string;
  subtitle: string | null;
  coverPath: string;
  youtubeId: string;
  publishedAt: Date;
  contentUpdatedAt: Date | null;
  bodyHtml: string;
}
```

El `bodyHtml` de 75 filas es aceptable para un sitemap que se regenera cada
60 s; si el coste crece, se separa en `getStoryImagesForSitemap` con solo
`bodyHtml` y `band`/`song`.

Para álbumes, `getAllAlbumsForSitemap` añade `coverUrl` (la ruta pública
`/media/albums/{id}/cover/?v=...`). Para bandas, `getAllBandSlugs` se sustituye
por una consulta que devuelve también `logoPath`.

### 2. Helpers puros

`src/lib/sitemap-media.ts`:

- `absoluteUrl(base, path)`: normaliza la base y resuelve rutas relativas.
- `extractBodyImages(bodyHtml)`: devuelve los `src` de `<img>`, sin duplicados.
- `isSitemapImagePath(src)`: acepta solo rutas locales bajo `/stories/`,
  `/covers/` y `/media/albums/`; descarta `data:`, `http(s)` externos y rutas
  del optimizador.
- `storyImages({ coverPath, bodyHtml }, base)`: portada primero, luego cuerpo,
  deduplicado y absoluto.
- `videoSitemapEntry({ youtubeId, title, description, pageUrl, publishedAt })`:
  devuelve el objeto `Videos` de Next con los campos de la tabla siguiente.

### 3. Campos del video

| Campo del sitemap | Valor |
| --- | --- |
| `title` | `{title} by {banda}` (máx. 100 caracteres, se trunca si hace falta). |
| `thumbnail_loc` | `https://i.ytimg.com/vi/{youtubeId}/maxresdefault.jpg`. |
| `description` | `subtitle` o `The story behind {title} by {banda}.`, truncada a 2.048 caracteres. |
| `player_loc` | `https://www.youtube-nocookie.com/embed/{youtubeId}`. |
| `publication_date` | `publishedAt` en ISO 8601. |
| `family_friendly` | `yes`. |
| `live` | `no`. |

`player_loc` es obligatorio junto con `thumbnail_loc`, `title` y
`description`; sin esos cuatro campos Google rechaza la entrada.

### 4. Estructura del sitemap

- Las páginas de ficha llevan `images: [portada, ...imágenes del cuerpo]`.
- Las páginas de álbum llevan `images: [portada]`.
- Las páginas de banda llevan `images: [logo]`.
- Las páginas de video llevan `videos: [entrada]`.
- El resto de URLs no cambia.
- Next genera los namespaces `image` y `video` automáticamente cuando hay
  entradas; no se edita el XML a mano.

### 5. Límites y validación

- 249 URLs, ~75 videos y ~450 imágenes: muy por debajo de los límites de
  Google (50.000 URLs / 50.000 videos por sitemap, 50 MB sin comprimir).
- El sitemap sigue con `revalidate = 60`; no se vuelve dinámico por request.
- Se valida el XML con `xmllint --noout` (o equivalente) y se comprueba que no
  haya `<video:video>` sin los cuatro campos obligatorios.

## Plan de implementación

1. Extender las consultas de `src/db/queries.ts` con los campos de la sección 1.
2. Crear `src/lib/sitemap-media.ts` y sus pruebas; añadir el archivo a
   `npm test` (rojo antes de implementar).
3. Actualizar `src/app/sitemap.ts` para añadir `images` y `videos`.
4. Verificar en local: 200, XML válido, conteos de `<image:image>` y
   `<video:video>`, y que cada video tenga sus cuatro campos.
5. `npm test` y `npm run build`.
6. Desplegar.
7. En producción, comprobar el XML y los conteos; guardar evidencia.
8. En Search Console: reenviar `/sitemap.xml` y esperar a que Google lo lea sin
   errores.
9. Retirar los cuatro legacy: `/sitemaps/stories.xml`, `/sitemapImg.xml`,
   `/sitemapNews.xml` y `/sitemapVideo.xml`.
10. Documentar con captura en `docs/operacion/05-indices-y-capa-ia.md` y
    actualizar `docs/estrategia/01-seo.md`, `docs/README.md` y `CLAUDE.md`.
11. A 28 días, revisar en GSC el rendimiento por tipo de búsqueda (Web, Imagen
    y Video) y anotar si las impresiones de Imagen/Video se mantienen o suben.

## Criterios de aceptación

- [ ] `/sitemap.xml` responde 200 y es XML válido.
- [ ] Contiene `<image:image>` para cada ficha con portada y para las imágenes
      de cuerpo locales; ninguna `<image:loc>` apunta a `/_next/image` ni a un
      dominio externo.
- [ ] Contiene `<video:video>` para los 75 videos, cada uno con
      `thumbnail_loc`, `title`, `description` y `player_loc`.
- [ ] No hay videos duplicados entre `/read/` y `/videos/`.
- [ ] El número de URLs de página no baja de 249 ni se rompen las canónicas.
- [ ] `npm test` y `npm run build` pasan sin errores.
- [ ] En producción, los conteos del XML coinciden con la base y el sitemap no
      reporta errores en Search Console.
- [ ] Los cuatro sitemaps legacy ya no están enviados en Search Console.
- [ ] La documentación indica que el retiro se hizo **después** de verificar el
      sitemap con medios.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Google rechaza una entrada de video por falta de un campo | Helper obligatorio y prueba que exige los cuatro campos; validación del XML antes de desplegar. |
| Se incluyen imágenes que no están en la página o de terceros | `isSitemapImagePath` filtra solo rutas locales usadas en la página; pruebas con rutas externas y `data:`. |
| El `?v=` de la portada de álbum confunde al crawler | Es la URL pública que responde 200 y ya se usa en la página; se documenta como intencional. |
| El sitemap crece demasiado o tarda | 249 URLs y ~450 imágenes; si crece, se separa la extracción de imágenes en una consulta propia. |
| Se retiran los legacy antes de que el nuevo esté validado | El orden del plan lo impide: el retiro es el paso 9, después de verificar el XML en producción. |
| Baja la exposición en Imágenes/Vídeos | Se compara GSC por tipo de búsqueda a 28 días y se conserva el JSON-LD/HTML; el sitemap solo añade una señal. |
| Noticias no mejora | Fuera de alcance: requiere Publisher Center; se abre otra spec si se decide. |

## Verificación rápida

```bash
# XML válido y conteos
curl -s https://storiesbehindsongs.com/sitemap.xml -o /tmp/sitemap.xml
xmllint --noout /tmp/sitemap.xml
echo "urls:   $(grep -c '<url>' /tmp/sitemap.xml)"
echo "images: $(grep -c '<image:image>' /tmp/sitemap.xml)"
echo "videos: $(grep -c '<video:video>' /tmp/sitemap.xml)"

# ningún video sin los cuatro campos obligatorios
python3 - <<'PY'
import re
xml = open('/tmp/sitemap.xml').read()
videos = re.findall(r'<video:video>.*?</video:video>', xml, re.S)
required = ['<video:thumbnail_loc>', '<video:title>', '<video:description>', '<video:player_loc>']
missing = [v for v in videos if any(tag not in v for tag in required)]
print("videos:", len(videos), "incompletos:", len(missing))
PY
```

## Referencias

- Imágenes: <https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps>
- Videos: <https://developers.google.com/search/docs/crawling-indexing/sitemaps/video-sitemaps>
- Noticias (fuera de alcance): <https://developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap>
- `MetadataRoute.Sitemap` de Next 16: acepta `images?: string[]` y
  `videos?: Videos[]` por entrada.
