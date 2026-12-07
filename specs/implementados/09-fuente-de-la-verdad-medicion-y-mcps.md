# SPEC 09 — Fuente de la verdad, medición y MCPs por proyecto

> **Estado:** Implementado (2026-12-02; actualizado 2026-12-07)
> **Depende de:** SPEC 01–08
> **Fecha:** 2026-12-02
> **Objetivo:** Crear `docs/` como fuente única de estrategia, conectar GA4,
> Search Console, Railway y Google Ads a este proyecto, y estrenar en el sitio
> nuevo la medición y la monetización con AdSense que hoy solo existen en el
> sitio legacy.

## Por qué existe esta spec

Las SPEC 01–08 construyeron el sitio con SEO técnico sólido, pero dejaron fuera
de alcance AdSense, GTM y cualquier analítica. El sitio legacy sí monetizaba;
el nuevo, aunque está desplegado en Railway, no registra una sola visita ni
sirve anuncios. Sin datos no se puede priorizar SEO ni evaluar monetización, y
sin una fuente de la verdad las decisiones estratégicas se dispersan entre
conversaciones y specs.

Además, los MCP de Google configurados en OpenCode apuntaban a otras cuentas
(`viajabus.com.mx` en Search Console y `craftiv` en Analytics). Consultar este
proyecto con esas credenciales devuelve datos ajenos o nada.

## Alcance

**Dentro:**

- `docs/` como fuente de la verdad: índice, reglas de precedencia, estrategia,
  medición y operación. Documentos iniciales de objetivos/KPIs, SEO,
  monetización, inventario de datos, taxonomía de eventos, MCPs y runbook.
