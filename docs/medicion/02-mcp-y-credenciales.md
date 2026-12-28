# MCPs y credenciales

> **Estado:** Vigente
> **Última actualización:** 2026-12-28
> **Responsable:** desarrollo / analítica

## Contexto

Los agentes consultan datos reales a través de servidores MCP. Cada servidor
necesita credenciales propias y permisos explícitos sobre la cuenta correcta.
Reutilizar credenciales de otro proyecto (viajabus, craftiv) funciona hasta que
alguien consulta la propiedad equivocada y toma una decisión con datos ajenos.
Por eso este proyecto tiene un proyecto de Google Cloud y cuentas de servicio
separadas.

## Inventario de MCPs (2026-12-28)

Cuatro servidores de medición están activos y se cargan **solo en este
proyecto**, incluido `sbs-adsense` (autorizado y validado con datos reales el
2026-12-28). El resto vive en la configuración global y no se consulta desde
este repo.

| Servidor | Ámbito | Datos que expone | Credencial | Estado |
| --- | --- | --- | --- | --- |
| `sbs-google-analytics` | Proyecto | GA4 `443516093` + métricas de AdSense por el vínculo | `~/.config/gcloud/sbs-ga-mcp.json` | Activo |
| `sbs-search-console` | Proyecto | GSC `https://storiesbehindsongs.com/` | `~/.config/gcloud/sbs-gsc-mcp.json` | Activo |
| `sbs-youtube-analytics` | Proyecto | YouTube Analytics/Data de `stories` (EN) y `what-a-show` (ES) | Tokens OAuth en `~/.config/gcloud/youtube/` | Activo |
| `sbs-adsense` | Proyecto | AdSense Management API v2 (solo lectura), aislado a `storiesbehindsongs.com` en `run_report` | OAuth de usuario (Desktop app); token en `~/.config/gcloud/sbs-adsense-oauth.json` | Activo (validado 2026-12-28) |
| `railway` | Global | Deploys, logs y variables | `railway login` | Activo |
| `google-search-console-viajabus` | Global | Propiedad de viajabus | `~/.config/gcloud/viajabus-gsc-mcp.json` | No se consulta |
| `google-ads` | Global | Campañas pagadas | `~/.config/gcloud/sbs-ads-mcp.json` | Deshabilitado |

La separación por ámbito es la garantía: abrir otro repo no expone la propiedad
de storiesbehindsongs.com, y este repo no puede leer viajabus ni craftiv.

## Proyectos de Google Cloud

| Proyecto | Uso |
| --- | --- |
| `sbs-analytics-mcp` | Cuentas de servicio de GA4 y Search Console |
| `stories-behind-the-songs` (`251475121036`) | Cliente OAuth del canal EN |
| `what-a-show-517016` (`851869933230`) | Cliente OAuth del canal ES |

En `sbs-analytics-mcp` están habilitadas `searchconsole.googleapis.com`,
`analyticsadmin.googleapis.com` y `analyticsdata.googleapis.com`. Los dos
proyectos de YouTube tienen `youtube.googleapis.com` y
`youtubeanalytics.googleapis.com`.

## Cuentas de servicio

| Uso | Correo | Archivo de credenciales |
| --- | --- | --- |
| Search Console | `sbs-gsc@sbs-analytics-mcp.iam.gserviceaccount.com` | `~/.config/gcloud/sbs-gsc-mcp.json` |
| Google Analytics 4 | `sbs-ga@sbs-analytics-mcp.iam.gserviceaccount.com` | `~/.config/gcloud/sbs-ga-mcp.json` |
| Google Ads (pausado) | Por crear cuando exista cuenta | `~/.config/gcloud/sbs-ads-mcp.json` |

Los archivos tienen permisos `600`. Nunca se copian al repositorio ni se pegan
en documentos. Si se filtran, se revocan desde IAM y se genera una llave nueva.

## Estado verificado (2026-12-02)

| Dato | Valor | Verificación |
| --- | --- | --- |
| Cuenta GA4 | `accounts/315894079` — Stories Behind The Songs | `get_account_summaries` |
| Propiedad GA4 | `properties/443516093` | Reporte de 28 días con datos |
| Flujo web | `properties/443516093/dataStreams/8205413700` | `measurementId` = `G-G0V37QYLQG` |
| URL del flujo | `https://storiesbehindsongs.com/` | Admin API |
| Propiedad GSC | `https://storiesbehindsongs.com/` | `list_sites`, permiso `siteFullUser` |
| Publisher AdSense | `pub-1429265610923949` | `.env`, `ads.txt` y script coinciden |
| MCP Ads | Deshabilitado (`enabled: false`) | `opencode.jsonc` |
| Variables en Railway | Alineadas con `.env` (incluye los 4 slots de AdSense y el layout key) | `list-variables` |
| MCPs de medición | 4 servidores activos por proyecto (GA4, GSC, YouTube y `sbs-adsense`) | `opencode mcp list` |

