# MCP local de AdSense (`sbs-adsense`)

> **Estado:** Operativo — autorizado con OAuth propio y validado con datos reales (2026-12-28)
> **Última actualización:** 2026-12-28
> **Responsable:** analítica / desarrollo

## Contexto

La cuenta de AdSense `pub-1429265610923949` es **multisitio**: incluye
`noreste.com.mx`, `odm.com.mx`, `omexvip.com.mx`, `storiesbehindsongs.com`,
`venta.odm.com.mx` y `viajabus.com.mx`, entre otros. Cualquier consulta sin
filtro de dominio devuelve totales de toda la cuenta y **no** sirve para
decisiones de este proyecto.

Este repositorio tiene su propio MCP local de AdSense, `sbs-adsense`:
servidor por stdio, cliente HTTP de solo lectura, reglas de aislamiento
implementadas y probadas, **autorizado con OAuth propio y validado con datos
reales el 2026-12-28** (cuenta `pub-1429265610923949`, dominio aislado
`storiesbehindsongs.com`). Ver «Validación con datos reales» abajo.

La AdSense Management API v2 **no admite service accounts**. Se usa OAuth de
usuario (Desktop app) con scope
`https://www.googleapis.com/auth/adsense.readonly`.

## Arquitectura

```text
OpenCode (opencode.jsonc del repo)
  └── mcp.servers.sbs-adsense (protocol: "legacy")
        └── ./scripts/adsense-mcp.sh
              └── node scripts/adsense-mcp.mjs (stdio JSON-RPC 2.0, MCP 2024-11-05)
                    ├── lee el .env del repo (o ADSENSE_ENV_FILE)
                    └── refresh token OAuth en ~/.config/gcloud/sbs-adsense-oauth.json (0600)
```

- Sin dependencias npm nuevas: Node ESM + módulos nativos (`node:fs`,
  `node:readline`, `node:http`, `node:crypto`, `node:child_process`).
- Todas las llamadas a la **AdSense Management API** son HTTP `GET`
  (`accounts`, `reports:generate`, `adclients`, `adunits`, `policyIssues`,
  `alerts`, `sites`). El único `POST` es el refresh del token OAuth contra
  `oauth2.googleapis.com/token`, necesario para obtener el `access_token` en
  memoria (no se persiste).

### Archivos

| Archivo | Rol |
| --- | --- |
| `scripts/adsense-mcp.sh` | Lanzador ejecutable; ejecuta `node scripts/adsense-mcp.mjs`. |
| `scripts/adsense-mcp.mjs` | Servidor MCP por stdio; `serverInfo.name = "sbs-adsense"`. Herramientas de solo lectura. |
| `scripts/adsense-common.mjs` | Lectura de `.env`, configuración, OAuth en memoria, cliente HTTP GET, normalización de reportes y aislamiento de dominio. |
| `scripts/adsense-oauth.mjs` | Autorización única Desktop app con PKCE S256 + loopback `127.0.0.1`; guarda refresh token `0600` y verifica `accounts`. |
| `scripts/adsense-mcp.test.mjs` | Pruebas con `node:test` y `node:assert`; sin red ni token. |
| `opencode.jsonc` | Declara `sbs-adsense` con `command: ["./scripts/adsense-mcp.sh"]` y `protocol: "legacy"`. |
| `docs/medicion/10-mcp-adsense.md` | Este documento. |

### Variables de `.env`

Ver `.env.example` (bloque «Google AdSense Management API — MCP local de solo
lectura»):

| Variable | Valor / uso |
| --- | --- |
| `ADSENSE_OAUTH_CLIENT_ID` | Client ID del OAuth Client **Desktop app** (secreto, solo en `.env`). |
| `ADSENSE_OAUTH_CLIENT_SECRET` | Client secret de ese cliente (secreto, solo en `.env`). |
| `ADSENSE_ACCOUNT_ID` | `pub-1429265610923949` (cuenta multisitio). |
| `ADSENSE_REFRESH_TOKEN_PATH` | `~/.config/gcloud/sbs-adsense-oauth.json` (token propio de este proyecto, fuera del repo). |
| `ADSENSE_CURRENCY_CODE` | `MXN`. |
| `ADSENSE_LANGUAGE_CODE` | `es`. |
| `ADSENSE_REPORTING_TIME_ZONE` | `ACCOUNT_TIME_ZONE` (`America/Mexico_City` en la cuenta). |
| `ADSENSE_SITE_DOMAIN` | `storiesbehindsongs.com` (dominio único permitido en reportes). |

