# Taxonomía de eventos

> **Estado:** Vigente
> **Última actualización:** 2026-12-18
> **Responsable:** analítica / desarrollo

## Convenciones

- Nombres en `snake_case`, en inglés, sin abreviaturas.
- Un evento = una acción del usuario, no un cambio de estado interno.
- Parámetros con el mismo nombre significan lo mismo en todos los eventos.
- No se envían datos personales, correos, nombres ni texto libre del usuario.
- Los eventos nuevos se añaden a este documento **antes** de implementarse.

## Eventos implementados

### `page_view`

- **Origen:** automático de GA4 (`@next/third-parties`).
- **Cuándo:** cada navegación. En App Router se registra también el cambio de
  ruta.
- **Parámetros:** los estándar de GA4 (`page_location`, `page_title`,
  `page_referrer`).

### `view_more`

- **Origen:** `src/shared/sections/StoryGrid.tsx`.
- **Cuándo:** el usuario pulsa «View More» y la petición devuelve resultados.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `section` | string | Título visible de la sección (`Recent Articles`, `Most Popular Songs`, `Results for "..."`). |
  | `offset` | number | Número de fichas ya cargadas antes de la petición. |
  | `results_returned` | number | Fichas devueltas por la API. |

- **Uso:** mide profundidad de exploración. Un `offset` alto indica interés; una
  caída de `view_more` tras un cambio de layout indica fricción.

### `youtube_banner_click`

- **Origen:** `src/shared/sections/YoutubeBanner.tsx` (home) y
  `src/shared/sections/YoutubeChannelPromo.tsx` (ficha de canción, SPEC 11).
- **Cuándo:** clic en el banner de imagen del home o en la tarjeta del canal de
  la ficha de canción.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `link_url` | string | URL de destino real (`@StoriesBehindTheSongs` o `@WhatAShowMexico` según el idioma activo). |
  | `location` | string | Ubicación del banner (`youtube_banner` en el home, `story_channel_promo` en la ficha). |

- **Uso:** mide el puente entre el sitio y el canal. Es un objetivo de negocio
  secundario, no una conversión. El parámetro `location` separa el banner de
  marca del home de la promo contextual del artículo.

### `video_play`

- **Origen:** `src/shared/ui/VideoFacade.tsx` (fachada de YouTube de la SPEC 22).
- **Cuándo:** el usuario pulsa la miniatura y el iframe `youtube-nocookie.com`
  se inserta. No se emite desde el reproductor de favoritos, que ya se abre por
  una acción explícita.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `youtube_id` | string | ID de 11 caracteres del video. Ausente cuando se reproduce una playlist desde la fachada; **presente** cuando se elige una pista del `Tracklist` de un álbum (SPEC 37), junto con `youtube_playlist_id`. |
  | `youtube_playlist_id` | string | ID de la playlist cuando la fachada abre una playlist de álbum (p. ej. `OLAK5uy_…`) o cuando el clic viene del `Tracklist` (SPEC 37). Ausente en videos individuales. |
  | `location` | string | `story_video` (ficha), `album_video` (álbum), `video_page` (`/videos/`), `short_page` (`/videoclip/`) o `top_beatles_songs` (`/top-the-beatles-songs/`, SPEC 32). |

- **Uso:** mide cuánta gente reproduce desde la fachada o elige una pista del
  `Tracklist` (SPEC 37). En `album_video` pueden venir ambos ids cuando la
  reproducción empieza por una canción de la lista. Sin JavaScript el clic abre
  YouTube y el evento no se emite; esa diferencia es esperada, no una pérdida
  de datos que se pueda corregir en el cliente.

### `short_to_story`

- **Origen:** `src/shared/ui/TrackedLinkButton.tsx` (página del short de la
  SPEC 24 y botón `Read the story` de `/top-the-beatles-songs/` de la SPEC 32).
- **Cuándo:** el usuario pulsa **Read the full story** en
  `/videoclip/{banda}/{canción}/` o **Read the story** en una tarjeta de
  `/top-the-beatles-songs/` y navega a `/read/{banda}/{canción}/`.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `youtube_id` | string | ID de 11 caracteres del short. |
  | `band` | string | Slug de la banda. |
  | `song` | string | Slug de la canción. |
  | `location` | string | `short_page` en `/videoclip/` o `top_beatles_songs` en `/top-the-beatles-songs/` (SPEC 32). |

