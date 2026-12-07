# Runbook: activar y verificar la medición

> **Estado:** Vigente
> **Última actualización:** 2026-12-02
> **Responsable:** desarrollo

## Cuándo usar esto

- Al desplegar el sitio nuevo por primera vez con medición.
- Al rotar credenciales o cambiar de propiedad de GA4/GSC.
- Cuando GA4, Search Console o AdSense dejan de recibir datos.

## 1. Variables de entorno

Copiar `.env.example` a `.env` en local y completar:

```bash
NEXT_PUBLIC_SITE_URL=https://storiesbehindsongs.com
DATABASE_URL=postgresql://...
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
GA4_PROPERTY_ID=000000000
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-1429265610923949
NEXT_PUBLIC_ADSENSE_SLOT_HOME=...
NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE=...
NEXT_PUBLIC_ADSENSE_SLOT_IN_FEED=...
NEXT_PUBLIC_ADSENSE_IN_FEED_LAYOUT_KEY=...
NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX=...
# NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR=...  # reservado, no se renderiza
NEXT_PUBLIC_ADSENSE_NPA=true   # opcional: fuerza anuncios no personalizados
```

En Railway, cargar las mismas variables en el servicio
`next-storiesbehindsongs-web` (Variables > Raw Editor). Las `NEXT_PUBLIC_*` se
inyectan en el build: **hay que redeployar** después de cambiarlas.

## 2. Verificación local

```bash
npm run build
npm run start
```

Comprobar:

| Recurso | Resultado esperado |
| --- | --- |
| `http://localhost:3000/ads.txt` | `google.com, pub-1429265610923949, DIRECT, f08c47fec0942fa0` |
| `http://localhost:3000/robots.txt` | `Sitemap: https://storiesbehindsongs.com/sitemap.xml` y `Disallow: /search/` |
| `http://localhost:3000/sitemap.xml` | Home, 8 bandas, 51 tags, 75 historias y 75 videos |
| HTML del home | `<script src="https://pagead2.googlesyndication.com/...">` y `gtag/js?id=G-...` |
| Bloque de anuncio | `<ins class="adsbygoogle" data-ad-slot="...">` en home y artículo |

Si falta el script de AdSense, revisar que `NEXT_PUBLIC_ADSENSE_CLIENT` esté
definido **antes del build**.

## 3. Verificación en producción

1. Abrir `https://storiesbehindsongs.com/ads.txt` y confirmar HTTP 200 sin
   redirección.
2. Abrir `https://storiesbehindsongs.com/robots.txt` y el sitemap.
3. En GA4 > Tiempo real, navegar el sitio y confirmar `page_view`.
4. En AdSense > Anuncios, confirmar que los bloques aparecen como «Activos».
5. En Search Console > Sitemaps, enviar `https://storiesbehindsongs.com/sitemap.xml`
   y retirar los cuatro legacy (ver `05-indices-y-capa-ia.md`).
6. Pedir indexación de las URLs nuevas desde Inspección de URL.
7. Rendimiento: `npm run perf:audit` (móvil simulado, mediana de 3). Falla si
   la ficha o el home superan el presupuesto de la SPEC 22.
8. Fachada de YouTube:
   `curl -s <ficha sin iframe heredado> | grep -cE 'youtube(-nocookie)?\.com/embed'`
   debe dar 0 en el HTML inicial. Hoy 23 de 75 fichas conservan un `<iframe>`
   dentro de `body_html`; para esas el criterio no aplica hasta reaplicar su
   contenido. Al hacer clic en la miniatura, el iframe aparece y GA4 registra
   `video_play`.

## 4. Verificación de MCPs

```bash
# Search Console: debe listar https://storiesbehindsongs.com/
# (desde OpenCode, herramienta list_sites)

# GA4: informe de 28 días sobre la propiedad 443516093
# (desde OpenCode, herramienta run_report; reiniciar si no aparece)

# Railway
railway status
```

Si Search Console no lista `https://storiesbehindsongs.com/`, la cuenta de
servicio perdió el acceso o la credencial no es la correcta.

Si GA4 devuelve `403`, revisar que `GA4_PROPERTY_ID` sea `443516093` (propiedad)
y no `8205413700` (flujo).

## 5. Problemas comunes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| No hay `gtag` en el HTML | Variable ausente en el build | Definir `NEXT_PUBLIC_GA_MEASUREMENT_ID` y redeployar |
| GA4 recibe datos de otro sitio | ID de medición equivocado | Revisar el flujo de datos en GA4 |
| AdSense muestra espacios vacíos | Slot inválido o anuncios no aprobados | Revisar el bloque en AdSense; el componente no renderiza sin slot |
| `ads.txt` da 404 | El archivo no se desplegó | Confirmar `public/ads.txt` en el build |
| Sitemap vacío o incompleto | Error de base de datos en build | Revisar `DATABASE_URL` y logs de Railway |
| Build falla con `ENOTFOUND postgres.railway.internal` | El build de Railway no resuelve DNS privado | Usar el endpoint público del proxy TCP en `DATABASE_URL` (hoy `acela.proxy.rlwy.net:20701`) |
| MCP de GA4 no arranca | Ruta de credenciales o permisos | Revisar `~/.config/gcloud/sbs-ga-mcp.json` y el acceso a la propiedad |
| MCP de GSC no ve la propiedad | Cuenta de servicio sin acceso | Agregarla en Search Console |

## 6. Reversión

La medición no bloquea el sitio:

- Sin `NEXT_PUBLIC_GA_MEASUREMENT_ID`, no se carga GA4.
- Sin `NEXT_PUBLIC_ADSENSE_CLIENT`, no se carga AdSense.
- Sin slots, no se renderizan bloques.
- `sitemap.xml` y `robots.txt` dependen de la base; si la base falla, el build
  falla antes de publicar.

Para apagar AdSense sin tocar código: eliminar `NEXT_PUBLIC_ADSENSE_CLIENT` del
entorno y redeployar.

## 7. Después de activar

1. Esperar 48 h y confirmar datos en GA4 y GSC.
2. Fijar la fecha de corte de la línea base (28 días completos).
3. Registrar en `docs/estrategia/00-objetivos-y-kpis.md`.
4. Revisar los eventos de la taxonomía y activar la medición mejorada.