`ADSENSE_ENV_FILE` es opcional y solo se usa para apuntar a otro `.env`; por
defecto el servidor lee `<repo>/.env`.

> El refresh token debe ser **propio de este proyecto**
> (`~/.config/gcloud/sbs-adsense-oauth.json`). No se reutiliza
> `~/.config/gcloud/viajabus-adsense-oauth.json` ni ningún otro token de otro
> proyecto. El archivo de token no se crea en esta fase.

## Regla de aislamiento de dominio (obligatoria)

- Constante de proyecto: `SITE_DOMAIN = "storiesbehindsongs.com"`,
  configurable con `ADSENSE_SITE_DOMAIN`.
- `run_report` **inyecta siempre** `DOMAIN_NAME==storiesbehindsongs.com` si el
  llamador no lo incluye y devuelve `domain_filter_injected: true` /
  `site_domain` en el resultado.
- Rechaza con error claro (`Aislamiento de dominio: ...`) cualquier filtro que
  apunte a otro dominio de la cuenta, p. ej. `DOMAIN_NAME==viajabus.com.mx`,
  `OWNED_SITE_DOMAIN_NAME==omexvip.com.mx` o `PAGE_URL=@viajabus.com.mx/...`.
  También bloquea dominios ajenos detectados dentro de cualquier otro filtro.
- `allow_other_domains=true` es el único escape, **desactivado por defecto**
  (solo booleano `true` explícito; una cadena `"true"` no lo activa). Está
  documentado en la descripción de la herramienta como diagnóstico y **no debe
  usarse para reportes de storiesbehindsongs.com**.
- `list_sites`, `list_accounts`, `list_alerts`, `list_policy_issues` y
  `list_ad_units` devuelven metadatos de la cuenta y pueden incluir otros
  dominios; **las métricas de rendimiento solo se leen con `run_report`**
  filtrado por el dominio del sitio.

### Slots del sitio (solo referencia para descripciones y ejemplos)

| Slot | Ad unit ID |
| --- | --- |
| in-article | `9211855669` |
| sidebar | `1528336569` |
| home | `8318758587` |
| in-feed | `6343236479` |
| multiplex | `7533649128` |

Los nombres reales de las unidades se validaron con `list_ad_units` el
2026-12-28 (ver «Validación con datos reales»); no se hardcodean filtros por
unidad. Cualquier `AD_UNIT_NAME` debe combinarse con el filtro de dominio que
el servidor inyecta.

## Herramientas expuestas

| Herramienta | Uso |
| --- | --- |
| `list_accounts` | Cuentas accesibles al token OAuth, zona horaria, estado y cuenta configurada. Solo lectura. |
| `run_report` | Reporte ad hoc (`accounts.reports.generate`) con aislamiento de dominio obligatorio. Devuelve filas, totales, promedios y warnings. |
| `list_ad_units` | Ad clients y unidades (`AD_UNIT_NAME` / ID) para mapear a los slots del sitio. Metadato de cuenta. |
| `list_policy_issues` | Incidencias del Centro de Políticas. Metadato de cuenta. |
| `list_alerts` | Alertas de la cuenta. Metadato de cuenta. |
| `list_sites` | Sitios verificados y su estado. Metadato de cuenta; puede incluir otros dominios. |

Todas las herramientas son de lectura; no existe ninguna operación de escritura
ni de cambio de configuración, unidades o campañas.

### Ejemplos de `run_report`

Serie diaria (el servidor agrega `DOMAIN_NAME==storiesbehindsongs.com`):

```json
{
  "start_date": "2026-12-21",
  "end_date": "2026-12-27",
  "dimensions": ["DATE"],
  "metrics": ["PAGE_VIEWS", "AD_REQUESTS", "MATCHED_AD_REQUESTS", "IMPRESSIONS", "CLICKS", "ESTIMATED_EARNINGS"]
}
```

Por unidad del sitio (el nombre real se obtiene con `list_ad_units`; el filtro
de dominio se sigue inyectando):

```json
{
  "start_date": "2026-12-21",
  "end_date": "2026-12-27",
  "dimensions": ["AD_UNIT_NAME"],
  "metrics": ["IMPRESSIONS", "CLICKS", "ESTIMATED_EARNINGS", "AD_REQUESTS"],
  "filters": ["AD_UNIT_NAME==<nombre-de-la-unidad-in-article>"],
  "order_by": ["-IMPRESSIONS"]
}
```