- `.env.example` con todas las variables del sitio y de las herramientas.
- GA4 vía `@next/third-parties`, con carga condicionada a
  `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
- GTM vía `@next/third-parties`, activo solo si hay `NEXT_PUBLIC_GTM_ID` y no
  hay GA4 directo (para no duplicar page views).
- AdSense: script único en el layout y bloques manuales en home y artículo,
  ambos condicionados a sus variables.
- `public/ads.txt` con el publisher de la cuenta.
- `src/app/sitemap.ts` generado desde PostgreSQL (home, estáticas, bandas, tags,
  historias y videos).
- `src/app/robots.ts` con sitemap, `Disallow: /api/` y `/search/`.
- `/search/` con `noindex, follow`.
- Eventos `view_more` y `youtube_banner_click` mediante un helper tipado.
- Proyecto de Google Cloud `sbs-analytics-mcp` con cuentas de servicio
  separadas para GSC y GA4; configuración de OpenCode apuntando a ellas.
- Google Ads configurado pero deshabilitado hasta tener cuenta y developer token.
- Vinculación del repo al proyecto `stories-behind-songs` de Railway.

**Fuera de alcance:**

- Encender campañas de Google Ads o crear el developer token.
- Construir un MCP propio de AdSense (requiere OAuth y aprobación de la API).
- CMP propia; se usa la CMP certificada de AdSense.
- Activar Auto Ads o anclas publicitarias sin línea base.
- Traducciones, `hreflang` y rutas en español.
- Crear el índice `/bands/` o `/videos/`.
- Cambiar `stories.views` por un contador en vivo.

## Diseño

### Fuente de la verdad

`docs/` manda sobre `specs/`, que manda sobre `CLAUDE.md` y el código. Los
documentos llevan estado, fecha y responsable; las cifras llevan fuente. Los
secretos no entran: solo nombres de variables y rutas.

### Medición

Todo se activa por variable de entorno. Sin IDs, el sitio se comporta como
antes: no carga scripts de terceros ni renderiza bloques. Esto permite desplegar
sin medición y encenderla cuando estén los IDs, sin tocar código.

- GA4 y GTM se cargan desde el layout raíz.
- AdSense se carga una vez; cada bloque es un componente cliente que empuja
  `adsbygoogle` al montarse.
- `sitemap.xml` y `robots.txt` usan `NEXT_PUBLIC_SITE_URL`.
- `ads.txt` es estático para evitar redirecciones por `trailingSlash`.

### MCPs

Cada propiedad usa su propia cuenta de servicio. Search Console y GA4 quedan en
solo lectura. Google Ads queda deshabilitado para no romper el arranque de
OpenCode sin developer token.

## Plan de implementación

1. Crear `docs/` con índice, estrategia, medición y operación.
2. Crear `.env.example` con variables públicas y de servidor.
3. Instalar `@next/third-parties` y crear `src/lib/analytics.ts` con helper de
   eventos y constantes.
4. Crear componentes `GoogleAnalytics`, `GoogleTagManager`, `AdSenseScript` y
   `AdSlot`.
5. Integrar los scripts en `src/app/layout.tsx` y la verificación de Search
   Console en los metadatos.
6. Añadir bloques de anuncio en home y en `/read/[band]/[song]/`.
7. Crear `public/ads.txt`, `src/app/sitemap.ts` y `src/app/robots.ts`.
8. Añadir `getAllStoriesForSitemap` a `src/db/queries.ts`.
9. Marcar `/search/` como `noindex`.
10. Instrumentar `view_more` y `youtube_banner_click`.
11. Crear el proyecto `sbs-analytics-mcp`, habilitar APIs y generar cuentas de
    servicio y llaves para GSC y GA4.
12. Actualizar `~/.config/opencode/opencode.jsonc` y vincular Railway.
    (Posteriormente los MCP de este sitio se movieron al `opencode.jsonc` del
    proyecto; ver «Actualización 2026-12-07».)
13. Verificar build, rutas SEO, sitemap y ausencia de secretos en git.

## Criterios de aceptación

- [x] `docs/` existe con índice, reglas de precedencia y documentos de
      estrategia, medición y operación.
- [x] `.env.example` lista GA4, GTM, AdSense, Search Console y Google Ads.
- [x] `npm run build` termina sin errores ni avisos de TypeScript.
- [x] Sin variables de medición, el sitio no carga GA4, GTM ni AdSense.
- [x] Con `NEXT_PUBLIC_GA_MEASUREMENT_ID`, el HTML incluye `gtag/js`.
- [x] Con `NEXT_PUBLIC_ADSENSE_CLIENT` y un slot, se renderiza `ins.adsbygoogle`.
- [x] `/ads.txt`, `/robots.txt` y `/sitemap.xml` responden 200 con el contenido
      esperado.
- [x] El sitemap incluye 8 bandas, 51 tags, 75 historias y 75 videos.
- [x] `/search/` responde con `noindex`.
- [x] Los MCP de GSC y GA4 apuntan a `sbs-analytics-mcp`, no a viajabus ni
      craftiv.
- [x] Google Ads está configurado y deshabilitado.
- [x] `railway status` muestra el proyecto `stories-behind-songs`.
- [x] Ningún archivo con credenciales o `.env` está trackeado por git.

## Verificación de datos (2026-12-02)

- GA4: cuenta `315894079`, propiedad `443516093`, flujo `8205413700`,
  medición `G-G0V37QYLQG`. Reporte de 28 días: 439 sesiones, 428 usuarios,
  465 páginas vistas.
- Search Console: propiedad `https://storiesbehindsongs.com/`, permiso
  `siteFullUser`. 2026-11-01 → 2026-12-01: 22 clics, 1.708 impresiones,
  CTR 1,29 %, posición media ≈ 20,2.
- Corrección aplicada: `8205413700` es el flujo, no la propiedad; se cambió
  `GA4_PROPERTY_ID` a `443516093`.
- Duplicados revisados: una propiedad y un flujo en GA4, una propiedad en GSC,
  214 URLs únicas en el sitemap, sin slugs duplicados en la base, sin rutas de
  credenciales repetidas entre MCPs y sin variables de aplicación con valores
  distintos entre `.env` y Railway.