**Corrección importante:** `8205413700` es el **ID del flujo de datos**, no el de
la propiedad. `GA4_PROPERTY_ID` debe ser `443516093`. Usar el ID del flujo
devuelve `403 PermissionDenied`.

**Railway tenía valores de ejemplo** (`G-XXXXXXXXXX`, `000000000`,
`sc-domain:...`). Se corrigieron el 2026-12-02 con `--skip-deploys` para no
publicar el código anterior. El siguiente despliegue del código nuevo usará los
valores correctos.

No hay duplicados: la cuenta GA4 tiene una sola propiedad y un solo flujo; GSC
tiene una sola propiedad; cada MCP usa una ruta de credenciales distinta.

## Permisos otorgados (verificados)

### Search Console

La cuenta `sbs-gsc@sbs-analytics-mcp.iam.gserviceaccount.com` figura con permiso
`siteFullUser` en la propiedad `https://storiesbehindsongs.com/`. No requiere
acción adicional.

### Google Analytics 4

La cuenta `sbs-ga@sbs-analytics-mcp.iam.gserviceaccount.com` tiene acceso de
lectura a la cuenta `accounts/315894079` y a su propiedad `443516093`
(`can_edit: false`). No requiere acción adicional.

### Google Ads

Pendiente. Requiere cuenta activa, developer token y credenciales OAuth con
scope `adwords`.

## Configuración de OpenCode

Los servidores de este sitio se cargan **solo en este proyecto**, desde
`opencode.jsonc` en la raíz del repositorio. Antes vivían en el archivo global,
así que cualquier proyecto abierto en la máquina podía consultar la propiedad
de storiesbehindsongs.com.

Configuración global (`~/.config/opencode/opencode.jsonc`): `railway`, `context7`,
`mercadopago` y el servidor de viajabus. Ya **no** contiene GA4 ni Search Console
de este sitio.

Configuración del proyecto (`next-storiesbehindsongs-web/opencode.jsonc`):

| Servidor | Estado | Comando | Credencial |
| --- | --- | --- | --- |
| `sbs-google-analytics` | Activo | `~/.local/bin/analytics-mcp` | `~/.config/gcloud/sbs-ga-mcp.json` |
| `sbs-search-console` | Activo | `~/.local/bin/gsc-mcp` | `~/.config/gcloud/sbs-gsc-mcp.json` |
| `sbs-youtube-analytics` | Activo | `~/.local/bin/yt-analytics-mcp` | Tokens OAuth en `~/.config/gcloud/youtube/` |
| `sbs-adsense` | Activo (validado 2026-12-28) | `./scripts/adsense-mcp.sh` | OAuth de usuario; `~/.config/gcloud/sbs-adsense-oauth.json` |

El prefijo `sbs-` evita colisiones con servidores de otros proyectos y deja
claro el dueño del dato en la interfaz. El `opencode.jsonc` del repo solo
contiene rutas y IDs públicos; ninguna llave se commitea.

### Verificación (2026-12-07)

| Dato | Resultado | Herramienta |
| --- | --- | --- |
| Cuentas GA4 visibles | 1 (`accounts/315894079`) | `sbs-google-analytics.get_account_summaries` |
| Propiedades GA4 visibles | 1 (`properties/443516093`) | idem |
| Propiedades GSC visibles | 1 (`https://storiesbehindsongs.com/`) | `sbs-search-console.list_sites` |
| Permiso GSC | `siteFullUser` | idem |
| Métricas AdSense vía GA4 | `publisherAdImpressions` = 23, `publisherAdClicks` = 0, `totalAdRevenue` = MXN 0,410949 (2026-12-02 → 2026-12-06) | `sbs-google-analytics.run_report` |
| Canales de YouTube | `stories` (EN, US) y `what-a-show` (ES, MX), con tokens válidos | `sbs-youtube-analytics.list_channels` |
| Propiedades de viajabus | Siguen en el servidor global `google-search-console-viajabus`; este repo no las consulta | `opencode mcp list` |

