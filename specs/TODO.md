TODO


SPEC 25: ejecutar la Fase 0 — comparaciones de GA4, sitemap único en GSC, lista de 30 videos y piloto de 5 con UTM — y congelar la línea base con la cobertura de vistas; después, lectura del piloto a 14 días (specs/25-adquisicion-youtube-y-search.md)

SPEC 29: implementada en código el 2026-12-10 (in-article dentro del cuerpo, sidebar, multiplex en home, display en bandas y álbumes). Pendiente: Fase 0 manual (CMP y filtro interno), despliegue único y lectura a 14/28 días con la línea base de 0,08 impresiones/pv de la semana 2026-12-02 → 2026-12-08 (specs/29-ingresos-adsense.md)

SPEC 30: implementada en código el 2026-12-10 (metadatos + Quick answer en 5 fichas, 2 overrides, TOP 20 de Nirvana con un display tras la 10.ª). Metadatos aplicados en producción (5 update, segunda pasada 5 noop). Pendiente: repetir el SERP de EE. UU. y leer CTR/clics a 14/28 días (specs/30-ctr-y-top-20-nirvana.md)

* Implementar spec 29 para mejorar los ingresos de adsense

<<<<<<< HEAD
SPEC 31: grillada el 2026-12-11 contra GA4 y GSC (fill medible con `ad_slot_view`, loader de AdSense sin `next/script`, CMP y huecos de `/tags/` y `/videos/`). El grilling corrigió: la ventana era de 29 días y no 28; las ~2.700 impresiones diarias son el pico del 9 dic (media real 290/día en 30 días y 110/día en 90); el CTR de 0,5 % es un artefacto de 4 días (2,03 % antes del 6 dic); AdSense sí sirve en sesiones reales (51 impresiones en 7 días, 0,50 imp/pv el 6 dic); Reino Unido ya monetiza (9 impresiones y 0,0765 MXN); tags son 35 pv y videos 12 pv. `ad_slot_view` pasa a medirse por visibilidad real y el gate se parte en dos ramas (no se pide / se pide y no se ve). Bloqueada por la fase 0 manual: estado del sitio, CMP, formatos automáticos residuales, cobertura de peticiones en la UI y 20 cargas en teléfono real (specs/31-ingresos-fill-cmp-e-inventario.md)
=======
SPEC 31: implementada el 2026-12-11 en la rama `spec-31-fill-medible` (tres commits: `ad_slot_view` por visibilidad, loader sin `next/script`, display de cierre en `/tags/` y `/videos/`). Verificado en local: conteo de bloques por ruta, sin `data-nscript`, script en el `<head>`, tsc/lint/test/build en verde. **Pendiente la fase 0 manual antes de desplegar**: estado del sitio en AdSense, CMP, formatos automáticos residuales, cobertura de peticiones (`requests`/`matched`/`impressions`) y 20 cargas en teléfono real. Si el gate cierra la spec, se revierten los commits 2 y 3 y solo queda la medición (specs/31-ingresos-fill-cmp-e-inventario.md)
>>>>>>> spec-31-fill-medible