- **Uso:** es el criterio de éxito de la SPEC 24: mide si la página del short
  lleva al artículo. Se emite antes de navegar; los clics con modificador
  también cuentan.

### `add_to_favorites`

- **Origen:** `src/shared/favorites/FavoriteButton.tsx`.
- **Cuándo:** el usuario guarda una canción desde la ficha y la escritura de la cookie termina bien.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `source` | string | Siempre `story_hero` en esta versión. |
  | `total` | number | Número de favoritos después de guardar. |

- **Uso:** mide la adopción de "Mis favoritos". No envía el nombre de la canción ni datos personales.

### `remove_from_favorites`

- **Origen:** `src/shared/favorites/FavoriteButton.tsx` y `src/shared/favorites/FavoritesView.tsx`.
- **Cuándo:** el usuario quita un favorito desde la ficha, desde la tarjeta de `/favorites/` o con **Clear all**.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `source` | string | `story_hero`, `favorites_page` o `clear_all`. |
  | `total` | number | Número de favoritos que quedan después de la acción. |

- **Uso:** distingue el borrado puntual del vaciado completo. Un `total` alto en `clear_all` indica una lista larga descartada de golpe.

### `open_favorites`

- **Origen:** `src/shared/favorites/FavoritesFab.tsx`.
- **Cuándo:** el usuario pulsa el botón flotante de la estrella para abrir `/favorites/`.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `total` | number | Número de favoritos en el momento del clic. |

- **Uso:** mide cuánta gente vuelve a su lista guardada. Las visitas directas a `/favorites/` ya quedan cubiertas por `page_view`; este evento solo cuenta el acceso desde el botón flotante.

### `ai_referral`

- **Origen:** `src/shared/analytics/AiReferralTracker.tsx`, con el mapa puro de `src/lib/ai-referrals.ts`.
- **Cuándo:** la primera carga de una página cuyo `document.referrer` pertenece a un asistente de IA conocido. Se emite una vez por carga; no se guarda el referrer completo.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `source` | string | `chatgpt`, `perplexity`, `gemini`, `copilot`, `claude` u `other`. |
  | `landing_path` | string | Ruta de entrada (`window.location.pathname`), sin query ni datos personales. |

- **Uso:** separa el tráfico citado por asistentes del tráfico orgánico clásico. Un referrer vacío o una búsqueda normal no emiten el evento. No crea cookies nuevas.

### `pwa_install_available`

- **Origen:** `src/shared/pwa/usePwaInstall.ts` (footer y campana).
- **Cuándo:** la UI de instalación queda disponible: `beforeinstallprompt` en Chromium o la guía **Add to Home Screen** en iOS. Se emite una vez por carga aunque footer y campana monten el hook.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `platform` | string | `chromium` o `ios`. |

- **Uso:** es el denominador del install rate. Si GA4 carga después del evento, se encola en `window.dataLayer`.

### `pwa_install_prompt`

- **Origen:** `src/shared/pwa/usePwaInstall.ts` (footer y campana).
- **Cuándo:** el usuario acepta o descarta el prompt de Chromium, o abre la guía de iOS.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `outcome` | string | `accepted`, `dismissed` o `instructions_opened`. |

- **Uso:** mide la aceptación explícita del prompt. No cuenta instalaciones hechas desde el menú del navegador.

### `pwa_installed`

- **Origen:** `src/shared/pwa/usePwaInstall.ts` (footer y campana).
- **Cuándo:** el navegador dispara `appinstalled`. Se emite una vez por carga.
- **Parámetros:** ninguno.
- **Uso:** confirma la instalación en Chromium. Safari iOS no dispara este evento; allí la instalación se infiere de `pwa_launch`.

### `pwa_launch`

- **Origen:** `src/shared/pwa/PwaLaunchTracker.tsx`.
- **Cuándo:** la app se abre en modo standalone, una vez por sesión (`sessionStorage["sbs_pwa_launch_tracked"]`).
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `display_mode` | string | `standalone`. |

- **Uso:** mide adopción real. Detecta `display-mode: standalone` o `navigator.standalone` en iOS. Un lanzamiento completamente offline no se cuenta porque GA4 no carga.

### `notification_bell_click`

- **Origen:** `src/shared/pwa/NotificationBell.tsx`.
- **Cuándo:** el usuario pulsa la campana flotante.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `action` | string | `install`, `install_guide`, `alerts` o `alerts_on`. |

