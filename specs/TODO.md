TODO

revisar resultados el 19 de diciembre (el primer gate)

SPEC 25: ejecutar la Fase 0 — comparaciones de GA4, sitemap único en GSC, lista de 30 videos y piloto de 5 con UTM — y congelar la línea base con la cobertura de vistas; después, lectura del piloto a 14 días (specs/25-adquisicion-youtube-y-search.md)

SPEC 29: implementada y desplegada en producción (2026-12-10: in-article dentro del cuerpo, sidebar, multiplex en home, display en bandas y álbumes). Fase 0 de AdSense cerrada el 2026-12-15. Pendiente: confirmar/aplicar el filtro de tráfico interno de GA4 si no estaba hecho y lectura a 14/28 días con la línea base de 0,08 impresiones/pv de la semana 2026-12-02 → 2026-12-08 (specs/implementados/29-ingresos-adsense.md)

SPEC 30: implementada en código el 2026-12-10 (metadatos + Quick answer en 5 fichas, 2 overrides, TOP 20 de Nirvana con un display tras la 10.ª). Metadatos aplicados en producción (5 update, segunda pasada 5 noop). Pendiente: repetir el SERP de EE. UU. y leer CTR/clics a 14/28 días (specs/30-ctr-y-top-20-nirvana.md)

* Implementar spec 29 para mejorar los ingresos de adsense

SPEC 31: implementada y desplegada en producción (2026-12-11: `ad_slot_view` por visibilidad, loader sin `next/script`, display de cierre en `/tags/` y `/videos/`). Fase 0 manual cerrada el 2026-12-15: sitio Ready, Policy center sin problemas, CMP publicada desde antes de la migración, Auto Ads/ancla/sticky desactivados y `fill_manual = 8/20 = 0,40`. Lectura MCP 2026-12-12 → 15: 140 `ad_slot_view`, 42 `ad_impression`, fill 0,30. Pendiente: lecturas a 7/14/28 días (gate 2026-12-12 → 18) y aplicar la tabla de decisión (specs/31-ingresos-fill-cmp-e-inventario.md)

SPEC 32: implementada en código el 2026-12-14 en la rama `spec-32-top-beatles-songs` (sección TOP The Beatles Songs en `/bands/the-beatles/`, página `/top-the-beatles-songs/` con los 30 vídeos de la playlist, botones a las 9 fichas y 3 bloques de anuncios). Pendiente: lectura a 14/28 días con la línea base congelada (2 sesiones/28 días en la página de banda) (specs/32-top-the-beatles-songs.md)

SPEC 33: implementada y desplegada el 2026-12-16 en la rama `spec-33-crecimiento-organico-ctr-fill-medicion` (merge a `main`). Línea base congelada (GSC no-home 0,30 %, fill 31,5 % = 53/168) y regla de lectura sin centro de datos en `docs/medicion/04-adsense-ga4-y-trafico-interno.md`; lote de metadatos con `src/lib/seo-batch-overrides.ts` (17 álbumes + 4 bandas) y 4 fichas libres aplicadas con `meta:apply -- --apply` (4 update, backup 2026-12-16T16-35-03-512Z, manifiesto actualizado, segunda pasada 13 noop). La verificación SERP EE. UU. quedó pendiente por decisión del usuario (limitación documentada). Filtros de hostname GA4 creados el 2026-12-16: `internal_dev_localhost` (`localhost`) en Activo y `internal_dev_loopback` (`127.0.0.1`) en Pruebas (validar tras 24–36 h y activar). Gate SPEC 31 leído el 2026-12-16 en Sites: `storiesbehindsongs.com` 417 solicitudes, 98 coincidentes (23,50 % cobertura), 96 impresiones, 0 clics, MXN 0,87; GA4 9–15: 83 impresiones, fill 31,5 % (53/168); bloque de cierre de álbumes/bandas con `ad_slot_view` casi nulo (10/168 del 12–15). **Rama B**, condición de Fase 2 cumplida. Fase 2 desplegada el 2026-12-16 (commit `7007983`, rama `spec-33-fase2-reubicacion-adslot`): `AdSlot` in-content tras `AlbumShelf` (banda) y «About the album» (álbum), 1 `<ins>` por página y 0 en `/about/`/`/search/`. Perf: CLS 0,003 en álbum/banda; LCP local sigue > 2,5 s también en la ficha no tocada (re-medir CrUX/otra red y decidir mantener/revertir). Pendiente: `internal_dev_loopback` (validar/activar); lecturas a 14/28 días desde el despliegue (specs/33-crecimiento-organico-ctr-fill-medicion.md)



