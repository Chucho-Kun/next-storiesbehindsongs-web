# SPEC 21 — PWA instalable y lectura offline

> **Estado:** Implementado
> **Depende de:** SPEC 09 (medición y monetización), SPEC 17 (plataforma SEO) y SPEC 18 (contenido estable)
> **Fecha:** 2026-12-04
> **Objetivo:** Convertir `storiesbehindsongs.com` en una PWA instalable que abra en modo standalone y permita releer sin conexión las páginas ya visitadas, sin tocar URLs, SEO, AdSense ni la medición.

## Por qué existe esta spec

El sitio ya es una aplicación Next.js completa con contenido largo, pero se comporta como una web tradicional: no tiene manifest, no tiene service worker, no tiene iconos de aplicación ni una página para cuando falla la red. Si un lector pierde señal a mitad de una ficha, no puede terminarla.

La línea base de la SPEC 09 es modesta: **428 usuarios y 439 sesiones en 28 días**, con 465 páginas vistas. Esta spec no promete crecimiento ni se apoya en un lector semanal que no está demostrado. Es una mejora de retención y de experiencia de lectura que se mide a 28 días: si nadie instala ni vuelve a abrir la app, se mantiene el código pero no se invierte en push, sync ni una app nativa.

La PWA no cambia el modelo del sitio. Añade una capa de instalación y caché sobre las mismas URLs. Por eso esta spec es deliberadamente conservadora con la caché: el contenido, los anuncios y la analítica deben seguir comportándose igual cuando hay conexión, y lo único que se sirve desde el dispositivo es lo que el usuario ya abrió.

## Alcance

**Dentro:**

- `src/app/manifest.ts` con nombre, colores, `start_url`, `scope`, `display` e iconos.
- Iconos PWA generados desde `public/brand/logoSBS.png`: 192, 512, maskable 192/512 y `apple-touch-icon` de 180.
- Metadatos de aplicación en `src/app/layout.tsx`: `applicationName`, `appleWebApp`, `formatDetection`, `icons` y `themeColor`.
- Service worker con **Serwist para Turbopack** (`@serwist/turbopack`), generado en build y servido en `/serwist/sw.js`.
- Calentado de la home `/` en la caché de páginas durante la instalación, para que la app instalada abra sin conexión aunque el usuario haya instalado desde una ficha.
- Precache de `/offline/`, iconos y estáticos.
- Caché de runtime para las páginas ya visitadas y sus payloads RSC, con estrategia `NetworkFirst` y límites de tamaño y antigüedad.
- Página `/offline/` estática, sin base de datos, usada como fallback de navegación.
- Banner discreto **You're offline** que aparece al perder conexión y se oculta al reconectar.
- Mensaje no bloqueante en `StoryGrid` cuando **View More** falla sin conexión.
- Botón **Install app** en el footer cuando el navegador lo permite, con guía **Add to Home Screen** para iOS.
- Aviso de actualización con botón **Refresh**; el service worker no se activa a la fuerza.
- Service worker de emergencia detrás de `PWA_KILL_SWITCH=true`, que limpia cachés y se desregistra.
- Eventos de medición `pwa_install_available`, `pwa_install_prompt`, `pwa_installed` y `pwa_launch`, y una regla de revisión a 28 días.
- Runbook `docs/operacion/07-pwa.md` y actualización de `docs/medicion/01-taxonomia-eventos.md`, `docs/README.md` y `CLAUDE.md`.
- `robots.ts` y cabeceras de `next.config.ts` para mantener `/offline/` y `/serwist/` fuera del índice y sin caché HTTP.
- Prueba automatizada del manifest y de las dimensiones de los iconos en `src/lib/pwa.test.ts`.

**Fuera de alcance:**

- Push notifications, Web Push, VAPID y permisos de notificación.
- Background Sync, Periodic Sync y reintento de escrituras offline.
- Cola local de `views` o eventos de GA4 para enviarlos al reconectar.
- Búsqueda offline, favoritos editables offline, vídeos offline y traducción offline.
- Precargar el sitio completo o todas las portadas al instalar.
- Empaquetado para App Store o Play Store (TWA, Capacitor, React Native).
- Instalación en navegadores in-app (Instagram, TikTok, Facebook) más allá de la guía informativa.
- Cambios de diseño visual más allá del botón de instalación, el banner offline y el aviso de actualización.
- Cachear respuestas de terceros: AdSense, GA4, GTM, Google Translate, YouTube o la CMP.
- Cachear `/api/`, `/admin/` o `/search/`.

## Diseño

### Manifest

`src/app/manifest.ts` devuelve un `MetadataRoute.Manifest`. Next.js lo sirve en `/manifest.webmanifest` y añade el `<link rel="manifest">` automáticamente.

| Campo | Valor |
| --- | --- |
| `id` | `/` |
| `name` | `Stories Behind Songs` |
| `short_name` | `Stories` |
| `description` | La descripción actual del sitio: «Discover the true stories behind popular songs: who wrote them, why, and what inspired the lyrics.» |
| `start_url` | `/` |
| `scope` | `/` |
| `display` | `standalone` |
| `background_color` | `#ffffff` |
| `theme_color` | `#000000` |
| `lang` | `en` |
| `dir` | `ltr` |
| `categories` | `["music", "entertainment", "education"]` |
| `prefer_related_applications` | `false` |
| `orientation` | Se omite para permitir rotación; el contenido es de lectura. |

