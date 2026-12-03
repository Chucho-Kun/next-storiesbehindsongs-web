# Estrategia SEO

> **Estado:** Vigente
> **Última actualización:** 2026-12-03
> **Responsable:** SEO / contenido

## Contexto

Cada historia compite por consultas de intención muy específica: «meaning of
[canción]», «who wrote [canción]», «[canción] lyrics meaning», «story behind
[canción]». Son consultas de cola larga, con volumen bajo por término pero alta
conversión a lectura y a impresiones de anuncio. La ventaja competitiva no es el
volumen de publicaciones sino la **cobertura de la consulta**: historia, autor,
hechos, letra y preguntas relacionadas en una sola URL canónica.

## Estado técnico actual

Ya implementado y verificado:

- Renderizado estático (SSG) con `generateStaticParams` de 75 historias, 8
  bandas, 51 tags y 32 álbumes.
- ISR de 60 s **por instancia** en las rutas que muestran `views`: home,
  `/read/{banda}/{canción}/`, `/bands/{banda}/`, `/tags/{tag}/` y
  `/videos/{banda}/{canción}/`. El build las sigue pre-renderizando; la
  regeneración no las convierte en dinámicas.
- Canonical en todas las rutas de contenido; `trailingSlash` consistente.
- Metadatos por página: `title`, `description`, Open Graph y Twitter.
- JSON-LD: `WebSite` + `SearchAction` (home), `BlogPosting`, `FAQPage`,
  `BreadcrumbList` (historias), `MusicGroup` (bandas), `MusicAlbum` +
  `BreadcrumbList` (álbumes), y `Organization` + `Person` (autor) en todo el
  sitio.
- Autoría visible: `/author/jesus-peralta/` con bio, avatar de iniciales,
  `Person` + `ProfilePage` (sin `sameAs` personal) y firma **By Jesus Peralta**
  en cada ficha; `author`/`publisher` en `BlogPosting` y `Organization` con el
  `sameAs` de las redes.
- `sitemap.xml` generado desde la base (home, estáticas, bandas, tags,
  historias, videos y álbumes), con ISR de 60 s.
- `robots.txt` con `Disallow: /api/`, `/search/` y `/admin/`; `/search/` y el
  formulario de álbumes además `noindex`.
- URLs legibles y estables: `/read/{banda}/{canción}/`, `/bands/{banda}/`,
  `/tags/{tag}/`, `/videos/{banda}/{canción}/` y
  `/albums/{banda}/{álbum}/`.
- Imágenes locales en `.webp` con `next/image`.

Las 32 páginas de álbum se indexan y entran al sitemap desde el primer deploy
aunque su `context` esté vacío: tienen portada, año, banda y video, que ya
responden a la consulta «[álbum] full album». El contexto se completará después
desde el formulario. Si Search Console muestra contenido delgado, se puede
pasar ese tipo de página a `noindex` en una spec posterior.

Verificación pendiente: el SSG con ISR está implementado y verificado en el
build local, pero `storiesbehindsongs.com` sigue sirviendo el sitio legacy en
PHP/Plesk; el sitio nuevo solo responde en Railway. La verificación de estas
rutas en Search Console (indexación, canónicas y renderizado) queda pendiente
hasta cambiar el DNS del dominio.

Caché del router: medido con el header `x-nextjs-stale-time` en la ficha con
Next.js 16.3.5, el cliente reutiliza payloads RSC hasta **300 s**. Por eso, en
navegación cliente, las vistas de las tarjetas pueden ir hasta 5 minutos
atrasadas; una recarga completa respeta el ISR de 60 s. No se ajusta
`experimental.staleTimes`: afectaría a todo el sitio y multiplicaría las
peticiones RSC por un dato secundario.

Huecos conocidos:

- No existe índice `/bands/` ni `/videos/`; los enlaces solo salen desde otras
  páginas.
