# SPEC 26 — Notificaciones push manuales para la PWA

> **Estado:** Impementado (grilling 2026-12-08). Listo para implementar; queda
> pendiente la verificación funcional en iPhone/iPad.
> **Depende de:** SPEC 21 (PWA instalable), SPEC 09 (medición), SPEC 22
> (medición por proyecto), SPEC 24 (shorts)
> **Fecha:** 2026-12-08
> **Objetivo:** Permitir que el operador pida, desde el chat, una notificación
> Web Push a los suscriptores de la PWA con un título, un cuerpo, una URL de
> destino y una URL de imagen elegidos a mano. El agente muestra siempre una
> previsualización y espera una confirmación explícita antes de enviar. Sin
> detección automática, sin cron y sin resumen diario.

## Por qué existe esta spec

La SPEC 21 dejó las notificaciones push fuera de alcance y fijó una regla:
si en 28 días hay menos de 5 lanzamientos standalone, no se invierte en push.
La medición de GA4 al 2026-12-08 (propiedad 443516093, ventana 2026-09-09 →
2026-12-07) no cumple esa condición: **41 eventos `pwa_install_available`
(28 usuarios), 0 `pwa_installed` y 0 `pwa_launch` en 90 días**. El tráfico es
de **457 usuarios y 500 sesiones en 28 días**.

Aun así, hay una razón concreta para abrir esta capacidad ahora: el sitio
publica por lotes y el operador quiere poder anunciar una historia o una
sección nueva **sin construir un pipeline editorial**. Web Push permite llegar
a Chrome/Edge/Android sin instalar la app y a iOS 16.4+ cuando la PWA está en
la pantalla de inicio. La audiencia inicial será pequeña; esta spec no promete
crecimiento y no se apoya en un hábito que no existe.

El disparo es deliberadamente manual por tres motivos:

1. **El contenido nuevo no siempre es una fila nueva.** Los lotes de la SPEC 18
   actualizan fichas existentes; `seed.ts` reescribe historias; los álbumes se
   crean desde el admin. Una detección por fecha enviaría avisos falsos o
   duplicados.
2. **El operador decide el mensaje.** Un aviso sobre «la nueva sección de shorts
   de Nirvana» y otro sobre «la historia de Pink Floyd que ya se publicó» no se
   pueden generar con la misma plantilla.
3. **Un envío erróneo no se puede deshacer.** Un comando con previsualización y
   confirmación humana es más seguro que un cron que despierta solo.

## Decisiones cerradas en el grilling (2026-12-08)

1. **Confirmación humana siempre.** El agente hace el dry-run, muestra el
   título, el cuerpo, el destino final con UTM, la imagen y el número de
   suscriptores, y espera un «sí» explícito. Ni «dispara» ni la instrucción
   inicial autorizan el envío por sí solas: `--send` se ejecuta solo después de
   esa confirmación.
2. **Alta en dos sitios.** Se mantiene el botón del footer y se añade una
   tarjeta discreta después del cuerpo de la ficha, una vez por sesión y
   descartable. Con la audiencia actual, el footer solo no basta para conseguir
   los primeros suscriptores.
3. **Destinos: sitio + YouTube.** Se permiten URLs same-origin y de
   `youtube.com` / `youtu.be` (incluye `m.` y `music.`). Cualquier otro dominio
   se rechaza.
4. **Envío local.** La clave privada VAPID y el `DATABASE_URL` de producción
   viven en esta máquina. No se construye un endpoint de envío en Railway en
   esta spec.
5. **Imagen manual.** El agente pide siempre la URL de la imagen junto con la
   URL de destino. `--image` es obligatorio salvo `--no-image`. No se infiere la
   portada. Se acepta una ruta del sitio o una URL `https:`; se recomienda una
   portada local para no revelar la IP de los suscriptores a un host externo.
6. **Verificación en Android/Chrome.** La entrega se valida en Chrome Android y
   escritorio. iOS queda implementado según el estándar y documentado, pero
   **no se verifica en esta entrega** por falta de dispositivo; se anota como
   pendiente antes de anunciar la función a usuarios de iOS.

**Calls de implementación del grilling:**

- Safari macOS: el botón no se muestra si el sitio no corre en modo app
  (Add to Dock). No se construye la guía de Dock.
- Copy: inglés, como el resto del sitio.
- Rate limit: se mantiene el tope de 5.000 y la cabecera `x-push-request`; no se
  añade throttle por IP.
- `showNotification` con `try/catch` y re-sync de la suscripción una vez por
  sesión para reinsertar filas borradas. Un `410` sigue siendo un límite
  documentado: no hay endpoint de estado en esta spec.

## Lo que el grilling corrigió de la primera redacción

- **«Dispara» ya no envía.** La primera redacción permitía que una instrucción
  explícita autorizara el `--send` en el mismo turno. Ahora hay previsualización
  y confirmación siempre.
- **El alta no vive solo en el footer.** Se añade una tarjeta en la ficha; sin
  ella, la función podía quedarse en cero suscriptores.
- **Los destinos no son solo same-origin.** Se añade YouTube para poder anunciar
  videos, que es el canal de adquisición de la SPEC 25.
- **La imagen es obligatoria.** El agente la pide; no se inventa ni se infiere.
- **La verificación no promete iOS.** Solo se prueba Android/Chrome en esta
  entrega; iOS queda documentado y pendiente.
- **Los ejemplos son reales.** Pink Floyd apunta a
  `/read/pink-floyd/another-brick-in-the-wall/` y la sección de shorts de
  Nirvana a `/bands/nirvana/`, que ya renderiza `ShortsGrid`.

## Casos de uso

El operador escribe en el chat algo como:

> «Dispara una notificación en la PWA avisando de la nueva sección de shorts
> musicales de Nirvana. La URL de destino es `/bands/nirvana/`.»

> «Dispara una notificación sobre la historia de Pink Floyd que ya se publicó.
> La URL de destino es `/read/pink-floyd/another-brick-in-the-wall/`.»

El agente traduce la instrucción a un comando, ejecuta primero la vista previa y
**no envía** hasta que el operador confirme:

```bash
# 1. Vista previa: valida, cuenta suscriptores y muestra el payload. No envía.
npm run push:send -- \
  --title "New: Nirvana music shorts" \
  --body "Six new shorts with the stories behind the songs are live." \
  --url "/bands/nirvana/" \
  --image "/covers/nirvana-aneurysm.webp"

# 2. Solo después de un «sí» explícito del operador.
npm run push:send -- \
  --title "New: Nirvana music shorts" \
  --body "Six new shorts with the stories behind the songs are live." \
  --url "/bands/nirvana/" \
  --image "/covers/nirvana-aneurysm.webp" \
  --send
```