Por país y plataforma:

```json
{
  "start_date": "2026-12-21",
  "end_date": "2026-12-27",
  "dimensions": ["COUNTRY_NAME", "PLATFORM_TYPE_CODE"],
  "metrics": ["IMPRESSIONS", "CLICKS", "ESTIMATED_EARNINGS"]
}
```

Reglas de lectura que deben respetarse al usar los datos:

- `ESTIMATED_EARNINGS` es exacto hasta ayer y **estimado para días recientes**;
  no presentarlo como definitivo y no conciliarlo con el panel sin advertirlo.
- Zona horaria `America/Mexico_City` (`ACCOUNT_TIME_ZONE`) y moneda `MXN`.
- Si un día no aparece, tratarlo como 0 solo tras verificar que el rango lo
  cubría.
- No calcular RPM/EPMV como KPI con menos de 30 días y menos de 50 clics; con
  muestras chicas son porcentajes descriptivos.
- No confiar en `PAGE_URL` para atribuir por página (suele devolver pocas o
  cero filas); usar `AD_UNIT_NAME` y el mapeo de unidades. `OWNED_SITE_DOMAIN_NAME`
  solo debe usarse con la dimensión `DATE`.
- **No mezclar cifras de AdSense con GA4 ni Search Console** en la misma tabla
  ni asumir que cuadran: AdSense no tiene el gate de consentimiento de GA4,
  GSC usa hora del Pacífico y tiene retraso de 2–3 días, y el vínculo GA4↔GSC
  solo sirve para hipótesis, no para cifras.

## Pasos de autorización (completados el 2026-12-28)

1. **Proyecto GCP:** habilitar **AdSense Management API**
   (`https://console.cloud.google.com/apis/library/adsense.googleapis.com`).
2. **Pantalla de consentimiento OAuth:** añadir el scope
   `https://www.googleapis.com/auth/adsense.readonly`. Si la app queda en
   Testing/External, Google puede caducar el refresh token a los ~7 días; para
   uso continuo hay que publicarla o reautorizar.
3. **Credenciales → Crear ID de cliente OAuth → tipo Desktop app.** No hace
   falta registrar redirect URI: el flujo usa loopback `127.0.0.1:<puerto>`.
4. Pegar `ADSENSE_OAUTH_CLIENT_ID` y `ADSENSE_OAUTH_CLIENT_SECRET` en `.env`
   (nunca en documentos, chat ni repo).
5. Ejecutar una vez:
   ```sh
   npm run adsense:auth
   ```
   Abre la URL de consentimiento, recibe el callback y guarda el refresh token
   en `ADSENSE_REFRESH_TOKEN_PATH` con permisos `0600`. Después verifica
   listando cuentas.
6. Reiniciar OpenCode (el servidor ya está declarado en `opencode.jsonc`) y
   comprobar:
   ```sh
   opencode mcp list   # debe mostrar ✓ sbs-adsense connected
   ```
7. **Validar con datos reales (solo lectura):**
   - `sbs-adsense.list_sites`: confirmar que `storiesbehindsongs.com` aparece
     verificado con el nombre exacto que devuelva la API.
   - `sbs-adsense.list_ad_units`: obtener los nombres reales de las unidades y
     confirmar el mapeo con los slots del sitio.
   - `sbs-adsense.run_report` de prueba con `DATE` y rango conocido: comprobar
     que aparecen `site_domain`, `domain_filter_injected`, que las cifras son
     solo del dominio y que no salen totales de la cuenta.

## Verificación y smoke test

Pruebas unitarias sin red ni token:

```sh
npm run adsense:test
```

Resultado del 2026-12-28: **12/12 pruebas pasan** (parseo de `.env`,
resolución de configuración y `SITE_DOMAIN`, inyección del filtro de dominio,
rechazo de dominios ajenos, `allow_other_domains` explícito, fechas/métricas,
normalización de reportes, `initialize`, `tools/list` y error de validación de
`tools/call` sin tocar red ni token).

Smoke test por stdio sin token:

```sh
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"smoke","version":"1"}}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
| ./scripts/adsense-mcp.sh
```

