# SPEC 28 — Campana flotante para alertas e instalación

> **Estado:** Implementado en código (2026-12-09); verificación manual en navegadores pendiente
> **Depende de:** SPEC 06 (traductor flotante), SPEC 15 (favoritos), SPEC 21 (PWA) y SPEC 26 (push)
> **Fecha:** 2026-12-09
> **Objetivo:** Unificar las acciones flotantes en una sola columna con el orden favoritos → idioma → campana → volver arriba, donde la campana instala la PWA mientras no esté instalada y abre el alta de alertas cuando ya lo está.

## Por qué existe esta spec

Hoy los tres botones flotantes se posicionan por separado con desplazamientos fijos (`bottom-4`, `bottom-[72px]` y `bottom-[128px]`) y el orden real de arriba hacia abajo es favoritos → volver arriba → idioma. Ese esquema no admite un cuarto botón sin sumar más números mágicos, y deja las alertas solo en el footer, que en móvil queda lejos del pulgar.

La PWA y las alertas ya existen y funcionan (SPEC 21 y SPEC 26), pero están desconectadas: el usuario tiene que instalar desde el footer, volver a bajar y buscar **Get alerts**. En iOS el push además **solo** funciona con la PWA instalada, así que el orden correcto frente a un usuario nuevo es instalar primero y alertar después.

Esta spec no inventa funcionalidad nueva: reutiliza `usePushAlerts`, `PwaInstall` y sus diálogos. Lo que cambia es la disposición, el acceso y la regla que decide qué hace la campana.

## Alcance

**Dentro:**

- `src/shared/ui/FloatingActions.tsx`: una sola columna fija (`fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2`) con el orden visual y de teclado **favoritos → idioma → campana → volver arriba**.
- Quitar el posicionamiento fijo de `FavoritesFab`, `LanguageSwitcher` y `ScrollToTopButton`; conservan tamaño, color, iconos y comportamiento.
- `src/shared/pwa/NotificationBell.tsx`: botón de 48×48 px con icono de campana que:
  - **Sin PWA instalada y con `beforeinstallprompt` disponible:** abre el prompt de instalación de Chromium (igual que **Install app**).
  - **Sin PWA instalada en iOS:** abre la guía **Add to Home Screen** (igual que **Add to Home Screen**).
  - **Con PWA instalada (o ya instalada antes):** abre el alta de alertas **Get alerts**, o el estado **Alerts are on · Turn off**.
  - **Bloqueado:** abre un diálogo que explica que las notificaciones están bloqueadas.
- `src/shared/pwa/usePwaInstall.ts`: extrae la lógica de `beforeinstallprompt`, iOS y `appinstalled` que hoy vive en `PwaInstall`, para que footer y campana compartan una sola implementación.
- `src/shared/pwa/IosInstallDialog.tsx`: guía de instalación iOS compartida por `PwaInstall` y la campana, con `useId` para no duplicar `id` en el DOM.
- `PushAlertsDialog` admite las variantes `confirm`, `on` y `blocked`; el footer y la tarjeta de la ficha siguen usando `confirm` sin cambios visibles.
- Detección de instalación: `display-mode: standalone`, `navigator.standalone` en iOS, evento `appinstalled` y la marca `localStorage["sbs_pwa_installed"]` para que un usuario que instaló y vuelve por el navegador no reciba otra vez la guía.
- Función pura `resolveBellAction` en `src/lib/pwa.ts` con pruebas en `src/lib/pwa.test.ts`.
- Evento `notification_bell_click` y `placement: "fab"` en los eventos de push.
- Runbooks `docs/operacion/07-pwa.md` y `docs/operacion/10-notificaciones-push.md`, taxonomía de eventos, `docs/README.md` y `CLAUDE.md` actualizados.

**Fuera de alcance:**

- Campana in-app, bandeja de noticias, historial de avisos o punto rojo de no leídos.
- Cambios en el envío (`scripts/send-push.ts`), en el service worker o en la base de datos.
- Quitar **Install app** o **Get alerts** del footer: siguen siendo la vía permanente y la única en navegadores donde la campana no puede instalarse.
- Preferencias por usuario, frecuencia, temas o digest.
- Detección exacta de la instalación en iOS Safari después de instalar (Safari no ofrece señal fiable; la campana mantiene la guía hasta que la app se abra en modo standalone al menos una vez).
- Rediseñar los iconos, colores o tamaños existentes.
- Página `/admin/`: la campana se muestra como el resto de acciones flotantes.

## Diseño

### Orden y contenedor

Antes, cada botón se anclaba por su cuenta. Sumar un cuarto con `bottom-[184px]` habría funcionado, pero deja cuatro constantes acopladas y un orden que se rompe en cuanto uno de ellos no se renderiza (favoritos solo aparece con favoritos guardados).

