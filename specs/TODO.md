TODO


SPEC 25: ejecutar la Fase 0 — comparaciones de GA4, sitemap único en GSC, lista de 30 videos y piloto de 5 con UTM — y congelar la línea base con la cobertura de vistas; después, lectura del piloto a 14 días (specs/25-adquisicion-youtube-y-search.md)

SPEC 29: implementada en código el 2026-12-10 (in-article dentro del cuerpo, sidebar, multiplex en home, display en bandas y álbumes). Pendiente: Fase 0 manual (CMP y filtro interno), despliegue único y lectura a 14/28 días con la línea base de 0,08 impresiones/pv de la semana 2026-12-02 → 2026-12-08 (specs/29-ingresos-adsense.md)

SPEC 30: implementada en código el 2026-12-10 (metadatos + Quick answer en 5 fichas, 2 overrides, TOP 20 de Nirvana con un display tras la 10.ª). Metadatos aplicados en producción (5 update, segunda pasada 5 noop). Pendiente: repetir el SERP de EE. UU. y leer CTR/clics a 14/28 días (specs/30-ctr-y-top-20-nirvana.md)

* Implementar spec 29 para mejorar los ingresos de adsense

SPEC 31: implementada el 2026-12-11 en la rama `spec-31-fill-medible` (tres commits: `ad_slot_view` por visibilidad, loader sin `next/script`, display de cierre en `/tags/` y `/videos/`). Verificado en local: conteo de bloques por ruta, sin `data-nscript`, script en el `<head>`, tsc/lint/test/build en verde. **Pendiente la fase 0 manual antes de desplegar**: estado del sitio en AdSense, CMP, formatos automáticos residuales, cobertura de peticiones (`requests`/`matched`/`impressions`) y 20 cargas en teléfono real. Si el gate cierra la spec, se revierten los commits 2 y 3 y solo queda la medición (specs/31-ingresos-fill-cmp-e-inventario.md)

SPEC 32: implementada en código el 2026-12-14 en la rama `spec-32-top-beatles-songs` (sección TOP The Beatles Songs en `/bands/the-beatles/`, página `/top-the-beatles-songs/` con los 30 vídeos de la playlist, botones a las 9 fichas y 3 bloques de anuncios). Pendiente: lectura a 14/28 días con la línea base congelada (2 sesiones/28 días en la página de banda) (specs/32-top-the-beatles-songs.md)