- GTM se mantiene vacío a propósito: el contenedor legacy `GTM-TNMTP9C7` podría
  duplicar los page views de GA4. El componente ya evita cargar GTM si hay GA4
  directo.
- Google Ads: `enabled: false`, sin cuenta ni developer token.
- Política de privacidad implementada en `/notice-of-privacy/` (inglés) con
  responsable, cookies, GA4/AdSense, YouTube, traducción y derechos ARCO/CCPA.
  Incluye botón que reabre la CMP vía `__tcfapi` y embeds en
  `youtube-nocookie.com`.
- Modo NPA opcional (`NEXT_PUBLIC_ADSENSE_NPA=true`): fija
  `requestNonPersonalizedAds=1` antes de cargar AdSense. Off por defecto.
- Validación de producción (2026-12-02): el deploy de Railway tiene AdSense,
  GA4, `ads.txt`, privacidad y 214 URLs en el sitemap. El dominio seguía
  sirviendo el legacy en PHP/Plesk; **esto quedó superado el 2026-12-07** (ver
  «Actualización 2026-12-07»).

## Actualización 2026-12-07

La spec se cierra con estos cambios respecto a la redacción original:

- **MCPs por proyecto.** GA4 y Search Console dejaron de estar en la
  configuración global y se cargan solo desde el `opencode.jsonc` de este repo
  (`sbs-google-analytics`, `sbs-search-console`). Se añadió
  `sbs-youtube-analytics` para los dos canales del sitio.
- **AdSense sin MCP propio.** La propiedad GA4 tiene el vínculo con AdSense y
  expone `publisherAdImpressions`, `publisherAdClicks` y `totalAdRevenue`; no
  se construyó un servidor de AdSense.
- **Dominio.** `storiesbehindsongs.com` ya sirve el sitio Next desde el
  2026-12-07; la frase sobre el legacy de la verificación anterior quedó
  obsoleta.
- **Sitemap.** Pasó de 214 a 249 URLs por los índices y las páginas de álbum.
- **Monetización.** Cuatro unidades manuales activas (display, in-article,
  in-feed y multiplex) con carga diferida. Auto Ads/anclas siguen pendientes de
  apagar y el rendimiento se sigue en la SPEC 22.
- **Pendientes que salen de esta spec.** Enviar `/sitemap.xml` y retirar los
  sitemaps legacy en Search Console; medir retención de las fichas; decidir el
  sidebar. Todo vive en la SPEC 22 y en `docs/`.

## Decisiones

- **Sí:** `docs/` como fuente de la verdad separada de `specs/`. Separa el
  "qué y por qué" del "cómo se construyó" y permite que `/spec` siga siendo el
  flujo de implementación.
- **Sí:** medición condicionada por variables. Evita cargar scripts en local y
  permite apagar AdSense sin desplegar código.
- **Sí:** GTM se omite si hay GA4 directo. Evita duplicar page views.
- **Sí:** `ads.txt` estático. Con `trailingSlash: true`, una ruta dinámica puede
  redirigir y el estándar de ads.txt prefiere 200 directo.
- **Sí:** sitemap generado en build desde PostgreSQL; se descarta mantenerlo a
  mano.
- **Sí:** cuentas de servicio por producto y por proyecto. Evita consultar la
  propiedad equivocada y limita el daño de una llave filtrada.
- **Sí:** Google Ads deshabilitado. El developer token tarda días y sin él el
  servidor no arranca.
- **No:** MCP de AdSense en esta spec. La API requiere OAuth y aprobación; se
  documenta como siguiente paso.

## Lo que **no** entra en esta spec

- Campañas de Google Ads y su developer token.
- MCP propio de AdSense.
- CMP propia o banner de consentimiento casero.
- Auto Ads, anchor ads y experiments de monetización.
- Índices `/bands/` y `/videos/`.
- Internacionalización.

Cada uno, si llega, va en su propia spec.
