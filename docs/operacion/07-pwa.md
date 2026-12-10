# Runbook: PWA instalable y lectura offline

> **Estado:** Vigente
> **Última actualización:** 2026-12-09
> **Responsable:** desarrollo / medición

## Qué hace la PWA

`storiesbehindsongs.com` se puede instalar como app y permite releer sin
conexión las páginas que el usuario ya visitó. No cambia URLs, canonical,
sitemap ni JSON-LD, y no cachea anuncios, analítica, CMP, Translate ni YouTube.

Archivos principales:

- `src/app/manifest.ts`: manifest web (`/manifest.webmanifest`).
- `src/app/serwist/[path]/route.ts`: genera `/serwist/sw.js`.
- `src/sw.ts`: service worker normal.
- `src/sw-kill.ts`: service worker de emergencia.
- `src/app/offline/page.tsx`: fallback de navegación.
- `src/shared/pwa/`: componentes de instalación, actualización, banner y métricas.
  `usePwaInstall` concentra la detección y la comparten el footer y la campana
  flotante.
- `public/icons/` y `public/apple-touch-icon.png`: iconos generados con
  `npm run icons:pwa` desde `public/brand/logoSBS.png`. Los `any` conservan
  transparencia; los maskable y el apple touch usan fondo blanco para que el
  círculo se vea completo.

## Política de caché

| Tipo | Estrategia | Caché | Límite |
| --- | --- | --- | --- |
| Cross-origin | `NetworkOnly` | — | Nunca se cachea. |
| `/api/`, `/admin/`, `/search/` | `NetworkOnly` | — | Nunca se cachea. |
| Documentos | `NetworkFirst` 3 s | `sbs-pages-<revision>` | 40 entradas / 7 días |
| RSC normal | `NetworkFirst` 3 s | `sbs-rsc-<revision>` | 40 / 7 días |
| RSC prefetch | `NetworkFirst` 3 s | `sbs-rsc-prefetch-<revision>` | 60 / 1 día |
| JS y CSS de `/_next/static` | `CacheFirst` | `sbs-static` | 80 / 30 días |
| Fuentes `.woff2` | `CacheFirst` | `sbs-fonts` | 10 / 1 año |
| Imágenes locales y `/_next/image` | `StaleWhileRevalidate` | `sbs-images` | 80 / 30 días |
| Otros GET same-origin | `NetworkFirst` 3 s | `sbs-misc` | 20 / 7 días |

La home **no** está en el precache de Serwist. Se calienta en
`sbs-pages-<revision>` durante el `install`; así `NetworkFirst` puede
actualizarla online y no queda congelada hasta el siguiente deploy.

Al activarse una revisión nueva se borran solo `sbs-pages-*`, `sbs-rsc-*` y
`sbs-rsc-prefetch-*` antiguas. Las imágenes, fuentes, JS y misc se conservan.

## Verificación de instalación

### Chrome / Edge

1. `npm run build && npm start` o abrir el preview de Railway con HTTPS.
2. DevTools > **Application > Manifest**: sin errores, 192/512 y maskable.
3. Recargar una vez. Chrome puede no disparar `beforeinstallprompt` en la
   primera visita.
4. La campana flotante debe ofrecer **Install app** (y el footer mantiene su
   enlace), o estar disponible la opción de instalación en el menú del
   navegador.
5. Instalar y comprobar que abre en ventana standalone en `/`.

### iOS / iPadOS

1. Abrir en Safari.
2. Campana flotante (o footer > **Add to Home Screen**) debe mostrar la guía
   Share → Add to Home Screen → Add.
3. Instalar y comprobar que abre standalone con el icono correcto.
4. `appinstalled` no existe en iOS; la instalación se confirma con `pwa_launch`.

### Límites de iOS

- Safari puede desalojar Cache Storage tras periodos largos sin interacción; el
  offline es best-effort.
- Los navegadores in-app (Instagram, TikTok, Facebook) no permiten instalar.
- No hay prompt automático; solo la guía manual.

## Acciones flotantes

La esquina inferior derecha es una sola columna, de arriba hacia abajo:
**favoritos → idioma → campana → volver arriba** (`FloatingActions`). Los cuatro
botones miden 48×48 px y el orden del DOM coincide con el visual y con el del
tabulador.

La campana (`NotificationBell`) cambia de acción según el estado:

1. Sin PWA instalada y con instalación disponible: abre el prompt de Chromium o
   la guía de iOS.