- **Uso:** mide el uso real de la campana, separado de los enlaces del footer. `install` y `install_guide` son intentos de instalar; `alerts` abre el alta y `alerts_on` abre el estado de suscripción para darse de baja.

### `push_alerts_available`

- **Origen:** `src/shared/pwa/PushAlerts.tsx`, `src/shared/pwa/PushAlertsCard.tsx` y `src/shared/pwa/NotificationBell.tsx`.
- **Cuándo:** el botón del footer, la tarjeta de la ficha o la campana queda visible por primera vez en la sesión para ese `placement`.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `platform` | string | `ios` u `other`. |
  | `placement` | string | `footer`, `article` o `fab`. |

- **Uso:** es el denominador de la adopción de push. Un `placement: article` sin `push_subscribed` indica que la tarjeta no convence; un `footer` alto con pocas altas indica que la vía permanente no se ve; `fab` separa la campana flotante.

### `push_permission_result`

- **Origen:** `src/shared/pwa/usePushAlerts.ts`.
- **Cuándo:** el navegador devuelve la respuesta al permiso de notificaciones.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `result` | string | `granted`, `denied` o `default`. |
  | `platform` | string | `ios` u `other`. |
  | `placement` | string | `footer`, `article` o `fab`. |

- **Uso:** separa el rechazo explícito (`denied`) del cierre del diálogo sin decidir (`default`). El permiso solo se pide tras un clic.

### `push_subscribed`

- **Origen:** `src/shared/pwa/usePushAlerts.ts`.
- **Cuándo:** el `POST /api/push/subscribe` termina bien y la suscripción queda guardada.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `platform` | string | `ios` u `other`. |
  | `placement` | string | `footer`, `article` o `fab`. |

- **Uso:** es la conversión real del alta. Si el `POST` falla, no se emite; la suscripción local se conserva para reintentar.

### `push_unsubscribed`

- **Origen:** `src/shared/pwa/usePushAlerts.ts`.
- **Cuándo:** el usuario pulsa **Turn off** y el `DELETE` responde bien.
- **Parámetros:** ninguno.
- **Uso:** mide la baja voluntaria. No distingue si el usuario vuelve a activarla más tarde.

### `push_alert_dismissed`

- **Origen:** `src/shared/pwa/PushAlertsCard.tsx`.
- **Cuándo:** el usuario pulsa **Not now** en la tarjeta de la ficha.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `placement` | string | Siempre `article`. |

- **Uso:** mide el rechazo a la tarjeta, no a las notificaciones. La tarjeta no vuelve a aparecer si `localStorage` conserva la decisión.

### `push_open`

- **Origen:** `src/shared/pwa/PushOpenTracker.tsx`.
- **Cuándo:** una página del sitio se abre con `utm_source=push`, una vez por etiqueta y sesión.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `notification_id` | string | `utm_content` saneado (`sbs-xxxxxxxx`); `push` si falta o no es válido. |

- **Uso:** atribuye la apertura al envío concreto. Un destino de YouTube no genera este evento porque el navegador sale del sitio; ese límite es deliberado y está documentado en la SPEC 26.

### `ad_slot_view`

- **Origen:** `src/shared/analytics/AdSlot.tsx` (SPEC 31). Lógica pura en
  `src/lib/ad-slot.ts`.
- **Cuándo:** el bloque de AdSense está **realmente visible**: al menos el 50 %
  de su caja en pantalla (`threshold: 0.5`, sin `rootMargin`). Se emite una sola
  vez por bloque y por página, aunque el bloque salga y vuelva a entrar.
- **No depende del `push`:** si el script de AdSense está bloqueado, el bloque
  sigue siendo visible y cuenta en el denominador. Ese es justamente el hueco
  que se quiere medir.