`start_url` se queda en `/`, sin `utm_*`, para no duplicar la home en GA4 ni crear una segunda entrada de caché. La instalación se mide con eventos, no con parámetros.

Los `screenshots` del manifest son opcionales y no bloquean esta spec. Si se añaden, deben ser capturas reales del sitio (una ancha y una estrecha), no mockups.

### Compatibilidad

| Plataforma | Instalación | Offline | Notas |
| --- | --- | --- | --- |
| Chrome Android y escritorio | `beforeinstallprompt` / menú | Sí | Requiere HTTPS y un manifest válido; el prompt puede no aparecer en la primera visita. |
| Edge escritorio | `beforeinstallprompt` / menú | Sí | Mismo comportamiento que Chrome. |
| Samsung Internet | `beforeinstallprompt` / menú | Sí | Mismo comportamiento que Chrome. |
| Safari iOS/iPadOS | Share → Add to Home Screen | Sí, best-effort | No existe `beforeinstallprompt` ni `appinstalled`; Safari puede desalojar Cache Storage tras periodos largos sin interacción. |
| Firefox escritorio | No hay prompt de instalación | Sí | El service worker y la caché funcionan, pero no se muestra el botón. |
| Navegadores in-app | No | Parcial | La guía de iOS no aplica; no se promete instalación. |

El botón **Install app** es progresivo: aparece cuando el navegador dispara `beforeinstallprompt`, no en todas las visitas ni en todos los navegadores. El menú del navegador sigue siendo una vía válida de instalación aunque el botón no se muestre.

### Iconos

Se genera un set estable a partir de `public/brand/logoSBS.png` con `sharp`, que ya es dependencia del proyecto. El script vive en `scripts/generate-pwa-icons.ts` y los PNG resultantes se commitean; el build no depende de generarlos.

| Archivo | Tamaño | Composición |
| --- | --- | --- |
| `public/icons/icon-192.png` | 192×192 | Logo circular completo, esquinas transparentes. |
| `public/icons/icon-512.png` | 512×512 | Logo circular completo, esquinas transparentes. |
| `public/icons/icon-maskable-192.png` | 192×192 | Logo al 100 %, fondo blanco `#ffffff` opaco; el texto queda en zona segura. |
| `public/icons/icon-maskable-512.png` | 512×512 | Logo al 100 %, fondo blanco `#ffffff` opaco. |
| `public/apple-touch-icon.png` | 180×180 | Logo circular sobre fondo blanco `#ffffff`, sin transparencia. |

El manifest declara dos entradas `purpose: "any"` y dos `purpose: "maskable"`; no se usa `"any maskable"` en una sola entrada porque el recorte circular de Android puede comerse el texto del logo. `favicon.ico` se conserva como está.

### Metadatos y viewport

En `src/app/layout.tsx`:

- `applicationName: "Stories Behind Songs"`.
- `appleWebApp: { capable: true, statusBarStyle: "black", title: "Stories" }`.
- `formatDetection: { telephone: false }`.
- `icons: { icon: [...], apple: "/apple-touch-icon.png" }`.
- `export const viewport: Viewport = { themeColor: "#000000" }`.

No se añade `viewportFit: "cover"` en esta spec para no alterar el layout existente con las safe areas de iOS. Si más adelante se quiere edge-to-edge, va con su propio ajuste visual y su verificación en iPhone.

### Service worker con Serwist

Next.js 16 usa Turbopack por defecto en `next build`, así que se usa la integración de Turbopack, no la de webpack.

Dependencias de desarrollo: `@serwist/turbopack`, `serwist` y `esbuild` en la línea 9.x verificada el 2026-12-04. `next.config.ts` se envuelve con `withSerwist` de `@serwist/turbopack`, que añade `esbuild` a `serverExternalPackages` y conserva `redirects`, `headers` y el resto de la configuración.

El service worker se genera desde `src/sw.ts` con una route handler en `src/app/serwist/[path]/route.ts`:

- `createSerwistRoute` con `swSrc: "src/sw.ts"` o `"src/sw-kill.ts"` si `PWA_KILL_SWITCH=true`.
- `additionalPrecacheEntries: [{ url: "/offline/", revision }]`.
- `globPatterns` restringido a `.next/static/**/*.{js,css,woff2}`, `public/icons/*.png`, `public/brand/*.{svg,webp}` y `public/flags/*.svg`.
- `maximumFileSizeToCacheInBytes` de 2 MB por archivo.
- `useNativeEsbuild: true`.
- `esbuildOptions: { sourcemap: false, define: { __SW_REVISION__: JSON.stringify(revision) } }`.

La home **no** se mete en el precache de Serwist: el precache route la serviría cache-first y quedaría congelada hasta el siguiente deploy. En su lugar, un `install` propio hace `fetch("/")` y guarda la respuesta en `sbs-pages-<revision>`. Si el fetch falla, la instalación continúa; si funciona, `NetworkFirst` puede actualizar la home online y sigue disponible offline.

El log de Serwist reporta cuántas entradas y cuántos MB se precachean. El build debe quedar por debajo de **5 MB totales**; si se pasa, se recorta `globPatterns` antes de mergear. La medición local del 2026-12-04 fue de ~1,2 MB en `.next/static`.

La `revision` se calcula en build, en este orden: `RAILWAY_GIT_COMMIT_SHA`, `git rev-parse HEAD` y, como último recurso, un valor estable del build. Se inyecta en el bundle como `__SW_REVISION__` y se usa para versionar solo las cachés de páginas y RSC.

