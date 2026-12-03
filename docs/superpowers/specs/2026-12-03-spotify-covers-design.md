# Portadas de álbum desde Spotify — Diseño

> **Estado:** Superado por el grilling del 2026-12-03
> **Fecha:** 2026-12-03
> **Spec relacionada:** `specs/19-portadas-album-desde-spotify.md` (fuente de verdad)

> **Nota:** este documento recoge el diseño inicial (solo las 4 faltantes, sin backup). El grilling del 2026-12-03 amplió el alcance a las 24 portadas de baja resolución, añadió backup/restore, desempate de ediciones y ejecución local. La spec `specs/19-portadas-album-desde-spotify.md` prevalece sobre este documento.

## Intención

Dejar de descargar y subir a mano el arte de cada álbum. Un script consulta la
API pública de Spotify, empareja cada álbum de la base por banda + título + año,
descarga la portada de 640 px y la guarda con el mismo pipeline WebP que usa el
formulario de administración.

## Objetivos

- Rellenar automáticamente las portadas que faltan (`cover_data IS NULL`).
- Poder reemplazar portadas existentes con `--force`.
- Reutilizar `processAlbumCover` (máx. 1200 px, WebP calidad 82/75, 1 MiB).
- Dejar un informe claro de emparejados, ambiguos y no encontrados.
- Ser idempotente y seguro: sin credenciales no escribe nada.

## No objetivos

- No se añade una columna `spotify_url` ni se muestra Spotify en la web.
- No se guardan archivos en `public/`: la app sirve las portadas desde
  `albums.cover_data`, como hoy.
- No se automatiza el `context` ni el resto de metadatos.
- No se toca el formulario de administración.

## Restricción encontrada

Spotify no permite buscar sin credenciales: la página de búsqueda es
JavaScript, el token anónimo responde `403` y el endpoint interno `401`. Por eso
se usa la API oficial con el flujo **Client Credentials** (solo catálogo
público, sin login de usuario).

## Enfoque elegido

**API oficial de Spotify (Client Credentials).** Requiere una app gratuita y
dos variables de entorno. Es la única vía fiable para emparejar y sirve también
para álbumes futuros.

Alternativas descartadas: MusicBrainz (cobertura incompleta, 1 req/s) y
Deezer/iTunes (la portada no saldría del CDN de Spotify).

## Cómo funciona

Comando:

```bash
npx tsx scripts/fetch-spotify-covers.ts [--dry-run] [--force] [--only=<band>/<album>]
```

1. Carga `.env`/`.env.local`, obtiene un token con `grant_type=client_credentials`
   y lo reutiliza hasta que caduque.
2. Lee `albums` + `bands`. Por defecto omite los que ya tienen `cover_data`.
3. Busca en `GET /v1/search?type=album&limit=10&market=US` con
   `album:"<título>" artist:"<banda>"`; si no hay resultados, reintenta sin los
   filtros de campo.
4. Puntúa cada candidato y elige el mejor:
   - título normalizado (minúsculas, sin tildes ni puntuación) exacto: +50;
     empieza por / contiene: +30 / +15;
   - artista normalizado exacto: +40; contiene: +20; sin coincidencia: se
     descarta;
   - año exacto: +10; ±1: +5;
   - `album_type = album`: +5; `compilation`: −5; `single`: −20;
   - penaliza `karaoke`, `tribute`, `cover`, `instrumental`, `remix`, `live`;
     `deluxe`/`remastered` resta poco para preferir la edición estándar.
   - Umbral mínimo y margen sobre el segundo; si no se supera, se marca
     **ambiguo** y no se escribe.
5. Descarga `images[0].url` (640×640), valida firma de bytes y dimensiones,
   procesa con `processAlbumCover` y actualiza `cover_data`, `cover_mime`,
   `cover_path = ''` y `updated_at`.
6. Imprime un resumen: guardadas, omitidas por tener portada, ambiguas, sin
   resultado y errores. `--dry-run` muestra el match sin descargar ni escribir.

### Excepciones manuales

`scripts/spotify-overrides.json` permite fijar un álbum concreto cuando el
emparejamiento falla o es ambiguo:

```json
{
  "michael-jackson/we-are-the-world-u-s-a-for-africa": "https://open.spotify.com/album/..."
}
```

Se aplica antes de buscar y evita que una excepción rompa el resto.

### Errores y reintentos

- Token inválido: se renueva una vez.
- `429`: espera `Retry-After` y reintenta.
- Red/timeout al descargar: 3 intentos con espera creciente.
- Un álbum que falla no detiene el resto; se reporta al final.

## Archivos

- Crear `scripts/fetch-spotify-covers.ts` (cliente API + descarga + escritura).
- Crear `src/lib/spotify-match.ts` (normalización y puntuación puras).
- Crear `src/lib/spotify-match.test.ts` (casos exactos, deluxe, artista
  incorrecto, año, `G N' R Lies`, karaoke, empate ambiguo).
- Crear `scripts/spotify-overrides.json` (vacío con un ejemplo comentado).
- Crear `docs/operacion/03-portadas-spotify.md` (alta de la app, variables,
  comandos, límites y nota de derechos).
- Modificar `.env.example` (`SPOTIFY_CLIENT_ID=`, `SPOTIFY_CLIENT_SECRET=`).
- Modificar `package.json` (`test` incluye el nuevo test; script
  `covers:spotify`).

## Verificación

1. `npm test` y `npx tsc --noEmit` sin errores.
2. Con credenciales, `--dry-run` sobre los 4 álbumes sin portada
   (*Dangerous*, *In Utero*, *Hot Space*, *Beggars Banquet*): el informe debe
   mostrar el álbum de Spotify esperado, sin escribir.
3. Ejecución real: las 4 portadas quedan con `cover_mime = image/webp`,
   `/media/albums/{id}/cover/` responde `200` y las páginas de álbum las
   muestran.
4. `--force --dry-run` sobre los 32 para revisar que el emparejamiento no
   confunde ediciones antes de reemplazar nada.

## Decisiones y dudas

- **Alcance por defecto:** solo rellena portadas faltantes. `--force` reemplaza
  las 28 existentes; no se ejecutará sin revisar antes el `--dry-run`.
- **Copia en el repo:** las imágenes quedan en Postgres, no como archivos
  versionados. Si se quiere además una copia en `public/albums/`, es un añadido
  posterior.
- **Derechos:** el script no cambia el estatus legal de las portadas; se asume
  el mismo uso que ya se hace hoy (ver `specs/18`).