- Contenido solo en inglés; no hay `hreflang` ni versión en español.
- Algunas historias cortas no responden a la consulta de «quién la escribió» en
  el primer párrafo.
- `/about/` sigue siendo un placeholder; la confianza descansa en la página de
  autor, que aún no publica foto ni credenciales (decisión de la SPEC 17).
- Enlaces internos limitados a «Most Popular» y «Related Songs»; no hay enlaces
  contextuales dentro del cuerpo.
- Faltan páginas de lista que capturen consultas de banda + «best songs» o
  «stories behind».

## Prioridades

### P0 — Fundamentos que ya no se tocan

Sitemap, robots, canonicals, schema y SSG con ISR de 60 s se consideran
cerrados. Cualquier cambio que los altere requiere una spec y una verificación
en Search Console.

### P1 — Cobertura de consulta en historias existentes

Para las 20 historias con más impresiones y peor CTR:

1. Reescribir el primer párrafo para responder «quién, cuándo y por qué».
2. Añadir una sección de hechos verificables con fuente.
3. Ampliar el FAQ a las preguntas reales de «People Also Ask».
4. Enlazar 2–3 historias relacionadas dentro del cuerpo, no solo en el sidebar.
5. Actualizar `publishedAt` solo si el contenido cambió de forma sustantiva.

### P2 — Arquitectura de enlazado

- Crear índice `/bands/` con las 8 bandas y su número de historias.
- Enlazar cada tag a su índice y cada banda a sus tags principales.
- Añadir migas de pan visibles y en JSON-LD en todas las rutas de contenido.
- Evitar páginas huérfanas: toda historia debe ser alcanzable en ≤3 clics desde
  el home.

### P3 — Expansión de contenido

Cada nueva historia debe nacer de una consulta con evidencia (GSC o keyword
research), no de una idea suelta. Formato mínimo:

- Título con canción + banda.
- Subtítulo que responda a la intención principal.
- 600–1.200 palabras de cuerpo con hechos atribuidos.
- Letra cuando sea legalmente posible; si no, enlace a fuente autorizada.
- FAQ de 4 preguntas.
- 3 tags como mínimo.
- Portada e imágenes propias o licenciadas.

### P4 — Internacionalización (decisión pendiente)

El sitio legacy tenía rutas en español. Antes de reactivarlas:

- Confirmar demanda en GSC por país/idioma.
- Definir estrategia `hreflang` y canónicas recíprocas.
- Traducir historias completas, no solo la interfaz. El traductor flotante no
  sustituye una versión indexable.

## Medición del SEO

- **Search Console:** clics, impresiones, CTR y posición por página y consulta.
  Revisión semanal; las consultas con impresiones y CTR bajo son la cola de
  trabajo editorial.
- **GA4:** sesiones orgánicas, tasa de interacción y profundidad de lectura.
- **Lighthouse / CrUX:** LCP, CLS e INP en móvil. Un anuncio nuevo no puede
  empeorar CLS por encima de 0,1.

## Reglas editoriales

- Una URL por canción y banda. No se duplica contenido para variantes de título.
- El `title` no promete algo que el cuerpo no responda en los primeros párrafos.
- Las fuentes de hechos se citan en el cuerpo; nada de «se dice que».
- Las imágenes de cuerpo llevan `alt` descriptivo (pendiente de auditoría).
- No se indexan páginas de búsqueda, filtros vacíos ni páginas de error.

## Backlog SEO (orden tentativo)

1. Auditar `alt` y tamaños de imagen en las 75 historias.
2. Crear `/bands/` y enlazarlo desde el footer y el home.
3. Identificar las 20 URLs con más impresiones y CTR más bajo en GSC.
4. Reescribir introducciones y FAQ de esas 20.
5. Añadir enlaces contextuales entre historias de la misma banda.
6. Evaluar páginas de lista por banda («Best songs», «Stories behind»).
7. Validar JSON-LD con el validador de schema.org.
8. Decidir internacionalización con datos de GSC.
