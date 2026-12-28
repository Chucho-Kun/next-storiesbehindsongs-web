# YouTube Analytics: dos canales, una marca

> **Estado:** Vigente
> **Última actualización:** 2026-12-16
> **Responsable:** analítica / contenido

## Contexto

`storiesbehindsongs.com` está vinculado al tráfico de dos canales de YouTube que
publican el mismo contenido en dos idiomas. El canal inglés alimenta la versión
en inglés del sitio; el canal español, la audiencia hispanohablante. Hasta hoy
los canales se miraban por separado en YouTube Studio y el sitio no tenía forma
de saber cuál de los dos traía visitas.

YouTube Analytics mide **vistas, retención y audiencia del canal**, no clics
hacia el sitio. Por eso hay dos piezas distintas: este documento (canales) y
GA4 (sesiones del sitio). La atribución entre ambos se hace con UTM; sin UTM,
Google entrega el referrer como `https://www.youtube.com/` y se pierde el video
y el canal.

## Canales

| Clave | Canal | Idioma | País | Channel ID | Handle |
| --- | --- | --- | --- | --- | --- |
| `stories` | Stories behind the Songs | `en` | US | `UCn2pVT9umoWZ8pZxUcsbwXA` | `@storiesbehindthesongs` |
| `what-a-show` | What A Show | `es` | MX | `UCAFDrhBcb7pUWpcx8rDWHDw` | `@whatashowmexico` |

| Dato (2026-12-07) | `stories` | `what-a-show` |
| --- | --- | --- |
| Suscriptores | 10.800 | 15.600 |
| Videos publicados | 379 | 710 |
| Vistas totales | 701.603 | 1.997.826 |

El canal español tiene más suscriptores y más videos publicados. Eso explica
parte de la diferencia de audiencia y no es una conclusión de rendimiento por
sí solo.

## Acceso y credenciales

YouTube Analytics **no admite cuentas de servicio**: exige el consentimiento del
dueño del canal. Cada canal tiene su propio cliente OAuth (proyecto de Google
Cloud independiente) y su propio `refresh_token`.

| Canal | Proyecto | Cliente OAuth | Token |
| --- | --- | --- | --- |
| `stories` | `stories-behind-the-songs` (`251475121036`) | `~/.config/gcloud/youtube/stories-behind-the-songs-client.json` | `~/.config/gcloud/youtube/stories-behind-the-songs-token.json` |
| `what-a-show` | `what-a-show-517016` (`851869933230`) | `~/.config/gcloud/youtube/what-a-show-client.json` | `~/.config/gcloud/youtube/what-a-show-token.json` |

- Scopes: `yt-analytics.readonly` y `youtube.readonly`. Solo lectura.
- Los tres archivos (`*-client.json`, `*-token.json` y `channels.json`) viven
  fuera del repositorio y con permisos `600`.
- `.gitignore` bloquea `*.apps.googleusercontent.com.json` y `screenshots/JSON/`
  para que no vuelvan a entrar por accidente.
- Ambos proyectos tienen la app OAuth en modo **Testing**: la cuenta dueña del
  canal debe estar en **Público → Usuarios de prueba**. Si se autoriza otra
  cuenta aparece `Error 403: access_denied`.
- Si un token deja de funcionar (`invalid_grant`), se repite el consentimiento
  con `yt-auth` (ver Operación).
- **Caducidad en Testing:** en modo Testing los `refresh_token` expiran a los
  ~7 días aunque el cliente OAuth siga habilitado. En `stories` el token se
  renueva solo cuando falla; en `what-a-show` la app no se puede publicar
  porque el dominio ya está verificado con la cuenta del canal inglés, así que
  se mantiene en Testing y se reautoriza de forma periódica (ver Operación).

### MCP del proyecto

`opencode.jsonc` declara `sbs-youtube-analytics`, que arranca
`~/.local/bin/yt-analytics-mcp`. El servidor es de solo lectura y expone:

| Herramienta | Qué devuelve |
| --- | --- |
| `list_channels` | Canales configurados, idioma, país, ID, suscriptores, videos y vistas totales. |
| `run_report` | Reporte de YouTube Analytics para un canal: métricas, dimensiones, filtros, orden y límite. |
| `map_videos` | Hasta 50 IDs de video → título, canal y vistas. Sirve para cruzar `pageReferrer` de GA4. |
| `list_videos` | Últimos videos de un canal. Usa el endpoint `search` (100 unidades de cuota por llamada). |

El servidor refresca el `access_token` con el `refresh_token` y lo cachea en
memoria. No escribe nada en Google ni en el repositorio.

## Línea base (2026-11-09 → 2026-12-06)