Se sustituyen por un contenedor único montado en `src/app/layout.tsx`:

| Orden | Acción | Componente |
| --- | --- | --- |
| 1 (arriba) | Favoritos | `FavoritesFab` |
| 2 | Cambio de idioma | `LanguageSwitcher` |
| 3 | Campana | `NotificationBell` |
| 4 (abajo) | Volver arriba | `ScrollToTopButton` |

`FloatingActions` usa `flex flex-col items-end gap-2` con `bottom-4 right-4 z-50`. El orden del DOM coincide con el orden visual, así que el tabulador recorre los botones de arriba hacia abajo. El panel de idiomas se posiciona en absoluto (`bottom-full right-0 mb-2`) para no empujar la columna: sigue abriéndose hacia arriba y puede tapar el botón de favoritos mientras está abierto, como antes.

### Comportamiento de la campana

La regla vive en `resolveBellAction({ installed, installMode, pushStatus })` y se prueba sin navegador. `installMode` es `prompt` (hay `beforeinstallprompt`), `ios` (guía de Safari) o `none`.

| Instalada | Instalación disponible | Estado de push | Acción | `aria-label` |
| --- | --- | --- | --- | --- |
| No | `prompt` | cualquiera | `install-prompt` | Install app |
| No | `ios` | cualquiera | `install-guide` | Add to Home Screen |
| No | `none` | disponible / suscrito / bloqueado | `alerts` | Get alerts / Alerts are on |
| No | `none` | oculto o comprobando | `hidden` | — |
| Sí | cualquiera | disponible / suscrito / bloqueado | `alerts` | Get alerts / Alerts are on |
| Sí | cualquiera | oculto o comprobando | `hidden` | — |

Decisiones:

- **La instalación manda cuando es posible**, como pidió el encargo.
- **Si no se puede instalar pero sí alertar** (Firefox de escritorio, o Chromium antes de que dispare `beforeinstallprompt`), la campana cae a **Get alerts** en lugar de quedar muerta. Es una decisión de esta spec: un botón que no hace nada es peor que ofrecer la acción que sí funciona.
- **Si no hay ninguna de las dos** (Safari de macOS fuera de modo app, push desactivado por variables de entorno, desarrollo sin service worker), la campana no se renderiza. Igual que hoy no aparecen **Install app** ni **Get alerts**.
- Mientras `usePushAlerts` está en `checking` y no hay instalación disponible, la campana espera y no se dibuja; evita un botón que cambia de significado a los dos segundos.
- El botón mide 48×48 px y usa el mismo rojo `#C23434` de favoritos y volver arriba.

### Estados y diálogos

- **Icono:** campana normal (`BsBellFill`) cuando las alertas están activas o
  cuando la acción es instalar. Campana tachada (`BsBellSlashFill`) cuando las
  alertas están apagadas: disponible sin suscribir, recién desactivada o
  bloqueada. El `aria-label` sigue nombrando la acción y el estado.
- **Disponible:** `PushAlertsDialog` variante `confirm`; al confirmar se pide permiso y se suscribe.
- **Suscrito:** variante `on`, con **Turn off alerts** y **Close**. No se desuscribe con un solo toque para evitar bajas accidentales.
- **Bloqueado:** variante `blocked`, solo informativa.
- Si `enable()` falla, el diálogo se cierra y el mensaje de `usePushAlerts.error` aparece en una burbuja `role="status"` encima de la campana, sin tapar la lectura.
- Todos los diálogos son `<dialog>` nativos: `Esc`, foco atrapado por el navegador y foco devuelto al botón.

### Instalación compartida

`usePwaInstall` reproduce exactamente el comportamiento de `PwaInstall`:

- Escucha `pwa-install-prompt-ready` y lee `window.__pwaInstallPrompt` (capturado por el script inline del layout antes de la hidratación).
- En iOS sin instalar expone la guía; en standalone no ofrece nada.
- `appinstalled` marca la instalación, guarda `localStorage["sbs_pwa_installed"]="1"` y emite `pwa_installed`.
- Si el sitio arranca en modo standalone, también marca la instalación para futuras visitas por el navegador.
- `pwa_install_available` y `pwa_installed` se emiten una vez por carga aunque footer y campana monten el hook dos veces.

`PwaInstall` queda como una vista del hook y mantiene su copy y su orden en el footer.

### Medición

- `notification_bell_click`: una acción del usuario. Parámetro `action` con `install`, `install_guide`, `alerts` o `alerts_on`.
- `push_alerts_available`, `push_permission_result`, `push_subscribed` y `push_unsubscribed` aceptan `placement: "fab"` además de `footer` y `article`.
- No se añaden parámetros personales ni se guarda el idioma o el estado de permiso.

### Accesibilidad