Después de cambiar `opencode.jsonc` hay que reiniciar OpenCode para que el
catálogo de herramientas se regenere con los nombres nuevos. El servidor de
Analytics ya quedó validado en la sesión con `get_account_summaries` y
`sbs-search-console` con `list_sites`.

### YouTube Analytics

YouTube no permite cuentas de servicio para Analytics: cada canal exige el
consentimiento del dueño y devuelve un `refresh_token`. El MCP
`sbs-youtube-analytics` carga los dos canales desde
`~/.config/gcloud/youtube/channels.json` y refresca el `access_token` en
memoria.

| Canal | Proyecto | Token |
| --- | --- | --- |
| `stories` (EN) | `stories-behind-the-songs` | `youtube/stories-behind-the-songs-token.json` |
| `what-a-show` (ES) | `what-a-show-517016` | `youtube/what-a-show-token.json` |

Los dos proyectos tienen la app OAuth en **Testing**: la cuenta dueña del canal
debe estar en **Público → Usuarios de prueba**. Si no, el consentimiento
devuelve `403: access_denied`. Los archivos viven fuera del repo y con permisos
`600`; el detalle operativo está en [03-youtube.md](03-youtube.md).

Railway sigue vinculado al proyecto y al servicio desde la raíz del repo:

```bash
railway link -p 6cc72bd4-5172-49ee-8722-374bc48858cf -e production -s next-storiesbehindsongs-web
```

## Google Ads: qué falta

Google Ads no es AdSense. El MCP de Ads sirve para campañas pagadas, no para
leer ingresos de AdSense. Para activarlo:

1. Confirmar que existe una cuenta de Google Ads activa.
2. Obtener el **developer token** en la interfaz de Google Ads (API Center).
3. Crear credenciales OAuth con scope `https://www.googleapis.com/auth/adwords`.
4. Guardar el JSON como `~/.config/gcloud/sbs-ads-mcp.json`.
5. Definir `GOOGLE_ADS_CUSTOMER_ID` y, si aplica, `GOOGLE_ADS_LOGIN_CUSTOMER_ID`.
6. Cambiar `"enabled": false` a `true` en `opencode.jsonc` y reiniciar OpenCode.

Sin developer token el servidor no arranca. Por eso queda deshabilitado y no
bloquea el resto.

## AdSense

La cuenta `pub-1429265610923949` es **multisitio**; cualquier reporte de este
proyecto debe filtrar `DOMAIN_NAME==storiesbehindsongs.com`. El MCP local
propio `sbs-adsense` está **operativo, autorizado y validado con datos reales**
el 2026-12-28: servidor stdio de solo lectura, OAuth de usuario Desktop app con
scope `https://www.googleapis.com/auth/adsense.readonly` (la API no admite
service accounts), aislamiento de dominio obligatorio en `run_report` y
refresh token propio en `~/.config/gcloud/sbs-adsense-oauth.json` (no se
reutiliza el token de viajabus). Lectura real 21–27 dic: 267 solicitudes / 72
coincidentes / 68 impresiones / 0 clics / MXN 0,74 / 74,63 % visibilidad. El
detalle está en [10-mcp-adsense.md](10-mcp-adsense.md).

Mientras el MCP propio no se valide con datos reales, **la propiedad GA4 sigue
siendo la fuente para lectura rápida**: tiene el vínculo con AdSense y
`sbs-google-analytics` devuelve `publisherAdImpressions`, `publisherAdClicks` y
`totalAdRevenue`. La interfaz de AdSense sigue siendo la vía para visibilidad y
desglose de bloques. No se confunde AdSense con Google Ads.

El detalle de las métricas, su lectura y el filtro de tráfico interno están en
[04-adsense-ga4-y-trafico-interno.md](04-adsense-ga4-y-trafico-interno.md).

## Seguridad

- Los JSON de credenciales viven fuera del repo, en `~/.config/gcloud/`.
- `.gitignore` excluye `.env*`; el repositorio no contiene llaves.
- Las variables `NEXT_PUBLIC_*` son públicas por diseño. Nunca poner secretos
  ahí.
- Rotación: si un agente o un log expone una llave, se revoca en IAM
  (`gcloud iam service-accounts keys delete`) y se genera otra.
- Principio de mínimo privilegio: GSC y GA4 en solo lectura; Ads sin permisos de
  mutación hasta que exista una campaña real.
