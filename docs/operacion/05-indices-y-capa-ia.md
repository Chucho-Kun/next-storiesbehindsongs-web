# Índices públicos y capa para agentes de IA

> **Estado:** Vigente
> **Última actualización:** 2026-12-07
> **Responsable:** Desarrollo web / SEO

## Contexto

La SPEC 17 añadió dos índices de navegación y una capa de recuperación para
asistentes de IA. No hay migración de base de datos: todo se resuelve con rutas,
consultas existentes y `robots.txt`.

## Rutas

| Ruta | Implementación | Respuesta esperada |
| --- | --- | --- |
| `/bands/` | `src/app/bands/page.tsx` + `src/lib/index-seo.ts` | 200; 8 bandas con logo, país, género, fundación y conteo. `CollectionPage` + `ItemList`. |
| `/videos/` | `src/app/videos/page.tsx` + `src/lib/index-seo.ts` | 200; 75 videos agrupados por banda. `CollectionPage` + `ItemList`. |
| `/llms.txt` | `src/app/llms.txt/route.ts` | 200 `text/plain; charset=utf-8`; resumen, política editorial, 8 bandas, 32 álbumes y 75 historias. |
| `/feed.xml` | `src/app/feed.xml/route.ts` | 200 `application/rss+xml; charset=utf-8`; 30 historias, solo extracto. |
| `/robots.txt` | `src/app/robots.ts` | Grupos de recuperación, entrenamiento y `*`. |
| `/feed/rss.xml` | `src/lib/legacy-redirects.ts` | 301 a `/feed.xml`. |

`/bands/` y `/videos/` están en `src/app/sitemap.ts` y enlazados desde el footer
y desde «Bands More Popular». Cada historia queda a ≤ 3 clics desde el home.

## `trailingSlash`

El sitio usa `trailingSlash: true`. Las rutas con extensión se comportan distinto:

- `/llms.txt` → 200.
- `/llms.txt/` → 308 a `/llms.txt`.
- `/feed.xml` → 200.
- `/feed.xml/` → 308 a `/feed.xml`.

No hay rewrite en `next.config.ts` para estas rutas y no hace falta. Si en el
futuro se añade uno, comprobar que no se crea un bucle de redirecciones.

## Sitemaps en Search Console (paso manual, SPEC 23)

> **Decisión del grilling (2026-12-07):** retirar los cuatro sitemaps legacy
> **ahora**, como limpieza, y dejar `/sitemap.xml` como único sitemap. No se
> construye un sitemap de imágenes ni de vídeos: la exposición medida es mínima
> y Google ya detecta los medios por el HTML y `VideoObject`. La reapertura y
> sus condiciones están en la spec archivada
> [`specs/implementados/23-retiro-sitemaps-legacy.md`](../../specs/implementados/23-retiro-sitemaps-legacy.md).

`/sitemap.xml` lo genera `src/app/sitemap.ts` desde la base (hoy ~249 URLs:
home, índices, estáticas, bandas, tags, historias, videos y álbumes). El MCP de
Search Console es de **solo lectura**: no puede enviar ni retirar sitemaps, así
que este paso se hace en la interfaz.

Comprobado en producción el **2026-12-07**:

| Sitemap | Respuesta |
| --- | --- |
| `/sitemap.xml` | **200** |
| `/sitemaps/stories.xml` | **301** → `/sitemap.xml` |
| `/sitemapImg.xml` | **404** |
| `/sitemapNews.xml` | **404** |
| `/sitemapVideo.xml` | **404** |

**Pendiente de ejecución manual en Search Console:**

1. **Sitemaps → Añadir un sitemap nuevo:** enviar
   `https://storiesbehindsongs.com/sitemap.xml` (sin barra final).
2. En la lista de sitemaps, retirar los cuatro del sitio anterior:
   - `https://storiesbehindsongs.com/sitemaps/stories.xml`
   - `https://storiesbehindsongs.com/sitemapImg.xml`
   - `https://storiesbehindsongs.com/sitemapNews.xml`
   - `https://storiesbehindsongs.com/sitemapVideo.xml`
3. Guardar una captura del reporte con **solo** `/sitemap.xml`, adjuntarla en
   `docs/operacion/` y anotar la fecha.
4. A los pocos días, volver a inspeccionar una ficha y `/videos/`: el campo de
   sitemaps debe apuntar a `/sitemap.xml`. La retirada del índice de las URLs
   viejas se vigila con la inspección de URLs y el reporte de cobertura; los 301
   ya responden. Hoy la inspección del 2026-12-07 sigue mostrando
   `sitemapVideo.xml` (último rastreo del 2026-11-30); es caché de GSC y se
   corrige cuando Google vuelve a rastrear.

No se edita `sitemap.ts` para este paso: el sitemap nuevo ya existe y responde
200; lo que falta es que Search Console lo adopte como fuente. No hay cambios de
URLs ni de canónicas.

### Línea base de medios y criterio a 28 días

