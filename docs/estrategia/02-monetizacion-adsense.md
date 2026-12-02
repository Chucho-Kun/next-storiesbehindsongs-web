# Monetización con AdSense

> **Estado:** Vigente
> **Última actualización:** 2026-12-02
> **Responsable:** producto / monetización

## Contexto

AdSense ya genera ingreso en el sitio legacy. La migración a Next.js mantiene el
mismo ID de editor (`ca-pub-1429265610923949`) pero estrena implementación: el
script se carga una sola vez desde el layout y los bloques se insertan como
componentes, no como HTML suelto.

El objetivo no es maximizar impresiones. Es maximizar **ingreso por sesión sin
degradar la lectura**, porque la lectura es lo que sostiene el tráfico orgánico
que produce las impresiones.

## Implementación actual

| Pieza | Dónde | Variable |
| --- | --- | --- |
| Script de AdSense | `src/shared/analytics/AdSenseScript.tsx` en el layout | `NEXT_PUBLIC_ADSENSE_CLIENT` |
| Bloque en home | Entre «Bands More Popular» y «Recent Articles» | `NEXT_PUBLIC_ADSENSE_SLOT_HOME` |
| Bloque en artículo | Después del cuerpo, antes de la letra | `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE` |
| Bloque en sidebar | Reservado, aún sin montar | `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR` |
| `ads.txt` | `public/ads.txt` | valor fijo `pub-1429265610923949` |

Los bloques no se renderizan si falta su variable. Esto permite activar la
medición sin anuncios y encender AdSense cuando los IDs estén aprobados.

## Reglas de ubicación

- Nunca en `/search/`, páginas legales, 404 ni páginas sin contenido editorial.
- Nunca dos bloques consecutivos sin contenido entre ellos.
- El bloque de artículo va después de al menos dos párrafos de cuerpo.
- El bloque no debe ser el primer elemento visible en móvil (empuja el LCP).
- Reservar altura mínima para evitar CLS; si el bloque es `auto`, usar un
  contenedor con `min-height` estable.
- Máximo un bloque manual por viewport inicial; el resto, fuera de pantalla.

## Cumplimiento

- **Consentimiento (EEE, Reino Unido y Suiza):** AdSense exige una CMP
  certificada por Google. La opción recomendada es activar la CMP propia de
  AdSense (Privacidad y mensajes) desde la interfaz, sin construir una propia.
  Hasta activarla, el tráfico europeo puede recibir anuncios no personalizados o
  ninguno. El procedimiento exacto está en
  [operacion/01-cmp-adsense.md](../operacion/01-cmp-adsense.md). La política de
  privacidad ya está implementada; el único bloqueo es desplegar el código
  nuevo para que el script de AdSense esté vivo en producción.
- **`ads.txt`:** debe servirse en `https://storiesbehindsongs.com/ads.txt` con
  HTTP 200 y sin redirecciones. Hoy es un archivo estático.
- **Contenido:** el contenido editorial es original y cita fuentes; no se
  publican letras completas sin derechos.
- **Políticas:** sin anuncios en contenido para adultos, violencia explícita ni
  contenido engañoso. Las historias de canciones pueden tocar temas sensibles;
  revisar caso por caso.

## Experimentos (backlog)

Cada experimento se registra aquí con hipótesis, fechas y resultado. Sin esto,
no se considera evaluado.

| # | Hipótesis | Cambio | Métrica | Estado |
| --- | --- | --- | --- | --- |
| 1 | Un bloque in-article aumenta RPM sin bajar lectura | Activar `SLOT_IN_ARTICLE` | RPM, engagement rate | Pendiente de IDs |
| 2 | El sidebar monetiza sin competir con el contenido | Montar `SLOT_SIDEBAR` en `/read/` | RPM, profundidad | Pendiente de IDs |
| 3 | Auto Ads en móvil supera a bloques manuales | Activar Auto Ads solo móvil | RPM móvil, CLS | Pendiente de línea base |
| 4 | Un ancla inferior agrega ingreso sin dañar UX | Activar anchor ad | RPM, rebote | Pendiente de línea base |

**Regla:** un experimento dura mínimo 14 días o 10.000 impresiones, lo que
llegue primero. Se compara contra el periodo anterior completo, no contra un día.

## Métricas de decisión

- **RPM de página:** ingreso por 1.000 páginas vistas. Métrica principal.
- **Ingreso por 1.000 sesiones orgánicas:** conecta monetización con adquisición.
- **Visibilidad:** una impresión no visible no vale lo mismo; vigilar el % de
  impresiones visibles.
- **CLS/LCP:** si un bloque empeora Core Web Vitals, se retira aunque suba RPM.

## Riesgos

- **Sobre-monetización:** más bloques pueden subir el ingreso hoy y reducir
  sesiones orgánicas mañana. Se detecta con engagement rate y páginas/sesión.
- **Bloqueo de AdSense:** tráfico sin consentimiento o contenido dudoso puede
  limitar la cuenta. La cuenta es el activo; el RPM es secundario.
- **Dependencia de una sola fuente:** AdSense es hoy el 100 % del ingreso. La
  fuente de la verdad debe evaluar afiliados o productos propios a mediano plazo.
