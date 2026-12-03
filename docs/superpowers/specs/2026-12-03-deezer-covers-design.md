# Portadas automáticas desde Deezer — Diseño

> **Estado:** Aprobado e implementado (2026-12-03)
> **Sustituye al proveedor de:** `specs/19-portadas-album-desde-spotify.md`
> **Decisión del usuario:** opción D, cambiar de Spotify a una fuente sin credenciales.

## Intención

Spotify bloquea la creación de apps Web API si la cuenta no tiene Premium
(requisito de febrero de 2026). En vez de pagar una suscripción para un script
de mantenimiento, se cambia la fuente a **Deezer**, que no pide credenciales y
devuelve portadas de **1000×1000**. El resto del proceso —emparejamiento,
WebP, backup, restore y modos de ejecución— se conserva.

## Objetivos

- Rellenar las 4 portadas faltantes y reemplazar las 24 por debajo de 640 px.
- No pedir credenciales, cuenta Premium ni variables nuevas de entorno.
- Mantener el emparejamiento por banda, título y año, con umbral y revisión por
  `--dry-run`.
- Mantener el backup en `scripts/.backups/` y el restore sin red.
- Conservar las 4 portadas de 1000/1200 px.

## No objetivos

- No dejar Spotify como proveedor alternativo en esta pasada.
- No añadir UI, columnas ni rutas nuevas.
- No usar hashes perceptuales ni comparar imágenes.
- No añadir álbumes, cambiar nombres, años ni URLs de YouTube.

## Restricciones

- `cover_data`/`cover_mime` siguen siendo la persistencia (SPEC 14).
- Toda imagen pasa por `processAlbumCover` (máx. 1200 px, WebP 82/75, 1 MiB).
- El script es local; no corre en Railway ni en el admin.
- Deezer limita a ~50 peticiones cada 5 s. El flujo de abajo usa ~16 por
  ejecución completa, así que sobra margen.
- Los derechos del arte no cambian con el proveedor: se mantiene el uso
  editorial ya documentado en la SPEC 18.

## Alternativas consideradas

| Proveedor | Resultado de la prueba real | Decisión |
| --- | --- | --- |
| **Deezer** | 8/8 bandas y 32/32 álbumes; `cover_xl` 1000×1000 verificado; `release_date` y `record_type` presentes. | **Elegido** |
| iTunes Search | Sin auth, pero la relevancia no encuentra *Nevermind* de Nirvana ni en el top 50; devuelve singles y tributos. | Descartado |
| MusicBrainz + CAA | Datos abiertos y edición canónica, pero 1 req/s y muchas portadas a 500 px o inexistentes. | Descartado |

## Cómo funciona

1. **Banda → artista.** `GET /search/artist?q=<banda>` y se elige el artista
   cuyo nombre normalizado coincide exacto. Si no hay, se cae a
   `/search/album?q=<título> <banda>` como respaldo.
2. **Artista → álbumes.** `GET /artist/{id}/albums?limit=100`, siguiendo el
   campo `next` si hay más páginas. Cada álbum ya trae `title`, `release_date`,
   `record_type`, `cover_xl` y `artist`.
3. **Filtro local.** Se normaliza el título y se descartan los que no
   coinciden (exacto, empieza por o contiene). Se exige artista normalizado
   exacto, como hasta ahora.
4. **Puntuación.** Igual que la SPEC 19: base 40, título 50/35/20, año 10/5/2,
   tipo +5/−5/−40, sospechosos `0`, edición −3, umbral 70, margen 10.
5. **Desempate.** Año más cercano → fecha de lanzamiento más antigua → tipo →
   **menos palabras de edición** → **título normalizado más corto**. Si sigue
   empatado, `null` (`AMBIGUOUS`).
6. **Override.** `scripts/album-overrides.json` sigue siendo
   `{ "<banda>/<album>": "<url o id de Deezer>" }`; el álbum se pide a
   `/album/{id}` y puntúa 100. *We Are the World* apunta al single de 1985
   (`https://www.deezer.com/album/1017305`).
7. **Descarga y guardado.** `cover_xl` con el mismo User-Agent, timeout de 15 s,
   3 intentos, validación de 2 MiB/firma/≥300×300, `processAlbumCover` y
   `UPDATE` de `cover_data`, `cover_mime`, `cover_path = ""`, `updated_at`.

### Cambios de emparejamiento justificados por Deezer

Deezer casi no conserva la edición original: *Nevermind* solo está como
Remastered/Deluxe/Super Deluxe de 2011. Sin ajustes, el año no desempata y
varios álbumes saldrían `AMBIGUOUS`. Por eso:

- Se añade `mix` a las palabras de edición (cubre *Let It Be (2021 Mix)*).
- El desempate final prefiere el título más limpio y corto
  (*Nevermind (Remastered)* sobre *Deluxe*; *Physical Graffiti (Remaster)*
  sobre *1994 Remaster*).
- El `release_date` de Deezer es el de la reedición; el año solo suma cuando
  coincide, y el título sostiene el match cuando no.

## Archivos

| Acción | Archivo |
| --- | --- |
| Renombrar | `src/lib/spotify-match.ts` → `src/lib/album-match.ts` (`AlbumCandidate`, `AlbumMatch`, `AlbumTarget`) |
| Renombrar | `src/lib/spotify-match.test.ts` → `src/lib/album-match.test.ts` |
| Renombrar | `scripts/fetch-spotify-covers.ts` → `scripts/fetch-album-covers.ts` |
| Renombrar | `scripts/spotify-overrides.json` → `scripts/album-overrides.json` |
| Renombrar | `docs/operacion/03-portadas-spotify.md` → `docs/operacion/03-portadas-album.md` |
| Editar | `package.json` (`covers:fetch`, `test`), `.env.example` (quitar Spotify), `.gitignore` (sin cambios), `docs/README.md`, `CLAUDE.md` |
| Enmendar | `specs/19-portadas-album-desde-spotify.md` → `specs/19-portadas-album-automaticas.md` (misma spec, proveedor Deezer) |

El backup se renombra a `scripts/.backups/album-covers-<timestamp>/`; el
`manifest.json` y las líneas `SAVE`, `REPLACE`, `SKIP`, `MISS`, `AMBIGUOUS`,
`RESTORE`, `ERROR` no cambian.

## Verificación

- Tests puros del emparejamiento, incluidos los casos nuevos de desempate.
- `--help`, sin red ni credenciales, y `--restore` con un backup sintético.
- Dry-run real contra Deezer: 4 `SAVE` + 24 `REPLACE` + 4 `SKIP (>=640)`,
  revisando que cada URL sea el álbum correcto.
- Ejecución real: 32 portadas, 0 placeholders, las 28 nuevas a 1000×1000, las 4
  de GNR intactas.
- `npm test`, `npx tsc --noEmit`, `npm run lint` y `npm run build`.

## Pendiente de decisión

Nada bloqueante. Las llamadas que quedan al builder: nombres exactos de
comandos y archivos (propuestos arriba), y si el dry-run debe cachear la lista
de álbumes por banda durante la ejecución (sí, para no repetir peticiones).