Reglas de operación:

- Si falta el título, el cuerpo, la URL de destino o la URL de la imagen, el
  agente **pregunta**; no inventa ninguno. Solo omite la imagen si el operador
  dice explícitamente «sin imagen» y entonces usa `--no-image`.
- **«Dispara» no autoriza el envío.** El agente muestra siempre la
  previsualización (título, cuerpo, destino final con UTM, imagen y número de
  suscriptores) y espera un «sí», «envía» o equivalente. Si el operador cambia
  el copy o la URL, repite la previsualización.
- El copy se escribe en **inglés**, como el resto del sitio, salvo que el
  operador pida explícitamente otro idioma.
- El agente responde con el comando exacto, el número de suscriptores y el
  resultado (`sent`, `failed`, `removed`).

## Alcance

**Dentro:**

- Tablas `push_subscriptions` y `push_notifications` en PostgreSQL con Drizzle.
- Endpoint `POST/DELETE /api/push/subscribe` para alta y baja de suscripciones.
- Listener `push`, `notificationclick` y `pushsubscriptionchange` en `src/sw.ts`.
- Botón **Get alerts** en el footer y tarjeta descartable después de `StoryBody`
  en las fichas. En iOS sin instalar se reutiliza la guía de `PwaInstall`; no se
  añade un segundo diálogo.
- Comando manual `npm run push:send` con dry-run por defecto, confirmación humana
  y `--send` para enviar.
- Imagen obligatoria por argumento (`--image`) o explícitamente desactivada
  (`--no-image`); no se infiere de la URL.
- Historial de envíos y listado de suscripciones desde el mismo comando.
- Validación de destino same-origin o YouTube, UTM automático y limpieza de
  suscripciones muertas (`404`/`410`).
- Eventos de medición `push_alerts_available`, `push_permission_result`,
  `push_subscribed`, `push_unsubscribed`, `push_alert_dismissed` y `push_open`.
- Runbook `docs/operacion/10-notificaciones-push.md`, actualización de la
  taxonomía de eventos, `docs/README.md`, la página de privacidad y `CLAUDE.md`.
- Pruebas puras en `src/lib/push.test.ts`.

**Fuera de alcance:**

- Detección automática de contenido nuevo, cron, resumen diario o por lote.
- Panel o formulario de envío en `/admin/`. El operador es el chat y el comando.
- Endpoint de envío en Railway. La clave privada se queda en esta máquina.
- Inferir la portada desde la URL de destino; la imagen se pide siempre.
- Segmentación por banda, tag, idioma, país o dispositivo.
- Preferencias por usuario, temas, frecuencia o digest.
- Campana in-app, bandeja de noticias o punto rojo en el header.
- Email, newsletter o proveedor externo.
- Programación de envíos a futuro y reintentos automáticos.
- Medición de aperturas con píxeles o Measurement Protocol.
- Notificaciones nativas para App Store o Play Store.

## Diseño

### Flujo completo

1. El visitante pulsa **Get alerts** en el footer o **Turn on alerts** en la
   tarjeta de la ficha.
2. El navegador pide permiso; si lo concede, `pushManager.subscribe()` crea una
   suscripción con la clave pública VAPID.
3. El cliente hace `POST /api/push/subscribe` y el endpoint se guarda en
   `push_subscriptions`.
4. El operador pide un aviso en el chat. El agente compone título, cuerpo, URL de
   destino y URL de imagen, o pregunta lo que falte.
5. El agente ejecuta el dry-run, muestra el payload final y el número de
   suscriptores, y **espera un «sí» explícito**. Solo entonces corre `--send`,
   que recorre las suscripciones activas y envía con `web-push`.
6. El service worker recibe `push`, muestra la notificación y, al pulsar,
   enfoca la pestaña existente o abre la URL con UTM.
7. Un `404`/`410` desactiva la suscripción; cinco fallos consecutivos también.

### Suscripción en el navegador

La lógica vive en `src/shared/pwa/usePushAlerts.ts` (hook cliente) y se presenta
en dos sitios: `PushAlerts.tsx` en el footer y `PushAlertsCard.tsx` después de
`StoryBody` en `/read/[band]/[song]/`. Ambos comparten permiso, suscripción,
estado y eventos; no duplican la lógica.

**Hook y estados**

- Si `NEXT_PUBLIC_VAPID_PUBLIC_KEY` o `NEXT_PUBLIC_PUSH_ENABLED` no están
  definidos como se espera, no renderiza nada y no intenta suscribir.
- No renderiza nada durante el SSR. Al montar comprueba `PushManager`,
  `Notification` y `serviceWorker`. Si el navegador no los soporta, no aparece.
- Espera a `navigator.serviceWorker.ready` con un límite de 3 s. En desarrollo
  el service worker está desactivado, así que no aparece; en producción aparece
  cuando el SW ya controla la página. Escucha `controllerchange`.
- **Nunca pide permiso al cargar la página.** El permiso se pide solo al pulsar
  **Get alerts** / **Turn on alerts** y abrir el diálogo, que explica: «One
  alert when a new story or section goes live. No spam. You can turn it off
  anytime.»
- Estados:
  - **Disponible:** botón **Get alerts**.
  - **Suscrito:** **Alerts on** con la opción **Turn off**.
  - **Bloqueado:** texto «Notifications are blocked in your browser settings.»
    sin botón que vuelva a pedir permiso.
  - **iOS sin instalar:** no se renderiza. `PwaInstall` sigue mostrando **Add to
    Home Screen** y su diálogo añade una línea: «After installing, turn on alerts
    from the footer.» Así no hay dos guías idénticas en el mismo footer.
  - **Safari macOS sin modo app:** no se renderiza. Web Push de macOS exige
    Add to Dock y esta spec no construye esa guía.
  - **No soportado:** no se renderiza.
- Al conceder permiso, se suscribe con
  `{ userVisibleOnly: true, applicationServerKey }`, convierte la clave pública
  de base64url a `Uint8Array` y hace `POST /api/push/subscribe` con la cabecera
  `x-push-request: 1`.
- Si el `POST` falla, **no cancela la suscripción del navegador**: muestra
  «Alerts couldn't be enabled. Try again.» y deja que el usuario reintente. Un
  `503` por tope no debe convertir a un usuario real en no suscriptor; si el
  fallo es de red, la suscripción local sigue ahí y el siguiente intento la
  reenvía.
- **Re-sync:** una vez por sesión
  (`sessionStorage["sbs_push_resynced"]`), si el permiso está concedido y
  `pushManager.getSubscription()` devuelve una suscripción, se reenvía el
  `POST` para reinsertar una fila borrada por limpieza o por un despliegue. No
  resucita un endpoint muerto: si el servicio push devolvió `410`, el siguiente
  envío volverá a desactivarlo. Sin un endpoint de estado, la UI puede mostrar
  **Alerts on** con una suscripción muerta hasta que el usuario pulse **Turn
  off** y vuelva a activar; se documenta como límite.