El SW se registra con `<SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV !== "production"} reloadOnOnline={false}>` dentro del `<body>` del layout. Serwist registra con `scope: "/"` y el route handler responde con `Service-Worker-Allowed: /`. En desarrollo no se registra para evitar cachés fantasma y recargas raras.

`skipWaiting` queda en `false` y `clientsClaim` en `true`: la primera instalación toma control de inmediato para que el navegador pueda ofrecer la instalación, pero una actualización espera a que el usuario pulse **Refresh**. Aun así, Chrome puede no disparar `beforeinstallprompt` en la primera visita; el botón del footer es progresivo y no se promete en la primera carga.

`trailingSlash: true` no afecta a `/serwist/sw.js` porque el último segmento contiene un punto y Next.js lo trata como archivo, sin redirección a barra final. Esto se verifica explícitamente en los criterios de aceptación.

### Reversión de emergencia

Si una versión del service worker rompe la navegación, se publica el mismo `/serwist/sw.js` con `PWA_KILL_SWITCH=true` en el build. La route handler sirve `src/sw-kill.ts` en lugar de `src/sw.ts`.

`src/sw-kill.ts` no tiene lógica de caché: en `install` llama a `self.skipWaiting()`, y en `activate` borra todas las cachés, llama a `self.registration.unregister()` y deja que las peticiones sigan a la red. El SW nuevo puede promover su propia activación aunque el anterior estuviera en `waiting`. No recarga las pestañas abiertas; el runbook indica recargar para que dejen de mostrar el HTML viejo y explica cómo verificar que el sitio volvió a modo red y cómo limpiar manualmente un dispositivo.

La variable `PWA_KILL_SWITCH` es de build, no de runtime. Se documenta en el runbook y se elimina del entorno en el deploy siguiente; no se expone al cliente.

### Estrategia de caché

No se usa `defaultCache` tal cual. Se declara un `runtimeCaching` propio porque el default cachea peticiones cross-origin, y este sitio no puede cachear AdSense, GA4, GTM, la CMP, Google Translate ni YouTube. El orden importa: la primera regla que coincide gana.

| Tipo de petición | Estrategia | Caché | Límite |
| --- | --- | --- | --- |
| Cross-origin (`!sameOrigin`) | `NetworkOnly` | — | Nunca se cachea. |
| `/api/`, `/admin/`, `/search/` y cualquier método distinto de `GET` | `NetworkOnly` | — | Nunca se cachea. |
| Navegación de documento (`request.mode === "navigate"`) | `NetworkFirst` con timeout de 3 s | `sbs-pages-<revision>` | 40 entradas, 7 días |
| RSC de prefetch (`RSC: 1` + `Next-Router-Prefetch: 1`) | `NetworkFirst` con timeout de 3 s | `sbs-rsc-prefetch-<revision>` | 60 entradas, 1 día |
| Peticiones RSC de Next (`RSC: 1`) | `NetworkFirst` con timeout de 3 s | `sbs-rsc-<revision>` | 40 entradas, 7 días |
| JS y CSS de `/_next/static/` | `CacheFirst` | `sbs-static` | 80 entradas, 30 días |
| Fuentes `.woff2` | `CacheFirst` | `sbs-fonts` | 10 entradas, 1 año |
| Imágenes (`request.destination === "image"`, `/_next/image`, `/covers/`, `/stories/`, `/bands/`) | `StaleWhileRevalidate` | `sbs-images` | 80 entradas, 30 días |
| Otros `GET` same-origin (feed, `ads.txt`, etc.) | `NetworkFirst` con timeout de 3 s | `sbs-misc` | 20 entradas, 7 días |
| Resto | `NetworkOnly` | — | — |

Detalles:

- **RSC sí se cachea.** Sin los payloads RSC, la navegación cliente de App Router no funciona offline aunque el HTML esté en caché. Con ellos, las rutas visitadas se pueden abrir desde un enlace sin conexión.
- **El prefetch va en una caché aparte.** Next dispara RSC de prefetch para los enlaces visibles; si compartieran caché con la navegación real, llenarían el cupo y expulsarían las fichas que el usuario ya leyó.
- **No se cachean redirecciones de terceros ni respuestas opacas.** Las reglas `CacheFirst` y `StaleWhileRevalidate` solo guardan respuestas válidas.
- **Solo se versionan HTML y RSC.** Un `activate` propio borra `sbs-pages-*`, `sbs-rsc-*` y `sbs-rsc-prefetch-*` que no lleven la `revision` actual. Las cachés `sbs-static`, `sbs-fonts`, `sbs-images` y `sbs-misc` se conservan entre deploys para no volver a descargar portadas, fuentes y JS. Serwist limpia su precache por su cuenta.
- **Precache acotado.** El precache de Serwist guarda offline, iconos, logo, banderas, JS, CSS y fuentes; la home se calienta aparte en `sbs-pages-<revision>`. No se precargan portadas, imágenes de historias, `/screenshots/` ni mapas de fuente. El presupuesto objetivo es < 5 MB y el log de Serwist lo reporta; el límite de 2 MB es por archivo, no para el total.
- **`/admin/` y `/api/` nunca se sirven desde caché**, aunque el usuario los haya visitado. El panel y el contador de visitas conservan su comportamiento actual.
- **`/favorites/` sí puede cachearse** porque los favoritos viven en una cookie y se renderizan en cliente; no hay datos personales en el HTML del servidor. Si el usuario está offline, verá la página con sus favoritos locales y las portadas ya cacheadas.

### Página offline

