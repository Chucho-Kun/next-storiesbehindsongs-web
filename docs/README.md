# Fuente de la verdad — Stories Behind Songs

Este directorio es el punto único de consulta para las decisiones de producto,
SEO, medición y monetización de **storiesbehindsongs.com**. Si un documento, una
spec o el código se contradicen, manda este directorio; si aquí no hay nada
escrito, la spec de implementación es la referencia; el código nunca es la
fuente de una decisión de negocio.

## Para qué existe

- Orientar cada cambio del sitio hacia dos resultados medibles: **más tráfico
  orgánico cualificado** y **más ingreso por AdSense sin degradar la experiencia**.
- Evitar que las estrategias vivan en conversaciones sueltas. Toda hipótesis,
  decisión y resultado se documenta aquí.
- Dar a los agentes y a las personas el mismo contexto antes de tocar código.

## Cómo se organiza

| Carpeta | Qué contiene | Cuándo se actualiza |
| --- | --- | --- |
| `estrategia/` | Objetivos, KPIs, SEO, monetización, roadmap. | Al cerrar un ciclo de medición o cambiar una prioridad. |
| `medicion/` | Inventario de datos, taxonomía de eventos, MCPs y credenciales. | Al añadir una fuente de datos o un evento. |
| `operacion/` | Runbooks: activar medición, publicar, verificar, revertir. | Cuando cambia un procedimiento. |

Las **specs de implementación** siguen viviendo en `specs/` (flujo `/spec`).
Este directorio no las reemplaza: las specs dicen *cómo* se construyó algo;
aquí se decide *qué* se construye y *por qué*, y se registra *qué pasó*.

## Reglas de precedencia

1. `docs/` (este directorio): decisiones de negocio, estrategia y definiciones.
2. `specs/`: alcance y criterios de aceptación de una implementación concreta.
3. `CLAUDE.md` y comentarios del código: contexto operativo para agentes.
4. Código: evidencia de lo que está desplegado, no una decisión.

Si una spec contradice `docs/`, se actualiza la spec o se cambia `docs/` de forma
explícita. Nunca se resuelve en silencio dentro del código.

## Cómo agregar un documento

- Un tema por archivo. Nombre en kebab-case y prefijo numérico dentro de su
  carpeta (`03-nuevo-tema.md`).
- Encabezado mínimo:

  ```md
  # Título

  > **Estado:** Borrador | Vigente | Reemplazado por `archivo.md`
  > **Última actualización:** YYYY-MM-DD
  > **Responsable:** nombre o rol

  ## Contexto
  ## Decisión / estrategia
  ## Evidencia
  ## Siguientes pasos
  ```

- Toda afirmación numérica lleva fuente y fecha (`GSC`, `GA4`, `AdSense`,
  consulta a la base). Sin fuente, se marca como **hipótesis**.
- Al reemplazar un documento, no se borra: se marca `Reemplazado por` y se deja
  el enlace. El historial es parte de la fuente de la verdad.
- Los secretos no entran aquí. Solo nombres de variables y rutas; los valores
  viven en `.env` local, Railway o `~/.config/gcloud/`.

## Estado actual del proyecto (2026-12-03)

- **Contenido:** 75 historias, 8 bandas, 51 tags y 32 álbumes en PostgreSQL
  (Railway). Los **32 tienen portada WebP local y 0 placeholders**: 24 se
  mejoraron desde miniaturas de YouTube a 1000×1000 con
  [operacion/03-portadas-album.md](operacion/03-portadas-album.md), 4 se
  rellenaron y 4 se conservaron en 1000/1200.
- **Stack:** Next.js 16 (App Router, SSG para historias y bandas), Tailwind 4,
  Drizzle ORM.
- **Despliegue:** proyecto `stories-behind-songs` en Railway, servicio
  `next-storiesbehindsongs-web`.
- **SEO técnico:** canonicals, Open Graph, JSON-LD (`WebSite`, `Organization`,
  `Person`, `BlogPosting`, `FAQPage`, `BreadcrumbList`, `MusicGroup`,
  `MusicAlbum`), `sitemap.xml`, `robots.txt` y `ads.txt` ya existen. `/search/`
  es `noindex`; las páginas `/albums/{banda}/{album}/` son indexables y entran al
  sitemap.
- **Autoría:** `/author/jesus-peralta/` con bio, avatar de iniciales, `Person` +
  `ProfilePage` y `sameAs` vacío hasta tener perfiles personales reales (los 9
  perfiles del footer viven en `Organization.sameAs`); firma **By Jesus Peralta**
  en cada ficha. Sin foto ni credenciales por decisión de la SPEC 17.
- **Álbumes:** páginas públicas ISR de 60 s en `/albums/{banda}/{album}/`,
  portadas servidas desde `/media/albums/{id}/cover/?v=…` y formulario
  administrativo `noindex, nofollow` en `/admin/albums/` con Basic Auth. Ver
  [operacion/02-formulario-albumes.md](operacion/02-formulario-albumes.md).
  Las portadas se pueden rellenar o mejorar automáticamente desde Deezer con
  [operacion/03-portadas-album.md](operacion/03-portadas-album.md).
- **Medición:** GA4, GTM opcional y AdSense se cargan solo si sus variables de
  entorno están definidas. La instrumentación se estrenó con la SPEC 09.
- **Monetización:** AdSense estaba activo solo en el sitio legacy. El sitio
  nuevo ya tiene el script, `ads.txt` y dos bloques manuales (home y artículo),
  pendientes de IDs de bloque. La política de privacidad real está implementada
  en `/notice-of-privacy/` y los videos usan `youtube-nocookie.com`.
- **MCPs:** Railway, Search Console y GA4 operativos y devolviendo datos;
  Google Ads pausado. Propiedad GA4 `443516093`, flujo `8205413700`, medición
  `G-G0V37QYLQG`; GSC `https://storiesbehindsongs.com/`.

## Documentos

- [estrategia/00-objetivos-y-kpis.md](estrategia/00-objetivos-y-kpis.md)
- [estrategia/01-seo.md](estrategia/01-seo.md)
- [estrategia/02-monetizacion-adsense.md](estrategia/02-monetizacion-adsense.md)
- [estrategia/05-linea-base-urls-clasicas.md](estrategia/05-linea-base-urls-clasicas.md)
- [medicion/00-inventario-de-datos.md](medicion/00-inventario-de-datos.md)
- [medicion/01-taxonomia-eventos.md](medicion/01-taxonomia-eventos.md)
- [medicion/02-mcp-y-credenciales.md](medicion/02-mcp-y-credenciales.md)
- [operacion/00-runbook-medicion.md](operacion/00-runbook-medicion.md)
- [operacion/01-cmp-adsense.md](operacion/01-cmp-adsense.md)
- [operacion/02-formulario-albumes.md](operacion/02-formulario-albumes.md)
- [operacion/03-portadas-album.md](operacion/03-portadas-album.md)
