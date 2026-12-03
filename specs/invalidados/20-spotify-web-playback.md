# SPEC 20 — Reproducción de canciones con Spotify Web Playback SDK

> **Estado:** Invalidado (2026-12-03)
> **Motivo:** el Web Playback SDK exige una cuenta **Spotify Premium activa** en el usuario que reproduce, y el propietario del proyecto no tiene Premium. Sin esa suscripción el SDK no transmite audio y la funcionalidad no se puede ofrecer a los visitantes.
> **Reemplazado por:** reproductor embebido de **YouTube** en el sitio. La base ya existe en el reproductor de favoritos (SPEC 15); no hay una spec nueva todavía.
> **NO IMPLEMENTAR.** No llegó a escribirse código ni a crearse la spec completa: solo se prepararon variables de entorno, que se revirtieron.
> **Fecha:** 2026-12-03
> **Objetivo original:** Permitir que el visitante escuche la canción de cada ficha dentro del sitio con el Spotify Web Playback SDK, sin salir a Spotify.

## Por qué se invalida

1. **Premium es requisito del oyente, no solo del dueño de la app.** El Web Playback SDK reproduce audio únicamente en cuentas Premium. Un visitante con cuenta gratuita no puede escuchar, y no hay forma de habilitarlo desde el código ni desde el dashboard.
2. **El dueño de la app tampoco tiene Premium.** Desde el 11 de febrero de 2026 Spotify exige Premium al propietario para habilitar Web API/Web Playback en el dashboard. La SDK se llegó a activar, pero sin Premium la reproducción no funciona.
3. **El costo no se justifica para el objetivo.** El sitio necesita que la gente escuche la canción, no integración con la cuenta de Spotify del visitante. El reproductor embebido de YouTube ya cumple eso sin login, sin Premium y sin OAuth.

## Qué se llegó a hacer

| Artefacto | Estado |
| --- | --- |
| `.env.example` | Se añadió un bloque `SPOTIFY_PLAYBACK_*` y se revirtió. El archivo quedó igual que en el repositorio (sin diff). |
| Código (`src/`, rutas API) | Nada. |
| Base de datos / migraciones | Nada. |
| Spec aprobada | No existió. Este archivo es solo el registro de la decisión. |
| Credenciales reales | Ninguna. No hay `SPOTIFY_*` en `.env` ni en `.env.example`. |

## Decisión

- **No** implementar Spotify Web Playback en el sitio.
- **No** pedir login de Spotify ni gestionar tokens de usuario.
- **Sí** priorizar el reproductor embebido de YouTube para escuchar las canciones dentro de las fichas, reutilizando el patrón del reproductor de favoritos (SPEC 15).
- Los visitantes sin Premium quedan cubiertos por YouTube; no se necesita un fallback adicional por cuenta.
- La app de Spotify creada para playback puede quedar sin uso o eliminarse en el dashboard. No se guardan sus credenciales.
- Si en el futuro el proyecto obtiene Premium y quiere retomar la idea, se abre una **spec nueva**. Esta no se reabre.

## Alcance que se habría necesitado (solo referencia histórica)

- OAuth de usuario con Authorization Code (o PKCE) y una app de Spotify separada.
- Scopes `streaming`, `user-read-email`, `user-read-private`, `user-read-playback-state` y `user-modify-playback-state`.
- Variables `SPOTIFY_PLAYBACK_CLIENT_ID`, `SPOTIFY_PLAYBACK_CLIENT_SECRET` y `SPOTIFY_PLAYBACK_REDIRECT_URI`.
- Un reproductor web persistente, manejo de dispositivos y estados de error para cuentas sin Premium.

No se implementó ninguno de estos puntos.

## Criterios de aceptación (histórico)

- [x] La decisión de no usar Spotify Web Playback queda registrada con su motivo.
- [x] `.env.example` no contiene variables `SPOTIFY_PLAYBACK_*` ni credenciales de Spotify.
- [x] No hay código, rutas ni migraciones asociadas a playback de Spotify.
- [x] La prioridad para escuchar canciones queda fijada en el reproductor embebido de YouTube.