- **Turn off** hace `subscription.unsubscribe()` y
  `DELETE /api/push/subscribe` con el endpoint en el cuerpo.
- Reutiliza el patrón de diálogo nativo de `PwaInstall.tsx`; no introduce un
  modal nuevo ni bloquea la lectura.

**Footer**

`PushAlerts.tsx` se monta junto a **Install app**: botón **Get alerts** o
**Alerts on · Turn off**. Es la vía permanente y la que queda cuando el usuario
descarta la tarjeta.

**Tarjeta tras la historia**

`PushAlertsCard.tsx` se monta en `src/app/read/[band]/[song]/page.tsx` justo
después de `StoryBody` y antes de `StoryContextLinks`.

- Solo en fichas; nunca en home, admin, offline ni búsqueda.
- Se muestra como máximo una vez por sesión
  (`sessionStorage["sbs_push_card_shown"]`). **Not now** la oculta para siempre
  (`localStorage["sbs_push_card_dismissed"]`); si el usuario borra el
  almacenamiento, puede reaparecer.
- No aparece si ya está suscrito, bloqueado, en iOS sin instalar, en Safari
  macOS sin modo app o si el navegador no soporta push.
- Copy: «Never miss a story. One alert when a new story or section goes live.»
  Botones **Turn on alerts** y **Not now**.
- Al mostrarse registra `push_alerts_available` con `placement: "article"`;
  **Not now** registra `push_alert_dismissed` con `placement: "article"`.
- Es una tarjeta en flujo: no tapa anuncios, no es fija y no bloquea la lectura.
- Comparte el diálogo y el flujo de permiso con el footer.

### Service worker

`src/sw.ts` conserva todas las estrategias de la SPEC 21. Después de
`serwist.addEventListeners()` se añaden listeners propios de la Push API. Serwist
no gestiona `push`, así que no hay conflicto.

**`push`:**

- Lee `event.data.json()` con `try/catch`. Si el payload está vacío o corrupto,
  muestra un aviso genérico: «Stories Behind Songs — New content is available.»
- `event.waitUntil(self.registration.showNotification(...))` con:
  - `title` y `body` del payload.
  - `icon` absoluto; si falta,
    `new URL("/icons/icon-192.png", self.location.origin).href`.
  - `image` si el payload trae una URL `https:` (del sitio o de un host que el
    comando ya validó); el service worker no la descarga.
  - `tag` del payload (`sbs-<8 hex>`), para que cada envío sea una notificación
    distinta y no se sustituya por otra.
  - `data: { url }`.
  - `timestamp: Date.now()` y `renotify: true`.
- El `showNotification` va dentro de `try/catch`. Si el permiso se revocó o el
  navegador rechaza la notificación, se registra en consola y el `waitUntil`
  termina sin rechazo no controlado; no se muestra una segunda notificación
  genérica.
- No se usa `badge` ni `setAppBadge` en esta spec. El icono de badge de Android
  exige un PNG monocromo aparte y no aporta con envíos manuales.

**`notificationclick`:**

- Cierra la notificación.
- Normaliza `data.url` con `new URL(data.url, self.location.origin)`. Si falta o
  no es `https:`, usa `/`. La lista de destinos (sitio + YouTube) ya la validó
  el comando; el SW no vuelve a restringir el host para no romper YouTube.
- Si el destino es **same-origin**, busca una ventana abierta del sitio con
  `clients.matchAll({ type: "window", includeUncontrolled: true })`. Si existe,
  la enfoca y navega con `client.navigate(url)`; si no, `clients.openWindow(url)`.
- Si el destino es **externo (YouTube)**, siempre `clients.openWindow(url.href)`;
  no navega una pestaña del sitio hacia otro dominio.
- No ejecuta `fetch` ni analítica desde el SW: la atribución se hace con UTM en
  la página de destino.

**`pushsubscriptionchange`:**

- Si el navegador entrega `event.newSubscription`, hace `POST` a
  `/api/push/subscribe` con la nueva suscripción y la cabecera
  `x-push-request: 1`.
- Si no hay nueva suscripción, no se reintenta solo: el usuario puede volver a
  activar los avisos desde el footer. Se documenta como límite.

### Endpoint de suscripciones

`src/app/api/push/subscribe/route.ts`, `runtime = "nodejs"`, sin caché.

**`POST`:**

- Cuerpo JSON de máximo 4 KB; `Content-Type: application/json`.
- Exige la cabecera `x-push-request: 1`. Es el mismo patrón anti-CSRF del admin:
  un formulario cross-site no puede fijar cabeceras propias y un `curl` casual
  tampoco. No es autenticación; solo sube el coste del abuso.
- Si llega `Origin`, debe ser el origen de `NEXT_PUBLIC_SITE_URL` o el de la
  petición; si no coincide, `403`. Sin `Origin` se acepta para el
  `pushsubscriptionchange` del service worker y las pruebas.
- Valida:
  - `endpoint`: URL `https:`, longitud ≤ 512, sin credenciales ni fragmento, y
    host dentro de la lista de servicios push:
    `fcm.googleapis.com`, `android.googleapis.com`,
    `push.services.mozilla.com`, `notify.windows.com`, `push.apple.com`.
    Se compara por sufijo con límite de punto (`evil-fcm.googleapis.com` no
    pasa). Esto evita SSRF hacia hosts internos.
  - `keys.p256dh`: base64url que decodifica a **65 bytes** (clave P-256 sin
    comprimir).
  - `keys.auth`: base64url que decodifica a **16 bytes**.
- Upsert por `endpoint`: actualiza claves, `updated_at`, limpia `disabled_at` y
  reinicia `failure_count`. No se guarda `user_agent` ni ningún dato del
  dispositivo: el servicio push se infiere del host del endpoint.
- Tope de **5.000 suscripciones activas**. Por encima, responde `503` y no
  escribe; es una defensa de almacenamiento, no una cuota de producto.
- **No hay rate limit por IP en esta spec.** Añadirlo exige un almacén
  compartido que el proyecto no tiene; el tope y la cabecera
  `x-push-request` acotan el daño. Si aparece abuso sostenido, se resuelve en
  una spec aparte con un almacén de cuotas.
- Responde `204` sin cuerpo y `Cache-Control: no-store`.
- Errores: `400` (payload inválido), `403` (cabecera u origen), `405`, `503`
  (tope), `500`.

**`DELETE`:**

- Cuerpo `{ endpoint }`; borra la fila si existe. Responde `204` siempre
  (idempotente). No se acepta el endpoint por query string para no dejarlo en
  logs de acceso.
