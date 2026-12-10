# Runbook: notificaciones push manuales

> **Estado:** Vigente
> **Última actualización:** 2026-12-09
> **Responsable:** operación / desarrollo

## Qué hace

Web Push estándar (VAPID) para avisar a mano de una historia o sección nueva.
El operador escribe en el chat, el agente compone el aviso y **siempre** muestra
una previsualización antes de enviar. No hay detección automática, cron ni panel
de administración.

Archivos principales:

- `src/lib/push.ts`: validación de destinos, imagen, suscripción, UTM,
  payload, etiqueta y clasificación de respuestas.
- `src/app/api/push/subscribe/route.ts`: alta (`POST`) y baja (`DELETE`).
- `src/sw.ts`: listeners `push`, `notificationclick` y
  `pushsubscriptionchange`.
- `src/shared/pwa/usePushAlerts.ts`: permiso, suscripción, re-sync y eventos.
- `src/shared/pwa/PushAlerts.tsx`: botón del footer.
- `src/shared/pwa/NotificationBell.tsx`: campana flotante (SPEC 28).
- `src/shared/pwa/PushAlertsCard.tsx`: tarjeta descartable tras `StoryBody`.
- `src/shared/pwa/PushOpenTracker.tsx`: `push_open` por UTM.
- `scripts/send-push.ts`: único punto de envío.
- Tablas `push_subscriptions` y `push_notifications` (migración
  `drizzle/0006_push_notifications.sql`).

## Variables de entorno

| Variable | Dónde | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Build de producción y `.env` local | Clave pública para el navegador y el script. |
| `VAPID_PRIVATE_KEY` | Solo `.env` local | Firma de los envíos. Nunca se expone al cliente. |
| `VAPID_SUBJECT` | `.env` local | URI de contacto (`mailto:` o `https:`). Apple rechaza `localhost` con `403 BadJwtToken`. |
| `NEXT_PUBLIC_PUSH_ENABLED` | Build de producción | `"true"` muestra **Get alerts** en el footer y la campana. Cualquier otro valor los oculta. |
| `PUSH_SEND_ENABLED` | Solo `.env` local | `"true"` permite `--send`. Cualquier otro valor bloquea el envío. |

### Generar claves (una sola vez)

```bash
npx web-push generate-vapid-keys
```

Guarda la pública y la privada en `.env` (nunca en el repositorio) y añade la
pública al build de Railway. La privada **no** va a Railway. La pública del
`.env` local debe ser idéntica a la del build y la privada debe corresponder a
esa pública; si no, el envío aborta con `401`/`403`.

## Activar

1. Añadir las cinco variables a `.env` local y las públicas a Railway.
2. Poner `NEXT_PUBLIC_PUSH_ENABLED=true` y `PUSH_SEND_ENABLED=true`.
3. Redesplegar para publicar el flag de UI.
4. Ejecutar un dry-run contra la base real y comprobar host/nombre:

```bash
npm run push:send -- \
  --title "New: Nirvana music shorts" \
  --body "Six new shorts with the stories behind the songs are live." \
  --url "/bands/nirvana/" \
  --image "/covers/nirvana-aneurysm.webp"
```

El dry-run imprime la base conectada, el número de suscripciones activas, el
payload y la URL con UTM. **No escribe ni envía.**

## Enviar un aviso

1. Pedir al operador los cuatro datos: título, cuerpo, URL de destino y URL de
   imagen. Si falta alguno, preguntar; no inventarlo.
2. Ejecutar el dry-run y mostrar el resultado.
3. **Esperar un «sí» explícito.** «Dispara» no autoriza el envío por sí solo.
4. Ejecutar el mismo comando con `--send`.
5. Reportar `sent / failed / removed` y el `tag`.

```bash
npm run push:send -- \
  --title "New: Nirvana music shorts" \
  --body "Six new shorts with the stories behind the songs are live." \
  --url "/bands/nirvana/" \
  --image "/covers/nirvana-aneurysm.webp" \
  --send
```

Reglas:

- `--image` es obligatorio. `--no-image` solo si el operador dice
  explícitamente «sin imagen».
- Se recomienda una imagen del sitio (`/covers/`, `/bands/`, `/brand/`). Una
  imagen externa revela la IP del suscriptor a ese host al mostrarse.
- Destinos permitidos: rutas del sitio y `https:` del mismo origen o de
  YouTube (`youtube.com`, `m.`, `music.`, `youtu.be`). Otro dominio se rechaza.
- El copy va en inglés salvo instrucción explícita.
- Si el operador cambia copy o URL, repetir la previsualización.

## Consultar y mantener