| Métrica | `stories` (EN) | `what-a-show` (ES) |
| --- | --- | --- |
| Vistas | 29.917 | 33.952 |
| Minutos vistos | 11.247 | 53.250 |
| Duración media por vista | 40 s | 187 s |
| Suscriptores ganados / perdidos | 84 / 19 | 89 / 22 |
| Likes | 745 | 1.012 |
| Comentarios | 14 | 17 |
| Compartidos | 40 | 85 |

La diferencia de retención es el dato más accionable: el canal español retiene
**4,7 veces más minutos por vista**. Puede ser formato (long-form vs Shorts),
tema o edición. Antes de sacar conclusiones hay que separar Shorts de videos
largos.

### Fuentes de tráfico

| Fuente | EN | ES |
| --- | --- | --- |
| Shorts | 15.956 (53 %) | 17.792 (52 %) |
| Videos relacionados | 5.121 | 5.149 |
| Suscriptores | 3.149 | 3.999 |
| Búsqueda de YouTube | 2.938 | 5.010 |
| Playlists | 804 | 414 |
| Otras páginas de YouTube | 604 | 363 |
| Sin enlace / otro | 526 | 314 |
| Página del canal | 310 | — |
| Página de sonido | — | 482 |

Más de la mitad de las vistas de ambos canales vienen de **Shorts**. Los Shorts
no llevan descripción visible ni enlace clicable con la misma facilidad que un
video largo: explican por qué 64.000 vistas no se traducen en visitas al sitio.

### Geografía (top 5 por vistas)

| Puesto | EN | ES |
| --- | --- | --- |
| 1 | US 5.414 | MX 10.049 |
| 2 | MX 3.794 | US 2.681 |
| 3 | BR 2.418 | AR 2.180 |
| 4 | ID 1.403 | BR 1.351 |
| 5 | JP 1.275 | ES 1.312 |

## Sitio web: atribución

Estado al 2026-12-07:

- GA4 registra **2 sesiones** desde `youtube.com / referral` en 28 días.
- El `pageReferrer` es `https://www.youtube.com/`, sin ID de video: el
  navegador recorta el referrer y Google no lo repone.
- Se revisaron 12 videos entre los dos canales (los más vistos de la ventana).
  En esa muestra, casi todos incluyen `storiesbehindsongs.com` en la
  descripción, pero **ninguno usa UTM**. Tres de los revisados ni siquiera
  incluyen el dominio.
- **Revisión de los 30 seleccionados (2026-12-08).** La muestra de 12 no
  representa al formato largo: los más vistos de la ventana son en su mayoría
  Shorts. Sobre la lista de 30 videos largos con artículo único
  ([`../operacion/10-lista-30-videos.md`](../operacion/10-lista-30-videos.md)):
  **28/30 sin el dominio** en la descripción, 1 con el dominio como texto sin
  URL, 1 con URL sin UTM y **0/30 con UTM**. La tarea 0.5 no es corregir tres
  videos: es añadir el enlace etiquetado a 30 descripciones. Los enlaces están
  generados en la lista.
- YouTube Analytics **no reporta clics salientes**, así que no se puede obtener
  esta cifra desde la API de YouTube.

Conclusión: hoy no se puede atribuir una visita al canal ni al video. La única
forma fiable es etiquetar los enlaces de las descripciones:

```text
https://storiesbehindsongs.com/read/{banda}/{cancion}/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content={video_id}
https://storiesbehindsongs.com/read/{banda}/{cancion}/?utm_source=youtube&utm_medium=shorts&utm_campaign=what-a-show-es&utm_content={video_id}
```

Y para el enlace fijo de la portada/links de cada canal:

```text
https://storiesbehindsongs.com/?utm_source=youtube&utm_medium=channel&utm_campaign=stories-en&utm_content=channel-links
https://storiesbehindsongs.com/?utm_source=youtube&utm_medium=channel&utm_campaign=what-a-show-es&utm_content=channel-links
```

- `utm_campaign`: `stories-en` o `what-a-show-es`.
- `utm_medium`: `video`, `shorts` o `channel` según el formato o punto de
  entrada (`channel` solo para la portada del canal; nunca en videos).
- `utm_content`: ID del video, o `channel-links` en la portada del canal.
- En GA4 se leen `sessionSource`, `sessionMedium`, `sessionCampaignName` y
  `sessionManualAdContent`.
- El tráfico de `utm_medium=channel` es de canal, no de una pieza: se reporta
  aparte y no se suma a la métrica puente sesiones por 1.000 vistas largas ni
  a la cobertura de videos etiquetados.

Cambiar las descripciones es manual o por lote en YouTube Studio; el MCP tiene
solo lectura y no puede editarlas. Se empieza por el piloto de 5 (3 EN, 2 ES) y
después por los 25 restantes de la lista de 30.

**Estado del enlace de portada (2026-12-28):** el usuario colocó el enlace UTM
con `utm_medium=channel&utm_content=channel-links` en la sección de
website/links de la portada de los dos canales (EN y ES). El MCP de YouTube no
expone esa sección, así que queda como reportado por el usuario hasta la
primera sesión en GA4 con `sessionSource=youtube` y `sessionMedium=channel`.
En los grupos de canal por defecto de GA4 puede aparecer como «Unassigned»; se
lee por `sessionMedium=channel`.