2. Con la PWA instalada (o con la marca `localStorage["sbs_pwa_installed"]`):
   abre **Get alerts** o el estado **Alerts on · Turn off**.
3. Si no se puede instalar pero sí alertar (Firefox de escritorio): cae a
   **Get alerts**.
4. Sin instalación ni alertas disponibles: no se renderiza.

El icono refleja el estado: campana normal cuando las alertas están activas o
mientras la acción es instalar, y campana tachada cuando están apagadas
(disponible sin suscribir, recién desactivadas o bloqueadas).

La instalación se considera hecha cuando el sitio corre en modo standalone, el
navegador dispara `appinstalled` o existe la marca local. En iOS Safari no hay
señal tras instalar: la guía sigue apareciendo hasta que la app instalada se
abra al menos una vez.

## Verificación offline

1. Visitar `/`, una ficha `/read/...` y una banda `/bands/...`.
2. DevTools > **Network > Offline** (o modo avión).
3. Recargar la ficha visitada: debe abrir desde caché.
4. Abrir un enlace no visitado: debe terminar en `/offline/`, no en una pantalla
   de error genérica.
5. Navegar entre dos fichas visitadas: la navegación cliente debe usar RSC
   cacheado.
6. Pulsar **View More**: debe mantener las historias y mostrar el mensaje de
   fallo, sin error no capturado.

## Verificación de caché

En DevTools > **Application > Cache Storage**:

- Deben existir `sbs-pages-*`, `sbs-rsc-*`, `sbs-static`, `sbs-images`, etc.
- **No** debe haber entradas de `googlesyndication`, `doubleclick`,
  `google-analytics`, `googletagmanager`, `fundingchoicesmessages`,
  `translate.googleapis` ni `youtube-nocookie`.
- `/api/views/` no debe aparecer; es un `POST` y no se intercepta.

## Cabeceras

```bash
curl -sI http://localhost:3000/serwist/sw.js | grep -Ei \
  'content-type|service-worker-allowed|cache-control|x-robots-tag'
```

Debe devolver `200`, `Content-Type: application/javascript`,
`Service-Worker-Allowed: /`, `Cache-Control: no-cache, no-store,
must-revalidate` y `X-Robots-Tag: noindex`. No debe haber 308 por
`trailingSlash`.

## Actualizaciones

- `skipWaiting` está en `false`: una versión nueva espera.
- El aviso **A new version is available** aparece con **Refresh** y **Later**.
- **Refresh** activa el nuevo SW y recarga; **Later** lo pospone.
- Varias pestañas abiertas pueden retrasar la activación hasta cerrarlas.

## Reversión de emergencia

Si una versión del service worker rompe la navegación:

1. Desplegar con `PWA_KILL_SWITCH=true`.
2. Verificar que `/serwist/sw.js` contiene el SW de emergencia y que su
   `install` hace `skipWaiting` y su `activate` borra cachés y llama a
   `registration.unregister()`.
3. Pedir a los usuarios recargar. Las pestañas ya abiertas pueden seguir
   mostrando HTML viejo hasta la recarga.
4. Eliminar `PWA_KILL_SWITCH` del entorno y desplegar de nuevo para recuperar la
   PWA normal.
5. Comprobar que `/serwist/sw.js` vuelve a ser el SW normal.

## Limpiar un dispositivo

1. DevTools > **Application > Service Workers > Unregister**.
2. **Application > Storage > Clear site data**.
3. Recargar.

En iOS: borrar la app de la pantalla de inicio y volver a instalarla.

## Presupuesto

- El precache debe pesar menos de **5 MB**; Serwist lo reporta en el log de
  build.
- El límite de `maximumFileSizeToCacheInBytes` es 2 MB por archivo.
- No se precachean portadas, imágenes de historias, screenshots ni source maps.

## Medición

Línea base de la SPEC 09: **428 usuarios y 439 sesiones en 28 días**.

Revisión a 28 días:

- **Install rate:** `pwa_installed` / `pwa_install_available`. Si la UI está
  disponible en ≥ 100 sesiones y la instalación es < 10 %, revisar ubicación y
  copy.
- **Adopción:** sesiones con `pwa_launch` / sesiones totales.
- **Volumen:** si hay < 5 lanzamientos standalone en 28 días, no invertir en
  push, background sync ni app nativa.

Los eventos se encolan en `window.dataLayer` si GA4 aún no cargó. Las lecturas
offline no se miden y `stories.views` no sube offline.