`src/app/offline/page.tsx` es una página estática, en inglés, sin consultas a PostgreSQL y con `robots: { index: false, follow: false }`.

- Muestra un mensaje breve: no hay conexión o esa página no está disponible en la caché.
- Incluye un botón **Try again** que recarga; si vuelve la conexión, entra al contenido.
- Incluye un enlace a `/`; con la home calentada en `sbs-pages-<revision>`, funciona offline en una instalación normal. Usa un `<a>` normal y no `next/link`, para forzar navegación de documento y no depender de un RSC que puede no estar cacheado.
- No renderiza bloques de AdSense.
- Se precarga en `/offline/` y se usa como fallback solo para navegaciones (`request.mode === "navigate"`), nunca para `fetch` de API.

Se usa `/offline/` en lugar de `/~offline` para respetar `trailingSlash: true` y evitar un fallback que apunte a una redirección. La página declara `export const dynamic = "force-static"` para garantizar que se prerenderiza y se puede precachear.

### Comportamiento sin conexión

- **Enlace a una página no visitada:** el router de Next no encuentra RSC en caché y hace fallback a navegación completa; el service worker sirve `/offline/`. El usuario no debe ver una pantalla de error genérica.
- **Enlace a una página visitada:** se sirve el HTML y el RSC cacheados; la navegación cliente sigue funcionando.
- **View More:** `StoryGrid` envuelve el `fetch` en `try/catch` y comprueba `response.ok`. Si falla, mantiene las historias visibles y muestra un mensaje no bloqueante: «Couldn't load more stories. Check your connection and try again.» No hay reintento automático.
- **Vídeos, traducción, búsqueda y admin:** no tienen soporte offline. La UI no promete que funcionen; el banner y `/offline/` explican el estado.
- **Favoritos:** la página se puede abrir desde caché; los cambios siguen funcionando porque se escriben en cookie en el cliente. Las portadas no cacheadas pueden faltar.
- **Header y footer:** siguen usando `next/link`. Si un enlace no visitado falla offline, Next cae a navegación completa y el SW sirve `/offline/`; el cuerpo de `/offline/` ofrece un enlace directo a `/` para no depender de ese fallback.

### Aviso de conexión

`src/shared/pwa/OfflineBanner.tsx` es un componente cliente montado en el layout, justo después del header y antes del contenido.

- Escucha `online` y `offline`; el estado inicial se lee en `useEffect` para no romper la hidratación.
- Cuando no hay conexión muestra una franja fina y no fija: «You're offline — showing saved pages.» con un enlace a `/offline/`. El enlace es un `<a>` normal, no `next/link`, para forzar navegación de documento y servir el precache aunque el RSC no esté cacheado.
- Se oculta al reconectar; no recarga la página ni interrumpe formularios.
- Usa `role="status"` y `aria-live="polite"`.
- No aparece en el HTML del servidor, así que no afecta al SEO ni al contenido inicial.

### Instalación y actualización

**Install app** es un componente cliente en `src/shared/pwa/PwaInstall.tsx`, renderizado dentro del footer.

- La captura del evento no puede depender de la hidratación. Un `<script>` inline mínimo en el layout registra `beforeinstallprompt`, guarda el evento en `window.__pwaInstallPrompt` y llama a `preventDefault()`. `PwaInstall` lo lee al montar, sigue escuchando eventos posteriores y muestra el botón solo si hay evento. El evento puede no dispararse en la primera visita; el botón es progresivo y no es la única vía de instalación.
- Cuando el botón queda disponible, registra `pwa_install_available` con `platform: "chromium"` una sola vez por montaje.
- Al pulsarlo, llama a `prompt()` y registra `pwa_install_prompt` con `outcome: "accepted"` o `"dismissed"`.
- Escucha `appinstalled` y registra `pwa_installed`. Safari iOS no dispara este evento; allí la instalación solo se infiere de un `pwa_launch` posterior en standalone.
- En iOS (iPhone/iPad, incluido Safari y navegadores WebKit) no existe `beforeinstallprompt`. En ese caso muestra **Add to Home Screen**, que abre un `<dialog>` nativo con los pasos: Share → Add to Home Screen → Add. Al renderizar la guía registra `pwa_install_available` con `platform: "ios"`; al abrirla registra `pwa_install_prompt` con `outcome: "instructions_opened"`.
- No se muestra si la app ya corre en `display-mode: standalone` o `navigator.standalone === true`.
- No hay banner automático de instalación ni interstitial. El botón vive en el footer y no bloquea la lectura.

**Actualización** es un componente cliente en `src/shared/pwa/PwaUpdatePrompt.tsx` que usa `useSerwist()`.

- Escucha el evento `waiting` del service worker.
- Muestra un aviso discreto con **Refresh** y **Later**.
- **Refresh** llama a `messageSkipWaiting()`; al recibir `controlling`, recarga la página.
- **Later** oculta el aviso hasta el siguiente evento `waiting`.
- El aviso respeta `prefers-reduced-motion`, tiene `role="status"` y no tapa el botón de favoritos.

### Medición

Se añaden cuatro eventos a `docs/medicion/01-taxonomia-eventos.md` antes de implementarlos:

| Evento | Cuándo | Parámetros |
| --- | --- | --- |
| `pwa_install_available` | La UI de instalación queda disponible (prompt de Chromium o guía de iOS). | `platform`: `chromium` o `ios`. |
| `pwa_install_prompt` | El usuario acepta, descarta o abre la guía de instalación. | `outcome`: `accepted`, `dismissed` o `instructions_opened`. |
| `pwa_installed` | El navegador confirma la instalación (`appinstalled`). | Ninguno. |
| `pwa_launch` | La app se abre en standalone, una vez por sesión. | `display_mode`: `standalone`. |

