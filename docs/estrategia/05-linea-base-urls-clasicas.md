# Línea base de URLs clásicas

> **Estado:** Vigente
> **Última actualización:** 2026-12-03
> **Responsable:** SEO / producto

## Contexto

El sitio legacy usa rutas clásicas (`/bandas/`, `/leer/`, `/videoclip/`, `/es/`,
`/banda/*.php`, `/sitemaps/*`) que no existen en el sitio nuevo. Antes de que el
dominio apunte a Railway, se congela su rendimiento para poder analizar después
si esas URLs aportaban al SEO y si el 301 conservó o mejoró la señal.

**Esto no significa mantener dos sitios vivos.** Las URLs clásicas se redirigen
con 301 a su equivalente; lo que se conserva es **el dato**, no la ruta. Servir
ambas versiones con 200 crearía duplicados y repartiría las señales.

## Lectura de referencia

Search Console, propiedad `https://storiesbehindsongs.com/`,
**2026-11-01 → 2026-11-30 (PT)**. La API devuelve filas principales, no el
universo completo; esta tabla es una foto, no un censo.

| Métrica | Valor |
| --- | ---: |
| Clics | 22 |
| Impresiones | 1.708 |
| CTR | 1,29 % |
| Posición media | 20,2 |

### Páginas clásicas con señal

| URL clásica | Impresiones | Clics | Posición |
| --- | ---: | ---: | ---: |
| `/videoclip/michael-jackson/we-are-the-world/` | 96 | 0 | 39,4 |
| `/bandas/michael-jackson/` | 51 | 0 | 7,0 |
| `/bandas/guns-n-roses/` | 7 | 0 | 4,4 |
| `/es/` | 7 | 0 | 10,6 |
| `/en/` | 7 | 0 | 5,4 |
| `/banda/nirvana.php` | 3 | 0 | 8,0 |
| `/quienes-somos/` | 1 | 0 | 27,0 |

`/leer/*` y `/videoclip/*` no aparecen en las filas principales, pero existen y
son inconsistentes: algunas responden 200 y otras ya redirigen a `/index.php`.

### Consultas en español con señal

| Consulta | Impresiones | Posición |
| --- | ---: | ---: |
| `cancion we are the world` | 10 | 49,0 |
| `cancion world` | 2 | 44,5 |
| `canción we are the world` | 2 | 44,0 |
| `de que tratan las canciones de michael jackson` | 1 | 7,0 |

### Países y dispositivo

| País | Impresiones | Clics |
| --- | ---: | ---: |
| Estados Unidos | 478 | 5 |
| España | 74 | 1 |
| Australia | 68 | 1 |
| Brasil | 45 | 1 |
| México | 28 | 2 |
| Argentina | 20 | 1 |

| Dispositivo | Impresiones | Clics | Posición |
| --- | ---: | ---: | ---: |
| Móvil | 501 | 15 | 12,4 |
| Escritorio | 1.198 | 7 | 23,5 |

## Mapa de comparación

| URL clásica | URL nueva | Tipo |
| --- | --- | --- |
| `/bandas/` | `/bands/` | 301 |
| `/bandas/:band/` | `/bands/:band/` | 301 |
| `/banda/:band.php` | `/bands/:band/` | 301 |
| `/leer/:band/:song/` | `/read/:band/:song/` | 301 si el slug existe |
| `/videoclip/:band/:song/` | `/videos/:band/:song/` | 301 si el slug existe |
| `/es/` | `/` | 301 (decisión en [03-idioma-espanol.md](03-idioma-espanol.md)) |
| `/en/` | `/` | 301 |
| `/quienes-somos/` | `/about/` | 301 |
| `/aviso-privacidad/` | `/notice-of-privacy/` | 301 |
| `/contacto/` | `/contact/` | 301 |
| `/sitemaps/:file` | `/sitemap.xml` | 301 |
| `/feed/rss.xml` | `/` | 301 |
| `/plataforma/:path*` | `/` | 301 |
| `/read/:band/:song/` | Sin cambio | Ya existe |
| `/videos/:band/:song/` | Sin cambio | Ya existe |

## Plan de análisis posterior

1. **Antes del cambio de DNS:** congelar el rendimiento de cada URL clásica en
   este documento (28 días y, si hay datos, 90 días).
2. **Después del 301:** a los 28 días, comparar la URL nueva contra el baseline
   de la clásica: clics, impresiones, CTR y posición.
3. **A los 90 días:** repetir y decidir si el 301 conservó la señal. Si una URL
   clásica tenía impresiones y la nueva no las recupera, se investiga el mapeo.
4. **Si se relanza el español:** comparar `/es/` y `/leer/` contra esta base
   antes de decidir el 301 definitivo.
5. **Registro:** cada lectura se anota con fecha, fuente y ventana; no se
   compara un periodo de 7 días con uno de 30.

## Pendiente

- Inventario completo de `/leer/` y `/videoclip/` con su estado (200 o 302).
- Lectura de 90 días de GSC para las URLs clásicas con más impresiones.
- `/es/` ya responde 301 a `/`; la decisión está en
  [03-idioma-espanol.md](03-idioma-espanol.md).
