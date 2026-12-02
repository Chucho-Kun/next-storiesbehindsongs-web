# MCPs y credenciales

> **Estado:** Vigente
> **Última actualización:** 2026-12-02
> **Responsable:** desarrollo / analítica

## Contexto

Los agentes consultan datos reales a través de servidores MCP. Cada servidor
necesita credenciales propias y permisos explícitos sobre la cuenta correcta.
Reutilizar credenciales de otro proyecto (viajabus, craftiv) funciona hasta que
alguien consulta la propiedad equivocada y toma una decisión con datos ajenos.
Por eso este proyecto tiene un proyecto de Google Cloud y cuentas de servicio
separadas.

## Proyecto de Google Cloud

| Campo | Valor |
| --- | --- |
| Proyecto | `sbs-analytics-mcp` |
| Nombre | Stories Behind Songs Analytics |
| APIs habilitadas | `searchconsole.googleapis.com`, `analyticsadmin.googleapis.com`, `analyticsdata.googleapis.com` |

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
| Variables en Railway | Alineadas con `.env` | Comparación clave por clave |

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

Archivo global: `~/.config/opencode/opencode.jsonc`.

| Servidor | Estado | Comando |
| --- | --- | --- |
| `railway` | Activo | `railway mcp` (reutiliza `railway login`) |
| `google-search-console` | Activo | `~/.local/bin/gsc-mcp` con `sbs-gsc-mcp.json` |
| `google-analytics` | Activo | `~/.local/bin/analytics-mcp` con `sbs-ga-mcp.json` |
| `google-ads` | Pausado | `uvx --from google-ads-mcp==0.0.6 google-ads-mcp` (`enabled: false`) |

Railway además está vinculado al proyecto y al servicio desde la raíz del repo:

```bash
railway link -p 6cc72bd4-5172-49ee-8722-374bc48858cf -e production -s next-storiesbehindsongs-web
```

Después de cambiar `opencode.jsonc` hay que reiniciar OpenCode para que el
catálogo de herramientas se regenere. El servidor de Analytics ya quedó expuesto
y validado en la sesión con `get_account_summaries`, `get_property_details` y
`run_report` (propiedad `443516093`).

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

No existe un MCP oficial de AdSense. Los datos de ingreso se consultan en la
interfaz. Si se necesita automatizar, la vía es la **AdSense Management API**
(requiere OAuth y aprobación de la cuenta) y un servidor MCP propio; no se
confunde con Google Ads.

## Seguridad

- Los JSON de credenciales viven fuera del repo, en `~/.config/gcloud/`.
- `.gitignore` excluye `.env*`; el repositorio no contiene llaves.
- Las variables `NEXT_PUBLIC_*` son públicas por diseño. Nunca poner secretos
  ahí.
- Rotación: si un agente o un log expone una llave, se revoca en IAM
  (`gcloud iam service-accounts keys delete`) y se genera otra.
- Principio de mínimo privilegio: GSC y GA4 en solo lectura; Ads sin permisos de
  mutación hasta que exista una campaña real.