`pwa_launch` detecta `display-mode: standalone` con `matchMedia` o `navigator.standalone === true` en iOS. Usa `sessionStorage` con la clave `sbs_pwa_launch_tracked` para no duplicar el evento en cada navegación interna. `PwaLaunchTracker` se monta en el layout y no renderiza nada.

Para no perder el evento de arranque, `trackEvent` hace fallback a `window.dataLayer.push(["event", name, params])` cuando `gtag` todavía no existe. Si GA4 nunca carga, el evento queda en la cola y no se envía; no se inventa una métrica.

Límites conocidos y aceptados: las visitas offline no llegan a GA4, el contador `stories.views` no se incrementa offline porque es un `POST /api/views/` que nunca se cachea, y los eventos PWA dependen de que GA4 esté configurado. `pwa_launch` mide lanzamientos **con red**; un lanzamiento completamente offline no se cuenta.

### Indicadores y revisión a 28 días

La línea base es pequeña (428 usuarios y 439 sesiones en 28 días), así que la lectura será ruidosa. Se revisan tres indicadores, no uno:

- **Install rate:** `pwa_installed` / `pwa_install_available`. Si la UI está disponible en ≥ 100 sesiones y la instalación es < 10 %, se revisa la ubicación y el copy del botón antes de añadir más UI. La aceptación del prompt (`pwa_install_prompt` con `outcome: "accepted"`) se lee aparte, porque un usuario puede instalar desde el menú sin pulsar el botón.
- **Adopción:** sesiones con `pwa_launch` / sesiones totales. No se fija un objetivo antes de tener 28 días; se compara con la línea base.
- **Volumen:** si hay menos de 5 lanzamientos standalone en 28 días, la PWA se queda como capacidad técnica y **no** se invierte en push, background sync ni app nativa.

Las lecturas offline no se pueden medir de forma fiable, así que no se usan como KPI. Tampoco se promete que la PWA aumente el tráfico: el motor sigue siendo SEO y contenido.

### SEO y política de anuncios

- El manifest y el service worker no cambian canonical, `sitemap.xml`, JSON-LD ni las URLs.
- `src/app/robots.ts` solo añade `disallow` para `/offline/` y `/serwist/`; el resto de reglas se conserva.
- `next.config.ts` añade para `/serwist/:path*`: `Cache-Control: no-cache, no-store, must-revalidate`, `X-Content-Type-Options: nosniff` y `X-Robots-Tag: noindex`. El `Service-Worker-Allowed` lo pone la route handler de Serwist.
- Ninguna petición a `googlesyndication.com`, `doubleclick.net`, `google-analytics.com`, `googletagmanager.com`, `fundingchoicesmessages.google.com`, `translate.googleapis.com` o `youtube-nocookie.com` se guarda en Cache Storage. Esto evita impresiones de anuncios servidas desde caché y problemas con la CMP.
- El HTML cacheado puede contener el `<ins class="adsbygoogle">`, pero sin la red disponible no se rellena; al volver la conexión, `NetworkFirst` trae la página actualizada.
- `/offline/` hereda el layout raíz, así que incluye los componentes de GA4 y AdSense. Sin red, sus scripts fallan y no se renderiza ningún bloque; la página no tiene `<ins>` propio. No se crea un layout separado porque obligaría a reestructurar todo el App Router por una página de error.

## Modelo de datos

Esta spec no introduce cambios de base de datos ni de esquema. Reutiliza `stories`, `albums`, `bands` y `tags` de las specs anteriores.

En el cliente solo aparece una clave nueva:

- `sessionStorage["sbs_pwa_launch_tracked"]`: evita repetir `pwa_launch` en la misma sesión.

No se guardan favoritos, consentimiento ni estado de instalación en nuevas estructuras. Tampoco hay cola de `views` ni de eventos: las lecturas offline no se reintentan al reconectar.

## Plan de implementación