- No requiere autenticación: el endpoint es una capacidad que el propio
  navegador conoce. Un tercero no puede adivinar el de otro usuario.

### Envío manual

`scripts/send-push.ts` es el único punto de envío. No hay API pública de envío.
Como el resto de scripts, importa `dotenv/config` antes de `src/db` para que
`DATABASE_URL` esté disponible.

```bash
npm run push:send -- --title "..." --body "..." --url "/..." --image "/..."
npm run push:send -- --title "..." --body "..." --url "/..." --no-image
npm run push:send -- --title "..." --body "..." --url "/..." --image "..." --send
npm run push:send -- --list
npm run push:send -- --history
npm run push:send -- --disable <id>
```

- **Dry-run por defecto.** Sin `--send` no escribe ni envía: valida, imprime la
  base de datos conectada (host y nombre, sin credenciales), el número de
  suscripciones activas, el payload final y la URL con UTM. Sale con código 0.
- **`--send`** exige que `PUSH_SEND_ENABLED === "true"` en el entorno del
  operador; si no, aborta. No hay `--force` para saltarlo: para enviar hay que
  ponerlo en `"true"`, y para frenar todo basta con cambiarlo.
- **`--list`** muestra hasta 50 suscripciones: `id`, fecha de alta, servicio
  push inferido del host (`FCM`, `Apple`, `Mozilla`, `WNS`), último éxito, fallos
  y estado. No imprime endpoints completos; solo el host.
- **`--history`** muestra los últimos 10 envíos: fecha, título, URL, etiqueta,
  enviados, fallidos y eliminados.
- **`--disable <id>`** marca una suscripción como desactivada sin borrarla. Sirve
  para retirar una fila que devuelve `400`/`403` y bloquearía el envío.
- **`--only <id,id>`** limita el envío a esas suscripciones. Es una herramienta
  de prueba, no una segmentación de producto.

Validación de argumentos:

| Campo | Regla |
| --- | --- |
| `--title` | Obligatorio, 1–80 caracteres, sin saltos de línea. |
| `--body` | Obligatorio, 1–200 caracteres, sin saltos de línea. |
| `--url` | Obligatorio. Ruta absoluta (`/...`) o URL `https:` del mismo origen, `youtube.com` o `youtu.be` (incluye `m.` y `music.`). Se rechazan otros dominios, `javascript:`, `data:`, `//host` y credenciales. |
| `--image` | Obligatorio salvo `--no-image`. Ruta local (`/covers/...`, `/bands/...`) o URL absoluta `https:`. Se rechaza `http:` y cualquier esquema distinto de `https:`. |
| `--no-image` | Excluyente con `--image`. Solo se usa si el operador dice explícitamente «sin imagen». |

El agente pide siempre **las dos URLs**: destino e imagen. Si no hay ninguna de
las dos opciones de imagen, el comando falla; no se inventa una portada. Se
recomienda una imagen del sitio (`/covers/`, `/bands/`) porque una imagen
externa revela la IP del suscriptor a ese host al mostrarse.

Payload enviado al service worker:

```json
{
  "title": "New: Nirvana music shorts",
  "body": "Six new shorts with the stories behind the songs are live.",
  "url": "https://storiesbehindsongs.com/bands/nirvana/?utm_source=push&utm_medium=notification&utm_campaign=manual&utm_content=sbs-a1b2c3d4",
  "image": "https://storiesbehindsongs.com/covers/nirvana-aneurysm.webp",
  "icon": "https://storiesbehindsongs.com/icons/icon-192.png",
  "tag": "sbs-a1b2c3d4"
}
```

La etiqueta (`tag`) se genera **antes** de insertar el historial con
`crypto.randomUUID()` recortado a 8 hex (`sbs-a1b2c3d4`). Es el identificador
público del envío: alimenta el `tag` de la notificación y `utm_content`. No se
usa el `id` serial porque la URL con UTM debe estar lista antes del `INSERT`.

Atribución:

- Si la URL no trae `utm_source`, se añaden
  `utm_source=push`, `utm_medium=notification`, `utm_campaign=manual` y
  `utm_content=<tag>`, conservando query y hash existentes. Se aplica también a
  los destinos de YouTube.
- En dry-run se usa `utm_content=sbs-preview` porque todavía no hay etiqueta
  definitiva.
- Si el operador ya incluye UTM, no se tocan.
- `src/shared/pwa/PushOpenTracker.tsx` se monta en el layout. Si la página trae
  `utm_source=push`, envía `push_open` una vez por etiqueta y sesión
  (`sessionStorage["sbs_push_open_<tag>"]`) con `notification_id` igual al
  `utm_content` saneado (`"push"` si falta o no es válido). No limpia la URL.
- **Límite de medición:** si el destino es YouTube, el navegador sale del sitio
  y `push_open` no se ejecuta. El envío se cuenta en `push_notifications`, pero
  el clic no se puede atribuir en GA4. Atribuirlo exigiría un redirect propio
  (`/go/...`), que queda fuera de esta spec.

Envío y errores:

- Se usa `web-push@4.0.0` con `setVapidDetails(VAPID_SUBJECT,
  NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)`.
- Opciones: `TTL: 86400` (24 h), `urgency: "normal"`, `timeout: 10000`.
- Concurrencia de 10 envíos; el proceso termina cuando todos resuelven.
- `404` y `410`: la suscripción ya no existe. Se marca `disabled_at` y se
  incrementa `failure_count`; no se vuelve a intentar.
- `429` y `5xx`: se incrementa `failure_count`; la fila sigue activa. Al llegar
  a 5 fallos consecutivos se marca `disabled_at`.
- `400`/`401`/`403`: son errores de configuración o de suscripción, no de
  entrega. **Abortan el envío en cuanto aparecen**, no tocan `failure_count` ni
  `disabled_at` de ninguna fila (para no desactivar a todos por una VAPID mal
  puesta) y suman a `failed_count` lo ya procesado. El script imprime el `id`
  de la suscripción que falló y una pista: revisar `VAPID_SUBJECT`, la clave
  pública/privada y, si es una sola fila, retirarla con `--disable <id>`. Sale
  con código 1.
- Un `2xx` marca éxito: actualiza `last_success_at`, reinicia `failure_count` a 0
  y suma a `sent`.
- Un fallo de red individual (`fetch`/timeout) se cuenta como `retry`: incrementa
  `failure_count`, no aborta el resto y puede desactivar la fila a los 5 fallos.
- Un fallo individual que no sea fatal no cancela el resto. Al final se imprime
  `sent / failed / removed` y se actualiza `push_notifications`.
- Si no hay suscripciones activas, el script lo dice y no crea fila de
  historial ni envía nada.