Fuente: Search Console vía MCP, propiedad `https://storiesbehindsongs.com/`,
ventana **2026-11-09 → 2026-12-06**, lectura del **2026-12-07**.

| Tipo de búsqueda | Impresiones | Clics | Posición media | Detalle |
| --- | --- | --- | --- | --- |
| Imagen | 84 | 0 | 48,8 | 63 desde `/`, 11 desde `/en/` y 2 desde `/es/` legacy; las fichas nuevas suman 5. |
| Vídeo | 7 | 0 | 57,0 | Solo la URL legacy `/videoclip/michael-jackson/we-are-the-world/`. |
| Noticias | 0 | — | — | Sin datos; el sitio no está en Publisher Center. |
| Discover | 0 | — | — | Sin datos. |

La spec anotó **83** impresiones de Imagen en la misma ventana; la relectura del
2026-12-07 devuelve 84 por la revisión habitual de datos de GSC. El umbral se
mantiene en ≥ 83.

Criterio de lectura el **2027-01-04** (28 días):

- Imagen ≥ 83 impresiones y Vídeo ≥ 7.
- Al menos **1 impresión en una URL nueva de `/videos/`**.
- El resultado se anota aunque no se cumpla. Si Vídeo sigue en 0 en las URLs
  nuevas, la siguiente palanca es contenido y enlazado interno de `/videos/`,
  no reabrir el sitemap de medios.

## Verificación rápida

```bash
for p in /bands/ /videos/ /llms.txt /feed.xml /robots.txt; do
  echo "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000$p) $p"
done

echo "llms links: $(curl -s http://localhost:3000/llms.txt | grep -c '^- \[')"   # 115
echo "feed items: $(curl -s http://localhost:3000/feed.xml | grep -c '<item>')"  # 30
curl -sI http://localhost:3000/feed/rss.xml | grep -i '^location'                # /feed.xml
```

En producción, sustituir la base por `https://storiesbehindsongs.com`. El feed
no debe contener el cuerpo completo: solo `subtitle` o un extracto de 320
caracteres como máximo.

## `robots.txt`

Grupos actuales:

- **Recuperación (permitidos):** `OAI-SearchBot`, `ChatGPT-User`,
  `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Bingbot`,
  `DuckDuckBot`.
- **Entrenamiento (bloqueados):** `GPTBot`, `ClaudeBot`, `Google-Extended`,
  `Applebot-Extended`, `CCBot`.
- **`*`:** `Allow: /` con `Disallow: /api/`, `/search/` y `/admin/`.

Los grupos de recuperación también llevan los tres `Disallow` privados para no
invitar a crawlers de IA a rutas de administración o búsqueda.

**Cloudflare:** si el DNS final sigue en Cloudflare, su configuración manda
sobre `robots.txt`. Hay que desactivar «Block AI bots» y cualquier regla de Bot
Fight Mode que desafíe a los crawlers permitidos, o crear reglas de excepción.
Se verifica con una petición real por `User-Agent`; no basta con leer el
`robots.txt`.

## `ai_referral`

- Mapa puro: `src/lib/ai-referrals.ts` (familias `chatgpt`, `perplexity`,
  `gemini`, `copilot`, `claude`, `other`; `null` para búsquedas normales).
- Tracker cliente: `src/shared/analytics/AiReferralTracker.tsx`, montado en
  `src/app/layout.tsx`.
- Evento: `ai_referral` con `source` y `landing_path`. No crea cookies ni envía
  el referrer completo.
- Pruebas del mapa: `npm test` (`src/lib/ai-referrals.test.ts`).
- Verificación real: abrir una ficha desde un enlace de `chatgpt.com`,
  `perplexity.ai`, etc. y confirmar el evento en GA4 > Tiempo real o DebugView.
  Si el referrer llega vacío, el evento no se emite; es un límite del navegador,
  no un fallo del tracker.

## Archivos relacionados

- `src/db/queries.ts`: `getBandsIndex`, `getVideoIndex`, `getStoriesForLlms`,
  `getAlbumsForLlms`, `getRecentStoriesForFeed`.
- `src/lib/index-seo.ts`: metadatos, breadcrumbs y JSON-LD de los índices.
- `src/lib/legacy-redirects.ts`: 301 de `/feed/rss.xml` y rutas clásicas.
- `docs/medicion/01-taxonomia-eventos.md`: definición de `ai_referral`.

## Pendiente

- Ejecutar en Search Console el envío de `/sitemap.xml` y la retirada de los
  cuatro sitemaps legacy, y guardar la captura (sección manual de arriba). El
  dominio ya sirve el sitio Next desde el 2026-12-07.
- Leer GSC por tipo de búsqueda el 2027-01-04 y comparar con la línea base de
  medios.
- Revisar en Cloudflare, si aplica, que los crawlers de recuperación no reciban
  un challenge.
- Revisar a los 30 días los logs de user-agents para confirmar qué agentes
  citan el sitio y ajustar la lista.