1. Instalar `@serwist/turbopack`, `serwist` y `esbuild` como dependencias de desarrollo; envolver `next.config.ts` con `withSerwist` y añadir las cabeceras de `/serwist/`. Verificación: `npm run build` sigue funcionando sin service worker registrado.
2. Crear `scripts/generate-pwa-icons.ts`, generar los cinco PNG en `public/icons/` y `public/apple-touch-icon.png`, y añadir el script a `package.json`. Verificación: los archivos existen con las dimensiones correctas y fondo opaco.
3. Crear `src/app/manifest.ts`, actualizar `metadata`/`viewport` en `src/app/layout.tsx` y añadir `src/lib/pwa.test.ts` al script `test` para validar campos del manifest y dimensiones de los iconos. Verificación: `/manifest.webmanifest` responde 200 con `application/manifest+json`, el HTML incluye `rel="manifest"`, el manifest no tiene errores en DevTools y `npm test` valida los iconos.
4. Crear `src/app/offline/page.tsx` con `force-static`, estática y sin base de datos. Verificación: `/offline/` responde 200 con `noindex` y se ve correctamente.
5. Crear `src/app/serwist/[path]/route.ts` y `src/sw.ts` con precache de `/offline/`, calentado de `/` en `sbs-pages-<revision>`, estrategias de la tabla, fallback `/offline/` y limpieza versionada solo de páginas/RSC; envolver el layout con `SerwistProvider`. Verificación: build de producción, `/serwist/sw.js` responde 200 con `Service-Worker-Allowed: /`, el SW se activa con scope `/`, una URL no visitada offline muestra `/offline/` y una instalación nueva abre `/` sin conexión.
6. Crear `src/shared/pwa/OfflineBanner.tsx`, montarlo en el layout y añadir el manejo de error de **View More** en `src/shared/sections/StoryGrid.tsx`. Verificación: DevTools offline muestra el banner; al pulsar **View More** offline aparece el mensaje y no hay error no capturado.
7. Crear `src/shared/pwa/PwaInstall.tsx`, el capturador inline de `beforeinstallprompt` en el layout, integrarlo en `src/shared/layout/Footer.tsx` y añadir el diálogo de iOS. Verificación: en Chrome/Edge aparece **Install app** cuando el navegador lo permite (incluso si el evento se disparó antes de la hidratación); en iOS aparece la guía y no hay errores de hidratación.
8. Crear `src/shared/pwa/PwaUpdatePrompt.tsx` y montarlo dentro del provider. Verificación: con dos builds consecutivos aparece **Refresh**, activa el nuevo SW y recarga sin errores de chunks.
9. Crear `src/shared/pwa/PwaLaunchTracker.tsx`, añadir los cuatro eventos con `trackEvent`, extender `trackEvent` con fallback a `window.dataLayer` y actualizar la taxonomía. Verificación: los eventos aparecen en GA4 DebugView, `pwa_launch` funciona en Android y en iOS standalone incluso si GA4 carga después, y no incluyen datos personales.
10. Crear `src/sw-kill.ts`, el switch `PWA_KILL_SWITCH` en `src/app/serwist/[path]/route.ts` y el procedimiento de reversión en el runbook. Verificación: `PWA_KILL_SWITCH=true npm run build` sirve un SW que limpia cachés y se desregistra; el build normal sigue intacto.
11. Actualizar `src/app/robots.ts`, `docs/operacion/07-pwa.md`, `docs/README.md` y `CLAUDE.md` con el estado, la medición de éxito y las instrucciones de verificación. Verificación: la documentación nombra los archivos reales y el procedimiento para desregistrar el SW.
12. Ejecutar la verificación completa de criterios de aceptación en local y en el preview de Railway.

## Criterios de aceptación

- [ ] `npm run build`, `npx tsc --noEmit`, `npm run lint` y `npm test` terminan sin errores.
- [ ] `npm test` incluye `src/lib/pwa.test.ts` y falla si faltan los iconos, si sus dimensiones no coinciden o si el manifest pierde un campo obligatorio.
- [ ] `/manifest.webmanifest` responde 200 con `Content-Type: application/manifest+json`, `name`, `short_name: "Stories"`, `start_url`, `scope`, `display: "standalone"`, `theme_color`, `background_color` e iconos de 192 y 512.
- [ ] Los cinco iconos responden 200 con `Content-Type: image/png`; los `any` conservan transparencia, los maskable y el apple touch son opacos y el texto queda en zona segura.
- [ ] El HTML de la home incluye `<link rel="manifest" href="/manifest.webmanifest">` y `apple-touch-icon`.
- [ ] `/serwist/sw.js` responde 200 directo, sin 308, con `Content-Type: application/javascript`, `Service-Worker-Allowed: /` y `Cache-Control: no-cache, no-store, must-revalidate`.
- [ ] En producción el service worker se registra y controla el scope `/`; en desarrollo no se registra.
- [ ] Una instalación nueva abre `/` offline aunque el usuario haya instalado desde una ficha y nunca haya visitado la home.
- [ ] La home no está en el precache de Serwist: se sirve desde `sbs-pages-<revision>`, por lo que `NetworkFirst` la actualiza online y no queda congelada hasta el siguiente deploy.
- [ ] Chrome/Edge ofrecen la instalación tras la primera visita y una recarga (o desde el menú del navegador), y la app instalada abre en standalone en `/`.
- [ ] El capturador inline guarda `beforeinstallprompt` en `window.__pwaInstallPrompt` antes de la hidratación y `PwaInstall` lo consume; el botón no depende de que el evento llegue después del montaje.
- [ ] En iPhone/iPad, **Add to Home Screen** está disponible y la app abre en standalone con el icono correcto.
- [ ] El banner **You're offline — showing saved pages** aparece al perder conexión, enlaza a `/offline/` con navegación completa y se oculta al reconectar.
- [ ] Al pulsar un enlace no visitado sin conexión, el usuario termina en `/offline/`; no ve una pantalla de error genérica.
- [ ] Una ficha visitada antes de perder conexión se abre offline tras recargar.
- [ ] La navegación cliente entre dos fichas ya visitadas funciona offline (payloads RSC cacheados).
- [ ] **View More** sin conexión mantiene las historias visibles y muestra el mensaje de fallo; no hay error no capturado en consola.
- [ ] `/api/`, `/admin/` y `/search/` nunca se sirven desde caché, ni siquiera tras visitarlos online.
- [ ] `POST /api/views/` sigue funcionando online y no aparece en Cache Storage.
- [ ] Cache Storage no contiene entradas de `googlesyndication`, `doubleclick`, `google-analytics`, `googletagmanager`, `fundingchoicesmessages`, `translate.googleapis` ni `youtube-nocookie`.
- [ ] El log de Serwist reporta un precache de menos de 5 MB; no incluye portadas, imágenes de historias, `/screenshots/` ni mapas de fuente.
- [ ] Tras un nuevo deploy, el aviso **Refresh** aparece, activa el nuevo service worker y la página recarga sin errores de chunks.
- [ ] Al activarse una nueva revisión se borran las cachés `sbs-pages-*`, `sbs-rsc-*` y `sbs-rsc-prefetch-*` antiguas; `sbs-static`, `sbs-fonts`, `sbs-images` y `sbs-misc` se conservan.
- [ ] `PWA_KILL_SWITCH=true npm run build` sirve un `/serwist/sw.js` que limpia cachés y se desregistra; el runbook documenta cómo publicarlo y cómo verificar que el sitio volvió a modo red.
- [ ] Anuncios, GA4 y CMP siguen funcionando online sin cambios visibles.
- [ ] `/offline/` responde con `noindex` y `/offline/` y `/serwist/` están en `disallow` de `robots.txt`.
- [ ] Los eventos PWA aparecen en GA4 DebugView cuando GA4 está configurado; `pwa_install_available` distingue `chromium` e `ios`; `pwa_install_prompt` incluye `accepted`, `dismissed` e `instructions_opened`; `pwa_launch` detecta Android y iOS standalone.
- [ ] `pwa_launch` no se pierde si GA4 carga después del montaje: `trackEvent` encola en `window.dataLayer` cuando `gtag` aún no existe.
- [ ] `docs/operacion/07-pwa.md` incluye la línea base, los indicadores a 28 días, la regla de revisión y los límites de iOS (sin `appinstalled` y posible desalojo de caché).
- [ ] No hay regresiones visuales en header, footer, fichas ni páginas de banda; el botón de instalación y el banner son accesibles por teclado y tienen nombre accesible.
- [ ] `docs/operacion/07-pwa.md` explica cómo verificar, actualizar y desregistrar el service worker.