- Si `total_count > 0` y `sent_count` es 0, sale con código 1 para que el agente
  no reporte un éxito falso.
- Si el proceso muere a mitad de un envío, la fila de historial queda con los
  contadores incompletos; la siguiente ejecución de `--history` lo hace visible.
  No hay reintento automático.

Historial:

- Antes de enviar se genera la etiqueta, se calcula la URL final con UTM y se
  inserta una fila en `push_notifications` con título, cuerpo, URL, imagen y
  `tag`. La etiqueta es el identificador compartido con la notificación.
- Al terminar se actualizan `sent_count`, `failed_count`, `removed_count` y
  `total_count`.
- El historial es la fuente para responder «¿cuándo se envió el último aviso?»
  y para evitar repetir un envío por error.

### Compatibilidad

| Plataforma | Suscripción | Recepción | Notas |
| --- | --- | --- | --- |
| Chrome Android y escritorio | Sí, tras el clic | Sí | FCM; no requiere instalar la PWA. |
| Edge escritorio | Sí, tras el clic | Sí | WNS. |
| Firefox escritorio | Sí, tras el clic | Sí | Mozilla Push Service. |
| Safari iOS/iPadOS 16.4+ | Solo con la PWA en la pantalla de inicio | Sí, según el estándar | Requiere gesto del usuario; Apple Push. **No verificado en esta entrega.** |
| Safari iOS/iPadOS < 16.4 | No | No | Se muestra la guía de instalación, no se promete el aviso. |
| Safari macOS 16.1+ | Solo si el sitio se añadió al Dock | Sí | El botón se oculta si no corre en modo app; no se construye la guía de Add to Dock. |
| Navegadores in-app | No | No | No se promete. |

**Estado de verificación de la entrega:** Chrome Android y escritorio se prueban
de extremo a extremo. iOS queda implementado con las APIs estándar y
documentado, pero **no se verifica** por falta de dispositivo; antes de anunciar
la función a usuarios de iPhone/iPad hay que probar el alta y la recepción en un
dispositivo real. El runbook deja ese paso como pendiente explícito.

No se usa detección de navegador para decidir la suscripción: se comprueban las
APIs (`PushManager`, `Notification`, `serviceWorker`). La única excepción es la
guía visual de iOS, que necesita saber si el usuario está en iPhone/iPad y si la
app corre en standalone.

### Privacidad y seguridad

- Se guarda el `endpoint` y las dos claves de cifrado del navegador. No se
  guarda email, IP, nombre ni identificador de GA4.
- El endpoint es una URL de capacidad: no se imprime completo en logs ni en el
  listado. Solo se usa para enviar.
- El endpoint se valida contra una lista de servicios push para evitar SSRF.
- El destino del aviso debe ser del sitio o de YouTube; el comando no puede
  enviar a un dominio arbitrario.
- La URL de la imagen se guarda en `push_notifications` y se envía al navegador.
  Si es externa, el host de la imagen ve la IP del suscriptor al renderizarse; se
  recomienda usar `/covers/`, `/bands/` o `/brand/`. El servidor no descarga la
  imagen, así que no hay SSRF por esa vía.
- No se cachean las respuestas de `/api/push/`: ya caen en la regla
  `NetworkOnly` de `/api/` de la SPEC 21.
- La CMP y AdSense no intervienen. El permiso de notificaciones es independiente
  del consentimiento publicitario.
- `/notice-of-privacy/` añade una sección **Notifications** con: qué se guarda,
  para qué, cómo desactivarlo desde el footer y que no se comparte con terceros
  más allá del servicio push del navegador.
- Retención: las suscripciones desactivadas se conservan 90 días para auditoría
  y luego se pueden borrar con un `DELETE` manual documentado en el runbook.

### Reversión

Hay **dos interruptores independientes** porque viven en entornos distintos:

- `NEXT_PUBLIC_PUSH_ENABLED=false` oculta **Get alerts** en el siguiente build
  de producción. No afecta al comando, porque el comando se ejecuta en la
  máquina del operador y no lee el entorno de Railway.
- `PUSH_SEND_ENABLED=false` en el `.env` del operador hace que `push:send`
  aborte. Es el freno real de los envíos; borrar o renombrar
  `VAPID_PRIVATE_KEY` consigue lo mismo de forma más contundente. No hay
  `--force` que lo salte.
- El runbook indica que, ante una emergencia, se apaga el envío primero
  (`PUSH_SEND_ENABLED=false`) y la UI después (flag de build + redeploy). No se
  simula un único flag que no puede existir en dos hosts distintos.
- Las suscripciones no se borran al desactivar; si se vuelve a activar, siguen
  ahí y el usuario no tiene que repetir el permiso.
- Para retirar la capacidad por completo: apagar ambos flags, borrar las filas de
  `push_subscriptions` y `push_notifications` y quitar el bloque de privacidad.
  El service worker puede conservar los listeners `push`: sin suscripciones no
  reciben nada.
- Una rotación de claves VAPID invalida todas las suscripciones. Se documenta
  como operación destructiva: generar claves nuevas, vaciar la tabla y pedir a
  los usuarios que vuelvan a activar los avisos.

### Medición

| Evento | Cuándo | Parámetros |
| --- | --- | --- |
| `push_alerts_available` | El botón del footer o la tarjeta de la ficha queda visible, una vez por sesión y por placement. | `platform`: `ios` u `other`; `placement`: `footer` o `article`. |
| `push_permission_result` | El usuario responde al permiso del navegador. | `result`: `granted`, `denied` o `default`; `platform`; `placement`. |
| `push_subscribed` | El `POST` de suscripción termina bien. | `platform`; `placement`. |
| `push_unsubscribed` | El usuario pulsa **Turn off** y el `DELETE` termina bien. | Ninguno. |
| `push_alert_dismissed` | El usuario pulsa **Not now** en la tarjeta de la ficha. | `placement`: `article`. |
| `push_open` | Una página del sitio se abre con `utm_source=push`, una vez por etiqueta y sesión. | `notification_id`: el `utm_content` saneado. |

- La entrega real la reporta el comando (`sent`, `failed`, `removed`); GA4 no
  puede confirmar que una notificación se mostró.
- No se mide la apertura desde el SW. El clic se atribuye por UTM y por
  `push_open` en la página.
- **Destinos de YouTube no generan `push_open`:** la sesión continúa en YouTube y
  GA4 no ve el clic. Se cuenta el envío, no la apertura. Atribuirlo exigiría un
  redirect propio, fuera de esta spec.
- Lectura a 28 días: si hay menos de 3 suscripciones activas o ningún
  `push_open` en destinos del sitio, la capacidad se queda como está y **no** se
  construyen panel, cron ni segmentación. Se revisa junto con la adopción de la
  PWA de la SPEC 21.

