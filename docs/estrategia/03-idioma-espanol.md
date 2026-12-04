# Idioma: español

> **Estado:** Vigente
> **Última actualización:** 2026-12-04
> **Responsable:** SEO / producto

## Contexto

El sitio legacy servía rutas en español (`/es/`, `/bandas/`, `/leer/`,
`/videoclip/`). El sitio nuevo se construyó solo en inglés y la SPEC 17 (Fase 0)
pidió producir esta decisión antes de fijar los 301. El 301 de `/es/` se
implementó con la Fase 0 y este documento se escribe el **2026-12-04** para
formalizar la decisión: no cambia el comportamiento del sitio, lo documenta.

La pregunta no es si el español «suena bien», sino si hay evidencia de demanda
indexable que justifique traducir contenido completo y mantener dos versiones.
Una traducción de interfaz o un traductor flotante no compite en Google: no
generan URLs propias ni señales de idioma.

## Decisión

**Mantener el sitio solo en inglés por ahora.**

- `/es/` y `/es/:path*` responden **301 a `/`** (implementado en
  `src/lib/legacy-redirects.ts`). `/en/` también va a `/`.
- No se crea `/es/`, no se traducen las 75 historias y no se añade `hreflang`.
- El traductor flotante es una ayuda de lectura: **no** cuenta como versión en
  español ni se indexa como contenido.
- Relanzar el español requiere una **spec aparte**: cuerpos completos
  traducidos (no solo la interfaz), `hreflang` recíproco, canónicas, entradas
  en sitemap y revisión editorial. No se hace con traducción automática.

Los 301 de `/leer/` y `/videoclip/` son independientes del idioma: mapean rutas
legacy a `/read/` y `/videos/` y se quedan como están.

## Evidencia

Search Console, propiedad `https://storiesbehindsongs.com/`,
**2026-11-01 → 2026-11-30 (PT)**. La API devuelve filas principales, no el
universo completo; es una foto, no un censo. Detalle en
[05-linea-base-urls-clasicas.md](05-linea-base-urls-clasicas.md).

| Señal | Valor | Lectura |
| --- | ---: | --- |
| Impresiones de `/es/` | 7 de 1.708 (0,4 %) | Sin demanda de página que preservar |
| Clics de `/es/` | 0 | No convierte |
| Posición media de `/es/` | 10,6 | La URL no era el cuello de botella |
| Consultas con términos en español | 15 impresiones (0,9 %) | Posiciones 44–49 salvo una excepción |
| España | 74 impresiones, 1 clic | 4,3 % de las impresiones |
| México | 28 impresiones, 2 clics | 1,6 % de las impresiones |
| Argentina | 20 impresiones, 1 clic | 1,2 % de las impresiones |

Las consultas en español observadas (`cancion we are the world`, `cancion
world`, `canción we are the world`, `de que tratan las canciones…`) suman 15
impresiones y ninguna se acerca a la primera página salvo la última, que tiene
una sola impresión. Con 22 clics totales en el sitio, los 3 clics de
España/México/Argentina son muestra insuficiente para atribuir una audiencia
que Google no esté ya cubriendo con la versión inglesa.

Además, el idioma de la consulta no equivale al idioma del contenido que el
usuario acepta: parte de esa demanda llega a páginas en inglés y no hay una URL
en español contra la que medir. Sin esa línea base, traducir sería una apuesta
sin atribución.

## Umbral para reabrir la decisión

Se revisa con datos, no por intuición. Reabrir cuando se cumplan las tres:

1. **Ventana post-DNS de ≥ 90 días**, para no comparar tráfico legacy con el
   sitio nuevo.
2. **Demanda sostenida en español:** consultas con términos en español ≥ 10 %
   de las impresiones del sitio durante dos ventanas consecutivas de 28 días, o
   una consulta en español con posición ≤ 20 e impresiones suficientes para
   justificar una página propia.
3. **SPEC 18 cerrada**, para no mezclar la medición editorial con un cambio de
   arquitectura de idioma.

El umbral es operativo y revisable por el lead. Si se cumple, se abre una spec
de internacionalización con alcance de traducción completa; no se improvisa una
versión parcial.

## Siguientes pasos

1. Mantener el 301 de `/es/` y no añadir `hreflang` ni páginas en español.
2. Medir 90 días después del cambio de DNS y anotar el resultado en
   [04-experimentos-contenido.md](04-experimentos-contenido.md) o en la spec de
   i18n si se abre.
3. Si se supera el umbral, abrir la spec aparte antes de tocar rutas o
   contenido.