- **Parámetros:**

  | Parámetro | Tipo | Descripción |
  | --- | --- | --- |
  | `ad_slot` | string | ID numérico del bloque (`data-ad-slot`). |
  | `ad_format` | string | `auto`, `fluid` o `autorelaxed`. |
  | `ad_layout` | string | `in-article` cuando aplica; `none` en el resto. |
  | `page_path` | string | Pathname sin query (`/read/nirvana/polly/`). |

  **Dimensiones de evento (2026-12-28):** `ad_slot`, `ad_format` y
  `ad_layout` ya están registradas como dimensiones personalizadas de evento en
  GA4 (`customEvent:ad_slot`, `customEvent:ad_format`,
  `customEvent:ad_layout`); la Data API responde 200 y devuelve valores desde
  el **2026-12-23** (no rellena historial: antes de esa fecha aparece
  `(not set)`). Ventana 23–28 dic: 211/211 `ad_slot_view` con las tres
  informadas. `ad_impression` no lleva estos parámetros. El `layoutKey`
  del bloque in-feed no viaja en el evento, solo en el `<ins>`.

  `page_path` viaja como **campo de página** de GA4 (`dp`), no como
  `ep.page_path`: es un nombre que GA4 reserva y consume para atribuir el
  evento. En informes se lee con la dimensión estándar **Ruta de la página**,
  que es la que ya se usa en el resto del proyecto; no hace falta registrarla
  como dimensión personalizada. En la petición de red se ve así:

  ```text
  en=ad_slot_view&dp=%2Fread%2Fnirvana%2Fpolly%2F
    &ep.ad_slot=9211855669&ep.ad_format=fluid&ep.ad_layout=in-article
  ```

  (Verificado con Playwright y el colector de GA4 el 2026-12-11.)

- **Uso:** es el denominador del fill. `ad_impression` lo inyecta el vínculo
  AdSense–GA4 y solo existe cuando hay anuncio servido; `ad_slot_view` cuenta
  bloques que una persona tuvo en pantalla.

  ```text
  fill (impresiones por bloque visible) = ad_impression ÷ ad_slot_view
  ```

  Puede superar 1 cuando un bloque devuelve varios anuncios (multiplex,
  in-feed): al leerlo se acota a 1 y se anota el caso. El fill de peticiones
  (`requests` / `matched` / `impressions`) se lee con `sbs-adsense.run_report`
  (API de AdSense, dominio aislado) desde el 2026-12-28 y es el que separa «no
  se pide» de «se pide y no se ve».

## Eventos automáticos a activar en GA4

Se activan en **Administrador > Flujos de datos > Medición mejorada**, sin
código:

| Evento | Configuración | Por qué |
| --- | --- | --- |
| `scroll` | Umbral 90 % | Profundidad real de lectura en artículos largos. |
| `outbound_click` | Todos los dominios externos | Salidas a YouTube, redes y fuentes. |
| `site_search` | Parámetro de consulta `q` | Mide qué busca la gente dentro del sitio. |
| `form_submit` | Formulario de contacto | Detecta si el formulario funciona. |
| `file_download` | Desactivado | No hay descargas. |
| `video_engagement` | Activado si se embeben videos propios | Hoy los videos usan la fachada de `VideoFacade`; el clic se mide con `video_play`. |

## Eventos propuestos (no implementados)

| Evento | Cuándo | Para qué | Prioridad |
| --- | --- | --- | --- |
| `story_read_75` | 75 % de scroll en `/read/` | Medir lectura sin depender de `scroll` global | Media |
| `tag_click` | Clic en una pill de tag | Descubrir qué tags generan navegación | Baja |
| `band_click` | Clic en el logo/nombre de una banda | Medir el valor del enlazado a bandas | Baja |
| `newsletter_signup` | Alta en una lista (si existe) | Futuro canal propio | Baja |

## Qué no se mide

- Las vistas de `stories.views` no se envían como evento: el beacon a
  `/api/views/` solo incrementa el contador y devuelve el total. No toca GA4.
  `views` es una señal de popularidad con sus propios límites (ver
  [00-inventario-de-datos.md](00-inventario-de-datos.md)), no una métrica de
  tráfico.
- Las vistas de `albums.views` tampoco emiten evento de GA4: el beacon a
  `/api/album-views/` solo incrementa el contador del álbum y devuelve el total.
  La sección «Albums More Popular» de la portada no añade eventos de clic; su
  efecto se lee con las páginas vistas actuales de `/` y `/albums/*`.
- Ingresos por evento: AdSense no expone ingreso por evento en el cliente.
- Datos de menores o categorías sensibles: no aplica al contenido actual, pero
  se revisa si se publican historias con temáticas de riesgo.

## Validación

1. Abrir el sitio con la consola de red y confirmar la petición a
   `region1.google-analytics.com/g/collect`.
2. En GA4 > Informes > Tiempo real, ver el evento.
3. En DebugView, confirmar los parámetros.
4. Documentar aquí cualquier cambio de nombre o parámetro.