## Modelo de datos

Migración `0006_push_notifications.sql`, generada con `drizzle-kit generate`.

### `push_subscriptions`

| Columna | Tipo | Regla |
| --- | --- | --- |
| `id` | `serial` | PK. |
| `endpoint` | `text` | `NOT NULL`, único. |
| `p256dh` | `varchar(128)` | `NOT NULL`. |
| `auth` | `varchar(32)` | `NOT NULL`. |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()`. |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()`. |
| `last_success_at` | `timestamptz` | `NULL`. |
| `failure_count` | `integer` | `NOT NULL DEFAULT 0`. |
| `disabled_at` | `timestamptz` | `NULL`; si tiene valor, no recibe envíos. |

Índices: único en `endpoint`; índice parcial o compuesto para
`disabled_at IS NULL`.

### `push_notifications`

| Columna | Tipo | Regla |
| --- | --- | --- |
| `id` | `serial` | PK; solo para auditoría. |
| `title` | `varchar(80)` | `NOT NULL`. |
| `body` | `varchar(200)` | `NOT NULL`. |
| `url` | `text` | `NOT NULL`; URL final con UTM. |
| `image_url` | `text` | `NULL`; ruta del sitio o URL `https:` de la imagen. |
| `tag` | `varchar(32)` | `NOT NULL`, único; identificador público del envío. |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()`. |
| `total_count` | `integer` | `NOT NULL DEFAULT 0`. |
| `sent_count` | `integer` | `NOT NULL DEFAULT 0`. |
| `failed_count` | `integer` | `NOT NULL DEFAULT 0`. |
| `removed_count` | `integer` | `NOT NULL DEFAULT 0`. |

No se crea una tabla de eventos de contenido: el envío es manual y el historial
de notificaciones es suficiente.

## Variables de entorno

| Variable | Dónde | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Build de producción y `.env` local | Clave pública para `applicationServerKey`; también la lee el script. |
| `VAPID_PRIVATE_KEY` | Solo `.env` local (o el entorno seguro del operador) | Firma de los envíos. No se expone al cliente. |
| `VAPID_SUBJECT` | `.env` local | URI de contacto `mailto:` o `https:`; Apple rechaza `localhost` con `403 BadJwtToken`. |
| `NEXT_PUBLIC_PUSH_ENABLED` | Build de producción | `"true"` muestra **Get alerts**. Cualquier otro valor lo oculta y desactiva la suscripción. |
| `PUSH_SEND_ENABLED` | Solo `.env` del operador | `"true"` permite `push:send --send`. Cualquier otro valor lo bloquea. |

Las claves se generan una sola vez con `npx web-push generate-vapid-keys` (o
`npm exec web-push generate-vapid-keys`), se guardan en `.env` y se añaden a
Railway. `.env.example` documenta los nombres, nunca los valores. El build de
producción **solo** necesita la pública; la privada se queda en el entorno desde
el que se ejecuta el comando manual.

La pública del `.env` local debe ser **idéntica** a la del build de producción y
la privada debe corresponder a esa pública. Si no coinciden, `web-push` devuelve
`401`/`403` y el envío aborta con el diagnóstico de VAPID.

## Plan de implementación

1. Añadir `web-push@4.0.0` y `@types/web-push@3.6.4`; agregar los cinco nombres
   de variables a `.env.example` y documentar que `.env` no se commitea.
   Verificación: `npx tsc --noEmit` acepta los tipos de `web-push`; si no, se
   fija `web-push@3.6.7`, que es la versión con tipos publicados, y se repite la
   verificación.
2. Añadir `push_subscriptions` y `push_notifications` a `src/db/schema.ts`,
   generar `drizzle/0006_push_notifications.sql` y aplicarlo. Verificación:
   `\d push_subscriptions` y `\d push_notifications` muestran las columnas,
   el único de `endpoint` y el único de `tag`.
3. Crear `src/lib/push.ts` con funciones puras: validación de destino (sitio +
   YouTube), validación de imagen (`https:` o ruta del sitio), UTM, payload,
   validación de suscripción y clasificación de respuestas (`remove`, `retry`,
   `fatal`). Añadir `src/lib/push.test.ts` al script `test`. Verificación:
   `npm test` cubre URL externa, `javascript:`, YouTube permitido, imagen
   `http:`, endpoint fuera de la lista, claves de longitud incorrecta, UTM con
   query y hash, y `404/410/429/500/400/401/403` con
   `remove`/`retry`/`fatal`.
4. Crear `src/app/api/push/subscribe/route.ts` con `POST` y `DELETE` y la
   validación del paso 3. Verificación: un `curl` con `x-push-request: 1` guarda
   una suscripción de prueba, el segundo `POST` actualiza la misma fila y el
   `DELETE` la borra; respuestas `no-store`.
5. Añadir `push`, `notificationclick` y `pushsubscriptionchange` a `src/sw.ts`
   sin tocar las estrategias de caché, con `showNotification` dentro de
   `try/catch`. Verificación: en producción, DevTools > Application > Service
   Workers > **Push** muestra la notificación; el clic enfoca una pestaña
   existente o abre la URL.
6. Crear `src/shared/pwa/usePushAlerts.ts`, `PushAlerts.tsx` y
   `PushAlertsCard.tsx`; montar el primero en el footer junto a `PwaInstall`,
   la tarjeta después de `StoryBody` en la ficha y `PushOpenTracker` en el
   layout. Añadir al diálogo de `PwaInstall.tsx` la línea sobre activar avisos
   después de instalar. Verificación: Chrome muestra **Get alerts** y la
   tarjeta, el permiso solo aparece tras el clic, **Not now** oculta la tarjeta,
   **Turn off** borra la fila, Safari macOS no muestra el botón fuera de modo
   app y iOS sin instalar solo muestra la guía de instalación.
7. Crear `scripts/send-push.ts` y el script `push:send` en `package.json`.
   Verificación: sin `--image` ni `--no-image` el comando falla; el dry-run con
   0 suscripciones no escribe; con una suscripción de prueba envía, actualiza el
   historial y `--list`/`--history` muestran el estado.
8. Actualizar `/notice-of-privacy/`, `docs/medicion/01-taxonomia-eventos.md`,
   `docs/README.md`, `docs/operacion/10-notificaciones-push.md` y la sección de
   estado de `CLAUDE.md`. Verificación: la documentación nombra los archivos
   reales, el procedimiento de envío y la reversión.
9. Ejecutar la verificación completa en local y en el preview de Railway con
   Chrome Android y escritorio. La prueba en iPhone/iPad queda pendiente y
   anotada en el runbook.

## Criterios de aceptación

- [ ] `npm run build`, `npx tsc --noEmit`, `npm run lint` y `npm test`
      terminan sin errores.
- [ ] `npm test` incluye `src/lib/push.test.ts` y falla si se acepta un destino
      fuera de la lista (sitio + YouTube), una imagen `http:`, un endpoint fuera
      de la lista o claves con longitud incorrecta.
- [ ] La migración crea `push_subscriptions` y `push_notifications` con los
      únicos de `endpoint` y `tag`.
- [ ] `POST /api/push/subscribe` acepta una suscripción válida, responde `204`
      con `Cache-Control: no-store`, y un segundo `POST` del mismo endpoint
      actualiza la fila en lugar de duplicarla.
- [ ] `POST /api/push/subscribe` rechaza peticiones sin `x-push-request: 1`,
      `http:`, hosts fuera de la lista, `p256dh` que no decodifica a 65 bytes,
      `auth` que no decodifica a 16 bytes y cuerpos de más de 4 KB.
- [ ] Con 5.000 suscripciones activas, el `POST` responde `503` y no escribe; el
      cliente muestra «Try again» y **no** cancela la suscripción del navegador.
- [ ] `DELETE /api/push/subscribe` borra por endpoint y responde `204` aunque el
      endpoint no exista.
- [ ] El botón **Get alerts** no aparece en desarrollo (sin SW activo) ni en
      navegadores sin `PushManager`; en Safari macOS fuera de modo app tampoco
      aparece.
- [ ] En Chrome/Edge no se pide permiso al cargar la página; solo tras pulsar
      **Get alerts** o **Turn on alerts** y confirmar en el diálogo.
- [ ] La tarjeta aparece después de `StoryBody` en una ficha, una vez por
      sesión; **Not now** la oculta para siempre (`localStorage`) y no vuelve a
      aparecer.
- [ ] La tarjeta no aparece en home, admin, offline, búsqueda ni en una ficha si
      el usuario ya está suscrito, bloqueado o no soportado.
- [ ] En Chrome Android y escritorio, tras suscribirse, `npm run push:send`
      entrega la notificación con el título, el cuerpo y la imagen indicados.
- [ ] Una notificación con destino de YouTube se envía y abre el video; el UTM
      se añade igual que en una página del sitio. El clic no aparece en GA4
      (límite documentado).
- [ ] Al pulsar una notificación con destino del sitio se enfoca una pestaña
      abierta o se abre la URL, y la URL lleva UTM cuando no se proporcionó.
- [ ] El flujo de iOS está implementado y documentado, pero **no se verifica en
      esta entrega** por falta de dispositivo; sin instalar, la guía de Add to
      Home Screen sigue siendo la única promesa.
- [ ] Si el permiso está denegado, la UI lo explica y no vuelve a pedirlo.
- [ ] **Turn off** cancela la suscripción local, borra la fila y el endpoint deja
      de recibir envíos.
- [ ] Un `410` (o `404`) del servicio push marca la suscripción como
      desactivada y no se reintenta; cinco fallos consecutivos también la
      desactivan.
- [ ] Un `400`/`401`/`403` aborta el envío sin tocar `failure_count` ni
      `disabled_at` de las demás filas, deja el diagnóstico de VAPID en pantalla
      y sale con código 1; `--disable <id>` retira la fila problemática.
- [ ] El dry-run no escribe en la base ni envía, imprime el número de
      suscriptores y la URL final con UTM, y no muestra endpoints completos.
- [ ] El comando falla si no recibe `--image` ni `--no-image`; `--image` y
      `--no-image` juntos también fallan.
- [ ] `--send` se niega a enviar si `PUSH_SEND_ENABLED` no es `"true"` o si el
      destino no está en la lista permitida (sitio + YouTube).
- [ ] El agente no ejecuta `--send` en el mismo turno que la vista previa: la
      confirmación explícita del operador queda registrada en la conversación.
- [ ] `push_notifications` registra `total`, `sent`, `failed` y `removed` de cada
      envío; `--history` los muestra.
- [ ] Los eventos `push_alerts_available`, `push_permission_result`,
      `push_subscribed`, `push_unsubscribed`, `push_alert_dismissed` y
      `push_open` aparecen en GA4 DebugView con los parámetros de la tabla.
- [ ] `/api/push/` nunca se sirve desde caché y no aparece en Cache Storage.
- [ ] Anuncios, CMP, GA4, SEO, sitemap, canonical y las estrategias de caché de
      la PWA siguen sin cambios.
- [ ] `/notice-of-privacy/` explica qué se guarda, para qué y cómo desactivarlo.
- [ ] El runbook permite generar claves, activar el flag, enviar un aviso,
      diagnosticar `401/403`, limpiar suscripciones y revertir.

## Decisiones

- **Sí:** envío manual desde un comando, no detección automática. El contenido
  nuevo no siempre es una fila nueva y un aviso erróneo no se puede deshacer.
- **Sí:** dry-run por defecto, `--send` explícito y **confirmación humana
  siempre**. El operador ve el copy, el destino, la imagen y el número de
  suscriptores antes de escribir en la base, y responde «sí» antes del envío.
- **Sí:** el agente es la interfaz. No se construye panel de admin: el flujo
  real es una conversación y un comando reproducible.
- **Sí:** tarjeta después de la historia además del botón del footer. Con 457
  usuarios y 0 instalaciones, el footer solo no basta para conseguir las
  primeras altas.
- **Sí:** Web Push estándar con VAPID y `web-push@4.0.0`. Es el mismo estándar en
  Chrome, Edge, Firefox y Safari, sin proveedor externo ni SDK propietario.
- **Sí:** una sola clave pública compartida (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`). La
  privada se queda en el entorno del operador; el build de producción no la
  necesita.
