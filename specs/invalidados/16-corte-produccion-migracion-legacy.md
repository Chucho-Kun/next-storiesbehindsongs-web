# SPEC 16 — Corte a producción y migración de URLs legacy

> **Estado:** Invalidado (2026-12-03)
> **Reemplazado por:** SPEC 17, sección 0 (“Fase 0 — post-migración: 301, verificación y línea base”).
> **Motivo:** el repo ya está hospedado en Railway y el cambio de DNS lo ejecuta Hospedalia, el proveedor anterior. Esta spec describía un corte con Cloudflare, TLS propio y apagado de Plesk que ya no corresponde.
> **NO IMPLEMENTAR.** Se conserva solo como historial de la investigación (Cloudflare proxied, origen Plesk, títulos legacy, `max-image-preview`, About/Contact placeholders).
> **Qué sigue vigente:** el mapa de 301, la verificación, la limpieza de sitemaps en GSC, el filtro de GA4, las correcciones de paridad y la línea base. Todo eso vive ahora en la SPEC 17.

> **Depende de:** SPEC 09, SPEC 14
> **Fecha:** 2026-12-03
> **Objetivo original:** Mover el origen web de `storiesbehindsongs.com` del PHP legacy en Plesk al sitio Next.js en Railway, con Cloudflare como proxy, un mapa de 301 verificado, paridad funcional, monitoreo y rollback ensayado, para tomar una línea base limpia antes de tocar contenido.

## Por qué existe esta spec

El código nuevo responde 200 en `next-storiesbehindsongs-web-production.up.railway.app`, pero **el dominio sigue sirviendo el PHP legacy**. Eso tiene cuatro consecuencias:

1. **Search Console mide el legacy.** Los 22 clics y 1.708 impresiones de noviembre de 2026 salen del PHP. El sitio nuevo no tiene línea base propia.
2. **El legacy tiene URLs vivas que el sitio nuevo no cubre.** Verificado el 2026-12-03:

   | URL legacy | Estado hoy | Señal en GSC (nov 2026) |
   | --- | --- | --- |
   | `/bandas/michael-jackson/` | 200 | 51 impresiones, posición 7,0 |
   | `/bandas/*` | 200 | 7 impresiones, posición 4,4 (Guns N' Roses) |
   | `/es/`, `/en/` | 200 | 7 impresiones cada una |
   | `/videoclip/michael-jackson/we-are-the-world/` | 200 | 96 impresiones, posición 39,4 |
   | `/leer/*` | 200 o 302 a `/index.php` | Sin datos propios |
   | `/banda/nirvana.php` | 200 | 3 impresiones |
   | `/quienes-somos/`, `/aviso-privacidad/` | 200 | 1 impresión |
   | `/sitemaps/*.xml` | 200 | Sitemaps enviados en GSC |
   | `/feed/rss.xml` | 0 URLs | Enlazado como sitemap en GSC |

   Sin 301, esas URLs pasan a 404 y se pierde la señal acumulada.
3. **El host canónico está duplicado.** `www` responde 200 con el legacy y el canonical apunta al apex.
4. **El DNS no es un DNS tradicional.** El dominio está en Cloudflare con el proxy activo (`beth/walt.ns.cloudflare.com`, A en `104.21.86.80` y `172.67.216.234`, TTL 299). El corte es un cambio de **origen**, no de registrador. Capturar los A/AAAA públicos captura IPs de Cloudflare, no el origen de Plesk: un rollback basado en esos registros no devuelve el legacy.

### Por qué el corte va antes del contenido

Hasta que el DNS no apunte a Railway, el sitio nuevo no recibe tráfico orgánico y no se puede medir. Si el contenido se publica el mismo día del corte, cualquier cambio de CTR o posición queda confundido con la migración. Por eso:

- La línea base se toma después del corte, con **28 días completos** y una puerta de estabilización.
- La SPEC 18 no aplica contenido antes de cerrar esa línea base.
- **El corte no es paridad literal.** Viajan con él cambios que ya están en el código o que son correcciones obligatorias:
  - Título nuevo en las 75 historias: `Patience | Guns N Roses` → `Patience by Guns N Roses | Stories Behind Songs`.
  - Twitter cards (`summary_large_image`), autoría visible, `/author/jesus-peralta/`, `Organization` y sitemap nuevo.
  - Pérdida de hreflang `es/en` del legacy.
  - Correcciones que se hacen antes de T0: `max-image-preview:large` y contenido real en `/about/` y `/contact/`.
- Todo eso se documenta como **línea base “sitio nuevo v1”**, no como paridad con el legacy.

## Alcance

**Dentro:**

### 1. Pre-vuelo (T-7 días)

- **Cloudflare:** exportar la zona DNS completa (incluidos los targets de los registros proxied) y las settings relevantes: SSL/TLS mode, Always Use HTTPS, Page Rules, Redirect Rules, cache rules, Bot Fight Mode, “Block AI bots”, WAF y Under Attack. Guardar el export fechado fuera del repo.
- **Origen Plesk:** el origen web es `199.231.163.34` (inferido de los registros `mail` y `ftp`; confirmar en el export de Cloudflare). Se conserva en el runbook para el rollback.
- **Subdominios:** el usuario confirmó el 2026-12-03 que `mail`, `webmail`, `ftp` y `staging` ya no se usan. Plesk se puede apagar 30 días después del corte; hasta entonces se conserva como origen de rollback. Los MX y TXT no se tocan: el correo no depende de Plesk.
- **Backup de PostgreSQL** con `pg_dump` completo, fuera de Railway, y **prueba de restauración** en una base temporal. No se acepta un backup sin restore verificado.
- **Variables en Railway:** `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL=https://storiesbehindsongs.com`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `ALBUM_ADMIN_USER`, `ALBUM_ADMIN_PASSWORD`. **Auto Ads está activo (confirmado por el usuario)**: el script y los anuncios forman parte de la línea base; los slots manuales siguen vacíos.
- **GA4:** crear un filtro de hostname que excluya `*.up.railway.app` y definir tráfico interno **antes** de T0. Sin esto, el QA en Railway contamina la propiedad de producción.
- `drizzle-kit migrate` contra producción; comprobar que no quedan migraciones pendientes.
- **Inventario legacy completo:** crawl del sitio PHP más export de páginas de GSC (paginado, no solo el top 30) más los 7 sitemaps legacy. De ahí sale la lista real de URLs a redirigir, incluidas query strings, paginación, mayúsculas y variantes con/sin slash.
- **Análisis de idioma antes de T0:** producir `docs/estrategia/03-idioma-espanol.md` con GSC por país/idioma e inventario de `/es/`, `/leer/` y `/videoclip/`. La decisión 301 vs relanzar se toma antes del corte, no después.
- **Correcciones de paridad antes de T0:** añadir `max-image-preview:large` y portar el contenido real de `/about/` y `/contact/` desde el legacy (775 y 853 palabras, respectivamente).
- **Registro del título nuevo:** dejar constancia de que el corte cambia el `<title>` de las 75 historias.

### 2. Dominio y TLS con Cloudflare

- Añadir `storiesbehindsongs.com` y `www.storiesbehindsongs.com` como custom domains en Railway.
- Mantener el **proxy de Cloudflare activo** con SSL/TLS en **Full (strict)**. El comportamiento de Railway con proxy es desconocido: se prueba primero en `cut-test` con proxy on; si el certificado no se emite, se pasa a DNS-only solo durante la emisión, se documenta y se vuelve a proxy al terminar.
- Verificar el certificado del **origen** (Railway) y el del **edge** (Cloudflare) antes de retirar el legacy.
- `www` **301 al apex** y `http://` **301 a `https://`**, en una sola capa. Si Cloudflare ya tiene una Redirect Rule para esto, se retira la de Next o la de Cloudflare, pero no se dejan las dos.
- Purgar la caché de Cloudflare después del cambio. Hoy el HTML sale `cf-cache-status: DYNAMIC`, pero hay que confirmar que ninguna Page Rule lo cachee.
- Audit Bot Fight Mode y WAF solo para `Googlebot` y `Bingbot`, que afectan al corte. La auditoría de “Block AI bots” y crawlers de recuperación queda **pendiente** como precondición de la SPEC 17; no bloquea este corte.
- El host `*.up.railway.app` responde con `X-Robots-Tag: noindex`.

### 3. Mapa de 301 explícito

Implementado en `src/lib/legacy-redirects.ts` y consumido por `redirects()` en `next.config.ts`, con `statusCode: 301`, sin comodines globales y verificando un solo salto:

| Origen legacy | Destino |
| --- | --- |
| `/index.php` | `/` |
| `/en/` | `/` |
| `/en/:path*` | `/:path*` |
| `/es/` | `/` o se mantiene, según `03-idioma-espanol.md` |
| `/es/:path*` | `/` o se mantiene, según `03-idioma-espanol.md` |
| `/bandas/` | `/bands/` |
| `/bandas/:band/` | `/bands/:band/` |
| `/banda/:band.php` | `/bands/:band/` |
| `/leer/:band/:song/` | `/read/:band/:song/` (solo si el slug existe) |
| `/videoclip/:band/:song/` | `/videos/:band/:song/` (solo si el slug existe) |
| `/quienes-somos/` | `/about/` |
| `/aviso-privacidad/` | `/notice-of-privacy/` |
| `/contacto/` | `/contact/` |
| `/sitemaps/:file` | `/sitemap.xml` |
| `/feed/rss.xml` | `/` (la SPEC 17 lo cambia a `/feed.xml` cuando exista) |
| `/plataforma/:path*` | `/` |

Reglas:

- Un 301 solo se declara cuando el destino existe y responde 200. Si el slug no existe, la URL legacy cae a 404; no se redirige en bloque al home.
- No se redirige `/read/` ni `/videos/`: ya comparten estructura con el legacy.
- Las query strings se conservan; la paginación no se colapsa al home.
- Se verifica que cada caso sea **un solo salto** (301 directo al destino final), no 301 → 308 → 200.
- `/leer/` y `/videoclip/` no se asumen completos: hay URLs que hoy ya redirigen a `/index.php`. Solo se mapean las que existen.
- `/ads.txt` se sirve desde `public/ads.txt` con el mismo publisher; se verifica 200 y contenido exacto.
- `/sitemap.xml` y `/robots.txt` se sirven desde el código nuevo. `/llms.txt` y `/feed.xml` son de la SPEC 17.

### 4. Verificación automatizada

`scripts/verify-migration.ts` (nuevo) recibe `--base <url>` y comprueba:

- Matriz completa de orígenes legacy → `301` + `Location` esperado, sin seguir redirects y sin cadenas.
- Rutas críticas → `200`: home, `/bands/…`, `/albums/…`, `/read/…`, `/videos/…`, `/author/jesus-peralta/`, `/tags/`, `/sitemap.xml`, `/robots.txt`, `/ads.txt`.
- Canonical correcto en home, una ficha y un álbum.
- `max-image-preview:large` en las fichas.
- `/about/` y `/contact/` con contenido real (no “Content coming soon.”).
- Comportamiento de anuncios esperado: el script de AdSense presente y Auto Ads activo y documentado.
- `/search/`, `/favorites/` y `/admin/` con `noindex`.
- `/admin/albums/` sin credenciales → 401 o 503, nunca 200.
- Un path inventado → 404.
- `www` y `http` redirigen al apex HTTPS.
- Cabeceras de Cloudflare: `server: cloudflare`, `cf-cache-status` coherente y ausencia de bucle TLS.
- Huella del sitio nuevo: `x-nextjs` o el `<title>` nuevo, para descartar HTML legacy cacheado.

El script termina con código ≠ 0 si falla cualquier comprobación. Se ejecuta contra Railway antes de tocar el DNS y contra el dominio después.

### 5. Corte y comunicación

- Ventana: martes o miércoles, 02:00–05:00 `America/Mexico_City`, con disponibilidad para revertir durante 24 h.
- Orden: export de Cloudflare → backup verificado → migraciones → variables → filtro GA4 → `verify-migration --base railway` en verde → cambiar origen en Cloudflare → purgar caché → `verify-migration --base dominio` en verde → monitoreo.
- **AdSense se mantiene con el script cargado y Auto Ads activo**; los slots manuales siguen vacíos. No se cambia el modo de anuncios en el corte.

### 6. Línea base y puerta de estabilización

- **T0** = primer día completo con el dominio sirviendo desde Railway. La ventana son **28 días completos de datos**, que con el retraso de GSC se cierran alrededor de T0 + 31.
- **Puerta de estabilización** para cerrar la línea base:
  - ≥ 90 % de las URLs del sitemap indexadas.
  - Posición media estable durante 7 días consecutivos.
  - Cero 5xx sostenidos y cero 404 legacy no mapeados.
- Si la puerta no se cumple en T0 + 31, la línea base se extiende y la SPEC 18 no empieza.
- **Congelación con excepciones:** no se aplican cambios editoriales, de títulos, de schema ni de enlazado nuevo. Se permiten seguridad, 5xx, enlaces rotos y correcciones de paridad ya previstas; cada excepción se registra con fecha y motivo.
- Se documenta en `docs/estrategia/00-objetivos-y-kpis.md` la fecha de corte y los valores de GSC y GA4 por URL.
- Los cambios que viajan con el corte (títulos, Twitter cards, autoría, `Organization`, sitemap, `max-image-preview`, About/Contact) se registran como parte de la línea base.

### 7. Post-corte y monitoreo

- **Search Console:** enviar el sitemap nuevo, **retirar los 7 sitemaps legacy y el feed** de la lista de sitemaps, inspeccionar las 10 URLs con más impresiones y revisar «Páginas» a los 3, 7 y 14 días. No se usa «Cambio de dirección».
- **GA4:** comprobar tiempo real, `page_view`, el filtro de hostname y la ausencia de etiquetas duplicadas.
- **Cloudflare:** vigilar 5xx, cache status, WAF y bloqueos de bots; revisar que los crawlers permitidos no reciban challenge.
- **Railway:** vigilar 5xx, latencia y reinicios durante 72 h; revisar los 404 más frecuentes.
- **Uptime:** sonda externa al home y a una ficha cada 5 minutos durante 14 días.
- **Core Web Vitals:** Lighthouse móvil al home y a una ficha a las 24 h y a los 7 días.
- **Rollback ensayado:** con el export de Cloudflare, el origen de Plesk y las settings, probar el cambio en un subdominio temporal (`cut-test.storiesbehindsongs.com`, noindex) antes del corte. “Capturar los registros” no es un ensayo.

### 8. Cierre de Plesk y subdominios

- El usuario confirmó que `mail`, `webmail`, `ftp` y `staging` ya no se usan.
- Plesk se conserva encendido **hasta 30 días después del corte** como origen de rollback.
- Al día 30, si no hay incidencias: se apaga Plesk, se eliminan los registros DNS de los subdominios no usados y se conserva el backup de base de datos y el export de Cloudflare.
- Los MX y TXT se mantienen intactos: el correo vive en SpamExperts y no depende de Plesk.
- El usuario ya tiene copia del sitio legacy; no se mantiene un subdominio de respaldo del sitio web.

**Fuera de alcance:**

- Contenido editorial nuevo (las 22 fichas y los 27 álbumes), schema nuevo, `llms.txt`, feed o índices nuevos (SPEC 17 y 18). La paridad de About/Contact sí entra.
- Implementar `/es/` o traducir el sitio. La decisión se toma en el pre-vuelo, pero la implementación va en su propia spec.
- Cambiar el modo de anuncios, CMP o bloques.
- Cambiar la estructura de URLs del sitio nuevo.
- Migrar correo, MX o TXT. Los subdominios no usados solo se eliminan al apagar Plesk.
- Mantener el legacy web en un subdominio o en paralelo.
- Reescribir o corregir el PHP legacy.

## Modelo de datos

No hay cambios de esquema. La única estructura nueva es el mapa de redirecciones:

```ts
type LegacyRedirect = {
  source: string;      // patrón de Next.js, p. ej. "/bandas/:band/"
  destination: string; // destino interno, p. ej. "/bands/:band/"
  statusCode: 301;
};
```

- `src/lib/legacy-redirects.ts` exporta `LEGACY_REDIRECTS` y `legacyRedirectsForNext()`.
- `src/lib/legacy-redirects.test.ts` valida que cada `source` empieza por `/`, que ningún destino apunta a `/api/`, `/admin/` ni `/search/`, y que no hay patrones duplicados.
- `next.config.ts` añade `redirects()` con el mapa y las reglas de host que no cubra Cloudflare.
- No se guarda estado del corte en la base: el export de Cloudflare y el runbook son la fuente operativa.

### Estructura de archivos

```text
src/lib/legacy-redirects.ts           # mapa de 301 y validación
src/lib/legacy-redirects.test.ts      # pruebas del mapa
scripts/verify-migration.ts           # matriz de verificación pre/post corte
docs/operacion/03-corte-produccion.md # runbook con export de Cloudflare y origen Plesk
docs/estrategia/03-idioma-espanol.md  # decisión de idioma antes de T0
```

## Plan de implementación

1. **Export de Cloudflare y origen.** Exportar zona y settings, identificar el origen de Plesk y los subdominios; guardar todo fechado. Verificación: el runbook puede reconstruir el estado actual sin la interfaz de Cloudflare.
2. **Inventario legacy.** Crawl del PHP + export de GSC + sitemaps; producir la lista de URLs y clasificarlas (mapear, 404, mantener). Verificación: cada URL del inventario tiene una decisión.
3. **Análisis de idioma.** Producir `03-idioma-espanol.md` con GSC por país e inventario de `/es/`, `/leer/` y `/videoclip/`. Verificación: recomendación explícita 301 vs relanzar antes de T0.
4. **Correcciones de paridad.** Añadir `max-image-preview:large`; portar About/Contact; documentar el cambio de títulos. Verificación: las fichas emiten la directiva y About/Contact ya no dicen “Content coming soon.”.
5. **Mapa de redirecciones.** Crear `legacy-redirects.ts` y tests; conectar `redirects()`; añadir lo que no cubra Cloudflare. Verificación: `curl -I` local devuelve 301 y `Location` final en un solo salto.
6. **Script de verificación.** Crear `verify-migration.ts` con la matriz completa. Verificación: las rutas nuevas dan 200, las legacy fallan antes del corte y el script devuelve ≠ 0 si se fuerza un fallo.
7. **Runbook y ensayo de rollback.** Crear `03-corte-produccion.md` y probar el cambio en `cut-test.storiesbehindsongs.com` (noindex). Verificación: el rollback del subdominio de prueba devuelve el origen anterior sin tocar el dominio principal.
8. **Backup, migraciones y variables.** `pg_dump`, restore, conteos, migraciones, variables y filtro GA4. Verificación: conteos iguales, `/admin/albums/` 401 (no 503), GA4 excluye Railway.
9. **Custom domain y TLS.** Añadir dominios en Railway y probar primero con proxy on en `cut-test`; si el certificado no se emite, DNS-only durante la emisión y volver a proxy Full (strict). Verificación: edge y origen con TLS válido, sin bucle, y el runbook documenta si hizo falta DNS-only.
10. **Corte.** Cambiar el origen en Cloudflare, purgar caché y ejecutar `verify-migration --base dominio`. Verificación: verde, sin HTML legacy cacheado.
11. **GSC, monitoreo y línea base.** Sitemap nuevo, retirar sitemaps legacy, inspecciones, uptime, 404, Cloudflare y T0. Verificación: puerta de estabilización documentada.
12. **Cierre.** A los 30 días, apagar Plesk, limpiar los registros de subdominios no usados y actualizar `docs/README.md`, `docs/estrategia/01-seo.md`, `docs/operacion/03-corte-produccion.md` y `CLAUDE.md`. Verificación: MX/TXT intactos, backup y export conservados.

## Criterios de aceptación

- [ ] Existe un export fechado de la zona y settings de Cloudflare, con el origen de Plesk identificado.
- [ ] Existe un inventario legacy completo y cada URL tiene decisión (301, mantener o 404).
- [ ] `03-idioma-espanol.md` existe antes de T0 y define 301 vs relanzar.
- [ ] `max-image-preview:large` está en las fichas y `/about/` y `/contact/` tienen contenido real.
- [ ] El corte documenta que los títulos de las 75 historias cambian y que eso forma parte de la línea base.
- [ ] Existe un `pg_dump` completo fuera de Railway y una restauración verificada con los mismos conteos.
- [ ] `drizzle-kit migrate` no reporta migraciones pendientes antes del corte.
- [ ] Cloudflare queda con proxy activo, SSL Full (strict), sin Redirect Rule duplicada y sin cachear HTML.
- [ ] `https://storiesbehindsongs.com/` y `https://www.storiesbehindsongs.com/` sirven el sitio nuevo con TLS válido en edge y origen.
- [ ] `http://` y `www` redirigen 301 al apex en un solo salto, conservando ruta y query.
- [ ] El host `*.up.railway.app` responde con `X-Robots-Tag: noindex`.
- [ ] Todas las reglas del mapa devuelven 301 con el `Location` final, sin cadenas.
- [ ] `/read/…`, `/videos/…`, `/bands/…`, `/albums/…`, `/tags/…` y `/author/jesus-peralta/` responden 200 sin redirección adicional.
- [ ] `/sitemap.xml`, `/robots.txt` y `/ads.txt` responden 200; `ads.txt` conserva `pub-1429265610923949`.
- [ ] Un path inventado devuelve 404, no un 301 al home.
- [ ] `/search/` y `/favorites/` responden con `noindex`; `/admin/albums/` sin credenciales responde 401 o 503.
- [ ] GA4 excluye `*.up.railway.app` antes de T0 y registra `page_view` sin duplicados.
- [ ] AdSense mantiene el script y **Auto Ads activo**; los slots manuales siguen vacíos y el modo está documentado.
- [ ] `scripts/verify-migration.ts` corre contra el dominio después del corte y termina en verde.
- [ ] Search Console tiene el sitemap nuevo, los 7 sitemaps legacy y el feed retirados, y las 10 URLs principales inspeccionadas.
- [ ] Durante 72 h no hay 5xx sostenidos ni 404 legacy no mapeados.
- [ ] La puerta de estabilización se cumple antes de cerrar la línea base: ≥ 90 % indexado, 7 días estable, cero 5xx/404.
- [ ] El rollback se ensayó en `cut-test.storiesbehindsongs.com` y devolvió el origen anterior.
- [ ] El runbook documenta si Railway requirió DNS-only para emitir el certificado y el estado final del proxy.
- [ ] Plesk se apaga a los 30 días, los registros de subdominios no usados se limpian, MX/TXT quedan intactos y el backup se conserva.
- [ ] `docs/operacion/03-corte-produccion.md` registra fecha, hora, responsables, resultado e incidencias.

## Decisiones

- **Sí:** cortar antes del contenido. El dominio debe migrar para que el sitio nuevo reciba tráfico y se pueda atribuir el efecto de los lotes.
- **Sí:** Cloudflare con proxy activo y SSL Full (strict). Se mantiene la protección y el edge; DNS-only solo si Railway lo exige para emitir el certificado.
- **Sí:** export de zona y settings antes del corte. Con proxy, los A públicos son de Cloudflare y no sirven para rollback.
- **Sí:** Plesk se apaga a los 30 días. El usuario confirmó que `mail`, `webmail`, `ftp` y `staging` ya no se usan; antes del apagado se conservan el backup y el export, y se limpian los registros de esos subdominios. MX/TXT no se tocan.
- **Sí:** aceptar el cambio de título como parte de la línea base, pero corregir `max-image-preview` y portar About/Contact antes de T0. No se fuerza paridad literal de títulos: el título nuevo es parte del sitio que se quiere medir.
- **Sí:** mantener el script de AdSense y **Auto Ads activo**, confirmado por el usuario. Los slots manuales siguen vacíos; cambiar el modo de anuncios añadiría un segundo confound y una caída de ingreso.
- **Sí:** decidir el español antes de T0. Un 301 consolida equity de forma permanente; decidir después es decidir tarde.
- **Sí:** 301 explícitos, sin catch-all al home, en un solo salto y conservando query.
- **Sí:** `statusCode: 301` en lugar de 308.
- **Sí:** apex como host canónico.
- **Sí:** backup con restore probado.
- **Sí:** no usar «Cambio de dirección» en GSC.
- **Sí:** ventana nocturna entre semana y 24 h para revertir.
- **Sí:** retirar los sitemaps legacy de GSC al enviar el nuevo.
- **Sí:** apagar Plesk a los 30 días, después del backup y el export, y limpiar los subdominios no usados.
- **No:** tocar contenido editorial nuevo, schema o índices en esta spec.
- **No:** redirigir recursos sueltos del legacy.
- **No:** migrar correo o subdominios.
- **No:** enseñar HTML legacy cacheado después del corte.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El rollback restaura IPs de Cloudflare y no el origen de Plesk | Export de zona + origen identificado + ensayo en subdominio temporal. |
| Cloudflare en “Flexible” provoca bucle con Railway | Full (strict) verificado en edge y origen. |
| El certificado de Railway no se emite con proxy | Probar en `cut-test` con proxy on; si falla, DNS-only durante la emisión y volver a proxy. |
| Una Redirect Rule de Cloudflare duplica o anula la de Next | Una sola capa; auditoría del export. |
| “Block AI bots” o Bot Fight Mode bloquean crawlers permitidos | Auditoría pendiente como precondición de la SPEC 17; no bloquea el corte. |
| Se apaga Plesk y se rompe algún servicio | El usuario confirmó que los subdominios no se usan; MX/TXT no dependen de Plesk y se conservan export y backup. |
| El HTML queda cacheado en Cloudflare | Purga tras el corte y `cf-cache-status` verificado. |
| GA4 se contamina con QA en Railway | Filtro de hostname e internal traffic antes de T0. |
| El título nuevo cambia el CTR y se atribuye a la migración | Se documenta como parte de la línea base; la comparación de la SPEC 18 parte de ahí. |
| `/about/` y `/contact/` publican “Content coming soon.” | Portarlos antes de T0; criterio de aceptación explícito. |
| `max-image-preview` sigue ausente y bajan las previsualizaciones | Directiva añadida y verificada en `verify-migration`. |
| `/leer/` y `/videoclip/` no son un universo homogéneo | Inventario y mapeo solo de URLs existentes. |
| Los sitemaps legacy siguen enviados y reportan errores | Retirarlos de GSC al enviar el nuevo. |
| La línea base se cierra con el sitio aún inestable | Puerta de estabilización: 90 % indexado y 7 días estable. |
| La congelación impide corregir un bug urgente | Excepciones documentadas para seguridad, 5xx y enlaces rotos. |

## Qué **no** entra en esta spec

- Contenido editorial nuevo, schema, `llms.txt`, feed o índices. La paridad de About/Contact sí entra.
- Implementar `/es/` o traducir.
- Cambiar el modo de anuncios, CMP o bloques.
- Cambiar la estructura de URLs del sitio nuevo.
- Migrar correo, MX o TXT. Los subdominios no usados solo se eliminan al apagar Plesk.
- Mantener el legacy web en un subdominio o en paralelo.
- Reescribir o corregir el PHP legacy.