**Estado del piloto (2026-12-28):** el usuario etiquetó los 5 videos del piloto
en YouTube Studio con el enlace UTM de su artículo en la **descripción** y
además como **enlace clicable en la sección final del video** (pantalla
final/tarjeta de cierre). El piloto arranca el **2026-12-28**; la ventana de
lectura de 14 días es **2026-12-28 → 2027-01-10** y la lectura objetivo es
**2027-01-13** (rezago de YouTube de 2–3 días). El **comentario fijado** quedó
confirmado por el usuario el **2026-12-28** en el canal EN y en el canal ES.
El MCP de YouTube no expone descripción, pantalla final ni comentarios; el
estado es reportado por el usuario y se verificará con GA4 por
`utm_campaign`/`utm_content` en la lectura.

## Operación

Reautorizar un canal (solo si el token deja de funcionar o se revoca):

```bash
yt-auth \
  --client ~/.config/gcloud/youtube/stories-behind-the-songs-client.json \
  --token ~/.config/gcloud/youtube/stories-behind-the-songs-token.json \
  --register-key stories
```

El comando abre un servidor loopback en `http://localhost:8765/`, imprime la URL
de consentimiento y espera. Al terminar escribe el token con permisos `600` y
actualiza `channels.json`. Para el canal español se cambian las rutas y la clave
a `what-a-show`.

- La app OAuth debe tener la cuenta como *test user* mientras esté en Testing.
- Si se publica la app, Google puede exigir verificación por los scopes
  sensibles; para uso propio no es necesario.
- Rotación: si un `*-client.json` o un `*-token.json` se filtra, se revoca el
  acceso en `https://myaccount.google.com/permissions`, se genera una llave
  nueva en Google Cloud y se repite el consentimiento.

### Renovación periódica de `what-a-show` (modo Testing)

El cliente OAuth de `what-a-show` está habilitado y coincide con el proyecto
`what-a-show-517016` (`851869933230-pc06ucb2njfj9mpj1qq8g75lo8jfl3ra.apps.googleusercontent.com`),
pero la app no se puede publicar porque el dominio ya está verificado con la
cuenta del canal inglés. Se mantiene en **Testing** y se reautoriza cuando el
`refresh_token` caduca (~7 días):

```bash
yt-auth \
  --client ~/.config/gcloud/youtube/what-a-show-client.json \
  --token ~/.config/gcloud/youtube/what-a-show-token.json \
  --register-key what-a-show
```

- Cadencia recomendada: cada **6–7 días** (o en cuanto el MCP devuelva
  `invalid_grant`), antes de la lectura semanal.
- Verificación tras renovar: `tools["sbs-youtube-analytics"].list_channels()`
  debe listar `what-a-show` y `run_report` debe devolver filas para ese canal.
- `yt-auth` reescribe `channels.json` sin `language`/`country` del canal; no
  afecta las consultas, pero conviene reponer `es`/`MX` si se quiere conservar
  la etiqueta de idioma.
- Última renovación verificada: **2026-12-16 15:24 UTC**; permisos `600`,
  scopes `youtube.readonly` y `yt-analytics.readonly`.

## Limitaciones

- Sin clics salientes ni CTR canal→sitio desde YouTube; solo GA4 con UTM.
- Los Shorts dominan las vistas y no son comparables con long-form.
- Retención y demografía pueden venir incompletas por privacidad o volumen.
- Los datos tardan 2–3 días.
- El MCP usa `ids=channel==MINE`: cada token consulta solo su propio canal.
- La cuota de la API de datos es diaria; `list_videos` usa `search` y cuesta 100
  unidades por llamada. Para volumen alto conviene cachear.

## Siguientes pasos

1. ~~Etiquetar el piloto de 5 videos (3 EN, 2 ES) de la lista de 30~~ —
   **completado en descripción y enlace final el 2026-12-28**. Leerlo a 14 días
   el **2027-01-13** (ventana 2026-12-28 → 2027-01-10) y, si pasa la puerta de
   0,1 % sesiones/vista, etiquetar los 25 restantes. La lista y los 30 enlaces
   con UTM están en
   [`../operacion/10-lista-30-videos.md`](../operacion/10-lista-30-videos.md).
2. Añadir a GA4 una vista de adquisición por `sessionCampaignName`.
3. Comparar cada semana vistas por canal contra sesiones del sitio; la métrica
   puente es **sesiones por 1.000 vistas**.
4. Separar Shorts de long-form en los reportes de retención.
5. Revisar si el canal español justifica una versión en español del sitio
   (decisión aparte, en `docs/estrategia/03-idioma-espanol.md`).