- **Sí:** guardar endpoint y claves, nada más. No hay cuentas ni identificadores
  personales que proteger.
- **Sí:** lista de hosts push permitidos. El endpoint lo elige el navegador, pero
  el servidor no debe poder enviar a un host arbitrario.
- **Sí:** destinos same-origin o YouTube. Un push es una herramienta de
  confianza y no puede convertirse en un redirector a cualquier dominio; YouTube
  se permite porque es el canal de adquisición de la SPEC 25.
- **Sí:** imagen obligatoria por argumento. El agente pide la URL; si el
  operador no la tiene, `--no-image` es una decisión explícita.
- **Sí:** UTM automático y `push_open` para destinos del sitio. Sin atribución,
  el envío no se puede evaluar; los destinos de YouTube no se pueden medir en
  GA4 y se documenta.
- **Sí:** `tag` único por envío. Cada aviso manual es distinto; no se pisa el
  anterior en la bandeja del sistema.
- **Sí:** historial en `push_notifications`. Permite auditar, repetir copy y
  evitar envíos duplicados.
- **Sí:** guía de instalación en iOS y ninguna promesa fuera de 16.4+. Apple solo
  entrega push a web apps en la pantalla de inicio y con un gesto del usuario.
  En esta entrega iOS queda sin verificar por falta de dispositivo.