Resultado del 2026-12-28: responde `initialize` con
`protocolVersion: "2024-11-05"` y `serverInfo.name: "sbs-adsense"`, y
`tools/list` con las 6 herramientas de solo lectura. (Smoke test sin token,
previo a la autorización; las llamadas reales se validaron después.)

## Validación con datos reales (2026-12-28)

- **`list_accounts`:** cuenta `pub-1429265610923949` («UNIFORMES CAZANDRA»),
  zona `America/Mexico_City`, estado `READY`.
- **`list_sites`:** 6 sitios en la cuenta; `storiesbehindsongs.com` aparece
  `READY` (junto a otros dominios de la cuenta multisitio).
- **`list_ad_units`:** 26 unidades en la cuenta; las 5 del sitio y su nombre
  real en AdSense:

  | Slot del sitio | ID | `AD_UNIT_NAME` real | Tipo / tamaño |
  | --- | --- | --- | --- |
  | in-article | `9211855669` | `in-article-sbs` | ARTICLE / 1x3 |
  | sidebar | `1528336569` | `Multiplex Vertical` | MATCHED_CONTENT / 320x800 |
  | home | `8318758587` | `Display Vertical` | DISPLAY / 1x3 |
  | in-feed | `6343236479` | `in-feed-sbs` | FEED / 1x3 |
  | multiplex | `7533649128` | `multiplex-sbs` | MATCHED_CONTENT / 1x3 |

- **`run_report` (21–27 dic, `DOMAIN_NAME==storiesbehindsongs.com`):**
  `domain_isolated: true`, `domain_filter_injected: true`; 7 filas diarias
  (21 a 27 dic) y totales solo del dominio: **121 páginas vistas, 267
  solicitudes, 72 coincidentes (26,97 %), 68 impresiones, 0 clics, MXN 0,74,
  visibilidad 74,63 %**. La visibilidad se lee con
  `ACTIVE_VIEW_VIEWABILITY`; la cobertura con `AD_REQUESTS_COVERAGE`.
- **`run_report` por `AD_UNIT_NAME`:** cuatro unidades con filas
  (`in-article-sbs`, `Display Vertical`, `multiplex-sbs`, `in-feed-sbs`);
  `Multiplex Vertical` (`1528336569`) no devolvió filas en la ventana. El
  desglose completo está en
  [`04-adsense-ga4-y-trafico-interno.md`](04-adsense-ga4-y-trafico-interno.md).
- El MCP ya es la fuente para `requests`/`matched`/impresiones/clics/ingreso/
  visibilidad por sitio y por unidad; la UI de AdSense deja de ser necesaria
  para esa lectura.

## Limitaciones y estado

- **OAuth en Testing:** el refresh token puede caducar (~7 días) si la app
  OAuth sigue en Testing; si una llamada falla, repetir `npm run adsense:auth`.
- **Cuenta multisitio:** el aislamiento se aplica en `run_report`; las
  herramientas de metadatos (`list_sites`, `list_ad_units`, etc.) devuelven
  información de la cuenta y pueden listar otros dominios. Nunca usar sus
  totales como métricas del proyecto.
- **Muestra:** el volumen de AdSense del sitio es bajo; RPM/EPMV y CTR de
  anuncios son descriptivos hasta tener ≥30 días y ≥50 clics.
- **Conciliación con GA4:** el MCP de AdSense (fuente publisher) y el vínculo
  AdSense–GA4 no dan las mismas cifras: en 21–27 dic el MCP da 68 impresiones y
  MXN 0,74 frente a 47 impresiones y MXN 0,6044 del vínculo GA4 (que tiene el
  gate de consentimiento). No se mezclan ni se fuerzan a cuadrar; `requests`/
  `matched`/visibilidad solo existen en el MCP de AdSense.
- **Secretos:** no se incluyen credenciales, tokens ni valores de `.env` en el
  repo, tests, logs ni documentación.

## Archivos relacionados

- [`02-mcp-y-credenciales.md`](02-mcp-y-credenciales.md): inventario de MCPs y
  credenciales del proyecto.
- [`04-adsense-ga4-y-trafico-interno.md`](04-adsense-ga4-y-trafico-interno.md):
  lectura actual de AdSense vía GA4 y reglas de tráfico interno.
- `opencode.jsonc`: declaración de `sbs-adsense` con `protocol: "legacy"`.
- `.env.example`: bloque de variables del MCP de AdSense.