## Decisiones

- **Sí:** Serwist con `@serwist/turbopack`. Next.js 16 compila con Turbopack por defecto; la integración de webpack obligaría a cambiar el build y la de Turbopack es la ruta mantenida.
- **Sí:** cachear páginas visitadas y RSC, no el sitio completo. Da offline útil con una instalación ligera; precargar 214 URLs castiga al usuario y al servidor.
- **Sí:** `NetworkFirst` con 3 s para páginas y RSC. Con conexión siempre gana la versión fresca; sin conexión se sirve lo último visitado.
- **Sí:** `runtimeCaching` propio en lugar de `defaultCache`. El default cachea cross-origin, y aquí eso incluye anuncios y analítica.
- **Sí:** `NetworkOnly` para `/api/`, `/admin/`, `/search/` y terceros. Protege el contador de visitas, el panel, la privacidad y las políticas de AdSense.
- **Sí:** versión de caché por `revision` de build, pero solo para HTML y RSC. Evita HTML viejo sin borrar portadas, fuentes y JS que siguen siendo útiles.
- **Sí:** calentar `/` en la caché de páginas durante el `install`, no en el precache de Serwist. Sin la home, una instalación desde una ficha puede abrir offline en una pantalla de error; dentro del precache, la home quedaría congelada.
- **Sí:** `/offline/` en lugar de `/~offline`. Respeta `trailingSlash: true` y evita precachear una redirección.
- **Sí:** `skipWaiting: false` con aviso **Refresh**. Evita mezclar HTML viejo con JS nuevo y deja la decisión al usuario.
- **Sí:** instalación desde el footer, sin banner automático. Es descubrible sin interrumpir la lectura.
- **Sí:** capturar `beforeinstallprompt` con un script inline antes de la hidratación. Si se pierde el evento, el botón no aparece hasta la siguiente visita.
- **Sí:** banner **You're offline** en flujo, no fijo. Explica el estado sin tapar contenido ni el botón de favoritos.
- **Sí:** manejo de error en **View More**. Una página cacheada no debe romperse por una petición de API que no puede completarse.
- **Sí:** enlaces de recuperación con navegación completa (`<a>`, no `next/link`). El banner y `/offline/` no pueden depender de un RSC que quizá no esté cacheado.
- **Sí:** SW de emergencia con `PWA_KILL_SWITCH`. Un service worker defectuoso no puede depender de que el usuario sepa abrir DevTools.
- **Sí:** revisión a 28 días con install rate, adopción y volumen. La PWA no se evalúa por intuición.
- **Sí:** encolar eventos PWA en `window.dataLayer` si `gtag` aún no existe. Es una cola en memoria hasta que GA4 carga, no una cola offline persistente.
- **Sí:** no cachear terceros. Un anuncio servido desde caché es una impresión inválida y un problema de consentimiento.
- **Sí:** no precachear portadas ni imágenes de historias. Se cargan con `StaleWhileRevalidate` cuando el usuario las ve.
- **No:** cola local de `views` o eventos offline. Añade doble conteo y entra en background sync; se acepta el subconteo.
- **No:** push notifications, background sync ni periodic sync. Requieren backend, permisos y una estrategia de contenido propia.
- **No:** empaquetado para tiendas. La PWA web cubre el objetivo y no añade un pipeline nativo.
- **No:** prometer el prompt de instalación en la primera visita. El navegador decide cuándo dispara `beforeinstallprompt`.
- **No:** cambiar URLs, `trailingSlash`, canonical o sitemap. La PWA es una capa de entrega, no una migración de rutas.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Se cachean scripts o creatividades de AdSense y se sirven impresiones inválidas | Regla `NetworkOnly` para todo lo cross-origin; verificación de Cache Storage en los criterios. |
| El HTML cacheado apunta a chunks eliminados tras un deploy | Cachés de páginas/RSC versionadas por `revision`, limpieza en `activate` y aviso **Refresh**. |
| El usuario ve contenido viejo porque la caché responde antes que la red | `NetworkFirst` con timeout de 3 s; la caché solo gana sin conexión o con red muy lenta. |
| La navegación cliente falla offline por no cachear RSC | Los payloads RSC se cachean con la misma estrategia que el documento; el fallback es navegación completa a `/offline/`. |
| Cachear RSC devuelve un payload de otro router state o build | La caché incluye `_rsc` en la URL y se versiona por build; se prueba la navegación cliente entre fichas. |
| El precache crece sin control y la instalación tarda | `globPatterns` acotado, límite de 2 MB por archivo y presupuesto total < 5 MB verificado en el log de build. |
| El SW interfiere en desarrollo y sirve versiones viejas | Registro desactivado cuando `NODE_ENV !== "production"`. |
| `/serwist/sw.js` redirige por `trailingSlash` y el registro falla | El último segmento tiene punto; Next lo trata como archivo. Se verifica 200 sin 308. |
| El service worker se queda en estado `waiting` y el usuario nunca actualiza | Aviso visible con **Refresh** en cada deploy; **Later** solo pospone. |
| Un SW defectuoso deja a los usuarios con caché rota | `PWA_KILL_SWITCH` publica un SW que limpia cachés y se desregistra; el runbook tiene el procedimiento. |
| El kill switch se queda activado y el sitio pierde la PWA | Se elimina `PWA_KILL_SWITCH` del entorno en el deploy siguiente y se verifica que `/serwist/sw.js` vuelve al SW normal. |
| Chrome no dispara `beforeinstallprompt` en la primera visita | El botón es progresivo; la aceptación exige probar tras recargar y el menú del navegador sigue funcionando. |
| iOS no dispara `appinstalled` y puede desalojar Cache Storage tras días sin uso | Se documenta; la instalación iOS se infiere de `pwa_launch` y el offline es best-effort. |
| Los navegadores in-app no permiten instalar | La guía solo se muestra cuando aplica; no se promete instalación en Instagram/TikTok/Facebook. |
| GA4 subestima visitas offline o el contador de views no sube sin red | Se documenta como límite; no se cachea el `POST`, no se encola `views` y no se inventan métricas. |
| La adopción es baja y la PWA no aporta | Revisión a 28 días con install rate y lanzamientos; si hay < 5 lanzamientos, no se invierte en push ni app nativa. |
| `pwa_launch` se pierde porque GA4 carga después del arranque | `trackEvent` encola en `window.dataLayer`; si GA nunca carga, el evento se descarta y se documenta. |
| La CMP o Google Translate no funcionan offline | Son cross-origin y quedan en `NetworkOnly`; offline se muestra el contenido original en inglés y no se bloquea la lectura. |
| El build de Railway no tiene `git` o no expone el SHA | Se usa `RAILWAY_GIT_COMMIT_SHA`, luego `git`, y por último un valor estable del build; siempre hay revisión. |
| Una actualización de Serwist rompe la integración con Next | Versión 9.x fijada y build de verificación antes de desplegar. |