- **Sí:** ocultar el botón en Safari macOS fuera de modo app. Web Push de macOS
  exige Add to Dock y no se construye esa guía.
- **Sí:** desactivar la suscripción en `404/410` y a los cinco fallos. Mantener
  endpoints muertos solo produce ruido y ralentiza el envío.
- **Sí:** `400`/`401`/`403` abortan el envío y **no** cuentan como fallo de la
  suscripción. Una VAPID mal puesta devuelve ese código para todos; si contara,
  cinco envíos fallidos desactivarían la lista completa.
- **Sí:** dos interruptores de reversión, `PUSH_SEND_ENABLED` en el entorno del
  operador y `NEXT_PUBLIC_PUSH_ENABLED` en el build. No existe un único flag que
  pueda gobernar a la vez la máquina que envía y el servidor que sirve la UI.
- **No:** rate limit por IP. Requiere un almacén compartido que el proyecto no
  tiene; el tope de 5.000, la cabecera `x-push-request` y el `Origin` lo acotan.
  Si hay abuso sostenido, se resuelve en su propia spec.
- **No:** cron, resumen diario y detección por `publishedAt`. El operador decide
  qué se anuncia y cuándo.
- **No:** inferir la portada desde la URL de destino. El operador da la imagen;
  así no hay sorpresas ni consultas extra.
- **No:** endpoint de envío en Railway. La clave privada se queda en esta
  máquina; si se necesita enviar desde otro lugar, va en otra spec.
- **No:** panel `/admin/`. Añade formulario, CSRF y autenticación para un flujo
  que ya vive en el chat.
- **No:** segmentación, temas y preferencias. Con la audiencia actual no hay
  masa crítica para dividir.
- **No:** campana in-app, email o newsletter. Son canales distintos y cada uno
  tendría su propia spec.
- **No:** programación de envíos y reintentos automáticos. Un fallo se ve en el
  resumen y se decide a mano.
- **No:** notificaciones en español. El sitio sirve en inglés y la audiencia
  hispanohablante no está validada (SPEC 25).

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| No hay suscriptores y el envío no llega a nadie | El dry-run muestra el número; la tarjeta de la ficha y la lectura a 28 días deciden si se mantiene. No se promete alcance. |
| El operador envía a la URL equivocada | Previsualización + confirmación humana, URL final visible, lista de destinos permitida e historial con la URL enviada. |
| Un envío duplicado molesta a los pocos suscriptores | `--history` y el resumen del último envío; el agente revisa antes de repetir. |
| El permiso se deniega para siempre | Solo se pide tras un clic y un diálogo explicativo; nunca al cargar. |
| iOS no recibe nada porque la PWA no está instalada | `PwaInstall` muestra la guía de Add to Home Screen y su diálogo menciona los avisos; `PushAlerts` no promete nada. |
| iOS no se prueba en esta entrega y falla en un dispositivo real | Se documenta como pendiente; se prueba en iPhone/iPad antes de anunciar la función. |
| Pérdida o rotación de la clave VAPID | Las suscripciones viejas dejan de funcionar; el runbook documenta la rotación destructiva y cómo volver a pedir el alta. |
| El endpoint guardado apunta a un host interno | Lista de sufijos de servicios push y validación de URL `https` antes de guardar. |
| Una VAPID mal puesta devuelve `401/403` a todos y desactiva la lista | Esos códigos abortan el envío y no tocan `failure_count`; el diagnóstico pide revisar las claves y `--disable` retira una fila concreta. |
| Un script llena la tabla de suscripciones | Cabecera `x-push-request`, comprobación de `Origin`, validación de claves y tope de 5.000; el abuso sostenido se trata en una spec aparte con rate limit. |
| El flag de envío y el de UI se confunden en una emergencia | Son dos variables con nombres distintos; el runbook ordena apagar primero `PUSH_SEND_ENABLED` y después el flag de build. |
| Un endpoint muerto frena todos los envíos | `404/410` desactiva la fila; la concurrencia y el `timeout` evitan bloqueos. |
| El comando se ejecuta contra la base equivocada | El dry-run imprime host y nombre de la base; `.env` no se commitea. |
| Las claves se filtran en un log | No se imprimen endpoints completos ni claves; el historial guarda copy y URL, no credenciales. |
| Un `410` deja la UI diciendo **Alerts on** | Se documenta el límite; el usuario debe **Turn off** y volver a activar. No hay endpoint de estado en esta spec. |
| La tarjeta después de la historia molesta y baja la lectura | Aparece una vez por sesión, **Not now** la oculta para siempre y no se muestra a quien ya está suscrito. Se mide `push_alert_dismissed`. |
| Una imagen externa revela la IP del suscriptor a otro host | Se recomienda una portada local; la validación acepta `https:` y el runbook lo advierte. |
| Un destino de YouTube no se puede atribuir en GA4 | Se asume el límite: se mide el envío, no el clic. Un redirect propio queda para otra spec. |
| `web-push` cambia de API en una actualización | Versión fijada `4.0.0` y build de verificación antes de desplegar. |
| El SW nuevo rompe la navegación offline | Los listeners `push` no tocan `fetch` ni las cachés; la SPEC 21 conserva su kill switch. |
| Los flags de envío o UI se quedan apagados y se pierde la función | Se documentan en el runbook y se verifica que **Get alerts** aparece y que `push:send` dry-run ve la base tras el cambio. |

## Qué **no** entra en esta spec

- Detección automática de historias, bandas, álbumes o shorts nuevos.
- Cron, resumen diario, resumen semanal o envío por lote automático.
- Panel, formulario o botón de envío en `/admin/`.
- Endpoint de envío en Railway o envío desde otra máquina.
- Inferir la portada desde la URL de destino.
- Guía de Add to Dock en Safari macOS; en esta entrega el botón se oculta.
- Verificación funcional en iPhone/iPad; queda pendiente para una prueba real.
- Redirect propio para medir clics con destino de YouTube.
- Segmentación por banda, tag, idioma, país o dispositivo.
- Preferencias por usuario, temas, frecuencia o historial in-app.
- Campana in-app, bandeja de noticias o punto rojo.
- Email, newsletter o proveedor externo.
- Programación de envíos, reintentos automáticos o A/B testing.
- Medición de aperturas con píxeles o Measurement Protocol.
- Notificaciones nativas para App Store o Play Store.

Cada uno, si llega, va en su propia spec.