- `<button type="button">` real con `aria-label` que describe la acción vigente (`aria-haspopup="dialog"` salvo cuando dispara el prompt del navegador).
- Objetivo táctil de 48×48 px y foco visible con `outline` blanco, como los demás botones.
- La campana no cambia de tamaño ni de posición al alternar estados; el orden de la columna es estable.

## Criterios de aceptación

1. En una página con favoritos guardados, el orden de arriba hacia abajo es favoritos, idioma, campana, volver arriba, y el tabulador sigue ese mismo orden.
2. Los cuatro botones miden 48×48 px, no se solapan entre sí y se mantienen dentro del viewport a 390, 768, 1024 y 1440 px. El panel de idiomas se desplaza dentro del alto disponible y no se sale por arriba.
3. `FavoritesFab`, `LanguageSwitcher` y `ScrollToTopButton` conservan icono, color, acción y eventos; solo cambia su posición.
4. En Chromium sin la PWA instalada, la campana abre el prompt de instalación y emite `notification_bell_click` con `action: "install"`.
5. En iOS Safari sin instalar, la campana abre la guía **Install Stories** y emite `action: "install_guide"`.
6. Con la PWA instalada, la campana no ofrece instalar: abre **Get alerts**.
7. Con la PWA instalada y push disponible, confirmar el diálogo suscribe y la campana pasa a **Alerts on** con el icono normal; **Turn off alerts** desuscribe y el icono pasa a la campana tachada.
8. Con permiso bloqueado, la campana muestra el icono tachado, abre el aviso de bloqueo y no vuelve a pedir permiso.
9. Sin instalación ni push disponibles, la campana no existe en el DOM.
10. El footer conserva **Install app** y **Get alerts** con su comportamiento actual.
11. `resolveBellAction` cubre todas las combinaciones de la tabla y `npm test` pasa.

## Plan

1. Actualizar la taxonomía en `docs/medicion/01-taxonomia-eventos.md` con `notification_bell_click` y `placement: "fab"`.
2. Añadir `resolveBellAction`, `readPwaInstalled` y `markPwaInstalled` a `src/lib/pwa.ts`, con pruebas en `src/lib/pwa.test.ts`.
3. Crear `usePwaInstall` e `IosInstallDialog`; reescribir `PwaInstall` sobre el hook sin cambiar su copy ni su posición en el footer.
4. Extender `PushAlertsDialog` con las variantes `on` y `blocked` y `useId`; adaptar `PushAlerts` y `PushAlertsCard` solo si el tipado lo pide.
5. Crear `NotificationBell` con la resolución de acción, los diálogos y la burbuja de error.
6. Crear `FloatingActions` y quitar el posicionamiento fijo de los tres botones existentes; montar el contenedor en `src/app/layout.tsx`.
7. Actualizar runbooks, `docs/README.md` y `CLAUDE.md`.
8. Ejecutar `npm test`, `tsc`, `lint` y `build`; verificar en Chrome/Edge, Firefox y Safari iOS con `npm run build && npm start` (en desarrollo el service worker está desactivado).

## Riesgos y límites

- **Aparición tardía:** la campana depende de `navigator.serviceWorker.ready` (hasta 3 s) o de `beforeinstallprompt`. Hasta resolverse no se dibuja, para no ofrecer una acción equivocada. El resto de la columna no se mueve.
- **iOS después de instalar:** Safari no avisa de la instalación; si el usuario vuelve por Safari, la campana sigue ofreciendo **Add to Home Screen** hasta que abra la app instalada. Mismo límite que el footer actual.
- **Doble montaje del hook:** footer y campana comparten `usePwaInstall`; los eventos de disponibilidad e instalación se deduplican a nivel de módulo.
- **`id` duplicados:** `IosInstallDialog` y `PushAlertsDialog` usan `useId` porque el footer y la campana pueden coexistir en la misma página.
- **Navegadores sin instalación:** la campana cae a **Get alerts**; el footer sigue mostrando la vía permanente.

## Verificación

- `npm test` (incluye `src/lib/pwa.test.ts`).
- `npx tsc --noEmit`, `npm run lint` y `npm run build`.
- Manual con `npm run build && npm start`:
  - Chrome de escritorio sin instalar: campana → **Install app**; tras instalar, campana → **Get alerts**.
  - Chrome de escritorio con la PWA instalada: campana → diálogo de alertas; suscribir y comprobar **Alerts on · Turn off**.
  - Firefox de escritorio: campana → **Get alerts** (no hay instalación disponible).
  - iPhone/iPad con iOS 16.4+: campana → guía de instalación; con la app instalada en standalone, campana → **Get alerts**.
  - Safari de macOS fuera de modo app: la campana no aparece.
  - 390, 768, 1024 y 1440 px: cuatro botones alineados sin solaparse.