## Verificación de implementación (2026-12-04)

Rama: `spec-21-pwa-instalable-lectura-offline`.

- `npm run build`: 265 páginas generadas, `/serwist/sw.js` estático, sin errores.
- `npx tsc --noEmit`: sin errores.
- `npm run lint`: 0 errores (4 warnings preexistentes de `<img>` y `location.assign`).
- `npm test`: 83 pruebas, incluidas las 3 de `src/lib/pwa.test.ts`.
- Log de Serwist: **58 entradas de precache, 1370.42 KiB**; sin portadas,
  imágenes de historias ni bands.
- `curl -I /serwist/sw.js`: 200 directo, `application/javascript`,
  `Service-Worker-Allowed: /`, `Cache-Control: no-cache, no-store,
  must-revalidate`, `X-Robots-Tag: noindex`.
- `curl -I /manifest.webmanifest`: 200, `application/manifest+json`.
- Chrome headless con CDP: service worker activo en scope `/`; offline abren
  home, ficha visitada y `/about/`; `/contact/` no visitada muestra
  `/offline/`; la navegación cliente atrás/adelante entre home y una ficha
  funciona offline; Cache Storage solo contiene `localhost`, sin AdSense, GA4,
  GTM, CMP, Translate, YouTube, `/api/`, `/admin/` ni `/search/`.
- `PWA_KILL_SWITCH=true npm run build`: genera un SW de 247 bytes con
  `skipWaiting` + `registration.unregister` y sin cachés `sbs-*`.

## Qué **no** entra en esta spec

- Push notifications, Web Push y permisos de notificación.
- Background Sync, Periodic Sync y reintento de escrituras offline.
- Cola local de `views` o eventos para enviarlos al reconectar.
- Búsqueda, favoritos editables, vídeos o traducción sin conexión.
- Precarga del sitio completo o de todas las portadas.
- Empaquetado para App Store o Play Store.
- Instalación en navegadores in-app.
- Cambios de diseño visual fuera del botón de instalación, el banner offline y el aviso de actualización.
- Cachear AdSense, GA4, GTM, CMP, Google Translate o YouTube.
- Cambios de schema, URLs, canonical, sitemap o redirecciones legacy.

Cada uno, si llega, va en su propia spec.