```bash
# Últimas 50 suscripciones: id, servicio, alta, último éxito, fallos y estado.
npm run push:send -- --list

# Últimos 10 envíos con contadores.
npm run push:send -- --history

# Retirar una fila problemática sin borrarla.
npm run push:send -- --disable 42

# Prueba limitada a una o varias suscripciones.
npm run push:send -- --title "..." --body "..." --url "/..." --image "/..." \
  --only 12,13
```

`--list` no imprime endpoints completos ni claves, solo el host.

## Diagnóstico

| Señal | Significado | Acción |
| --- | --- | --- |
| `401` / `403` | VAPID mal puesta o suscripción concreta inválida | Revisar `VAPID_SUBJECT`, pública y privada. El envío aborta sin tocar `failure_count`. Si solo falla una fila, `--disable <id>`. |
| `404` / `410` | El endpoint ya no existe | La fila se desactiva y no se reintenta. |
| `429` / `5xx` | Servicio push saturado o caído | Se reintenta en el siguiente envío; a los 5 fallos la fila se desactiva. |
| `400` al suscribir | Payload inválido | Revisar que `p256dh` decodifique a 65 bytes y `auth` a 16. |
| `503` al suscribir | Tope de 5.000 suscripciones activas | No es cuota de producto; revisar filas muertas. |
| UI muestra **Alerts on** pero no llega nada | Suscripción muerta sin endpoint de estado | El usuario debe **Turn off** y volver a activar. Es un límite documentado. |
| No aparece **Get alerts** en desarrollo | El service worker está desactivado | Probar con `npm run build && npm start` o en el preview HTTPS. |

## Verificación

### Chrome Android y escritorio

1. Abrir el preview HTTPS con DevTools.
2. Campana flotante > **Get alerts**, footer > **Get alerts** o tarjeta tras
   una historia > **Turn on alerts**.
3. Conceder el permiso; el estado pasa a **Alerts on · Turn off**.
4. DevTools > Application > Service Workers > **Push** muestra la notificación
   con título, cuerpo e imagen.
5. Pulsar la notificación: enfoca la pestaña del sitio o abre la URL con UTM.
6. Confirmar `push_alert` en GA4 DebugView y el `push_open` en la página de
   destino.
7. **Turn off**: cancelar la suscripción y comprobar que la fila desaparece.

Para probar sin audiencia, usar `--only`.

### iOS / iPadOS (pendiente)

El flujo está implementado con las APIs estándar, pero **no se verifica en esta
entrega** por falta de dispositivo. Antes de anunciar la función a usuarios de
iPhone/iPad hay que probar en un dispositivo real:

1. Instalar la PWA en la pantalla de inicio (iOS 16.4+).
2. Abrir desde el icono, campana > **Get alerts** (o footer), conceder permiso.
3. Enviar con `--only <id>` y comprobar la recepción y el clic.

Sin instalar, la única promesa es la guía **Add to Home Screen** de
`PwaInstall`; la campana flotante también la abre.

## Limpieza y retención

Las suscripciones desactivadas se conservan 90 días para auditoría. Pasado ese
plazo se pueden borrar a mano:

```sql
DELETE FROM push_subscriptions
WHERE disabled_at IS NOT NULL
  AND disabled_at < now() - interval '90 days';
```

El historial (`push_notifications`) no guarda credenciales ni endpoints.

## Reversión

Hay dos interruptores porque viven en entornos distintos:

1. **Frenar envíos ya:** `PUSH_SEND_ENABLED=false` en el `.env` del operador.
   No hay `--force` que lo salte. Borrar o renombrar `VAPID_PRIVATE_KEY`
   consigue lo mismo de forma más contundente.
2. **Ocultar la UI:** `NEXT_PUBLIC_PUSH_ENABLED=false` y redesplegar.

Las suscripciones no se borran al apagar los flags. Para retirar la capacidad
por completo: apagar ambos flags, borrar las filas de `push_subscriptions` y
`push_notifications` y quitar la sección **Notifications** de
`/notice-of-privacy/`. Los listeners `push` del service worker pueden quedarse:
sin suscripciones no reciben nada.

**Rotación de claves VAPID:** es destructiva. Genera un par nuevo, vacía
`push_subscriptions` y pide a los usuarios que vuelvan a activar los avisos.
Todas las suscripciones antiguas dejan de funcionar.

## Límites conocidos

- Un destino de YouTube no genera `push_open`: el navegador sale del sitio. Se
  mide el envío, no el clic.
- `404`/`410` desactiva la fila, pero la UI puede seguir mostrando **Alerts on**
  hasta que el usuario vuelva a activar. No hay endpoint de estado.
- Safari macOS exige Add to Dock; el botón se oculta fuera de modo app y no se
  construye esa guía.
- Los navegadores in-app no permiten suscribirse.
- Un envío interrumpido deja contadores incompletos en el historial; no hay
  reintento automático.
