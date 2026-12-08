# Runbook: short por canción

> **Estado:** Vigente
> **Última actualización:** 2026-12-08
> **Responsable:** desarrollo / SEO

## Qué hace

Cada canción con un short curado tiene una *watch page* en
`/videoclip/{banda}/{canción}/` con `VideoObject` propio, enlaces al artículo y
al vídeo largo, y entrada en `/sitemap.xml`. La primera entrega cubre las **8
canciones de Michael Jackson** con shorts del canal inglés
(`Stories behind the Songs`). Las demás bandas se abordan en una fase posterior
sin cambiar esta arquitectura.

Una canción abre la página solo si **los cinco campos** del short están
completos. Un `short_id` legacy sin metadata no abre página: conserva el `308` a
`/videos/`.

## URL y comportamiento

| Caso | Respuesta |
| --- | --- |
| Canción con short curado | `200` en `/videoclip/{banda}/{canción}/` |
| Canción sin short | `308` a `/videos/{banda}/{canción}/` |
| Banda o canción inexistente | `404` |
| `/videoclip/{banda}/{canción}` sin barra | `308` de normalización y después `200` o `308` a `/videos/` |

La canónica de la página es ella misma. `/videos/...` conserva la suya: son dos
vídeos distintos, no dos versiones del mismo. La regla legacy
`/videoclip/:band/:song/` se retiró de `src/lib/legacy-redirects.ts`; si
reapareciera en `next.config.ts`, taparía la ruta nueva.

## Modelo de datos

En `stories` (migración `drizzle/0005_overrated_starbolt.sql`):

| Campo | Uso |
| --- | --- |
| `short_id` | ID de YouTube del short. Ya existía en el dump legacy. |
| `short_title` | Título limpio y curado; página y `VideoObject.name`. |
| `short_description` | 1–2 frases; página, meta description y `VideoObject.description`. |
| `short_published_at` | `VideoObject.uploadDate`. Obligatorio. |
| `short_duration_seconds` | `VideoObject.duration` en ISO 8601. Obligatorio. |

`short_range` se conserva intacto y no se usa: su formato no está documentado.
El short es propiedad de `scripts/seed-shorts.ts`; `scripts/seed.ts` ya no
escribe `short_id` en las actualizaciones, así que un re-seed base no borra los
shorts curados.

## Inventario

- `content/shorts/source.json`: procedencia editorial. Una playlist **no
  listada** de YouTube (`playlistId`) y el `channel` del canal inglés. No se
  consulta en build ni en runtime.
- `content/shorts/en.json`: inventario congelado. Una fila por canción como
  máximo; `band` y `song` son los slugs de la base.
- `youtubeId` de 11 caracteres, `publishedAt` ISO 8601 con zona y
  `durationSeconds` entre 1 y 180 s. `title` ≤ 100 caracteres y `description`
  entre 40 y 300, únicos.
- `youtubeTitle` es opcional y solo guarda el título original de YouTube para
  trazabilidad.

Reglas para añadir o cambiar un short:

1. Subir el short al canal inglés y añadirlo a la playlist no listada.
2. Confirmar el mapeo `banda/canción` a mano; descartar otros artistas, vídeos
   largos o vídeos de otro canal.
3. Comprobar `youtubeId`, fecha de subida y duración en la página del vídeo.
4. Editar `content/shorts/en.json` con `title` y `description` curados.
5. Ejecutar `npm run shorts:seed` (dry-run) y revisar `SET`/`SKIP`.
6. Ejecutar `npm run shorts:seed -- --apply` y revisar el backup/manifiesto.
7. Verificar la URL, el sitemap y el Rich Results Test.

Si hay varios shorts de la misma canción, se elige uno como principal con el
equipo y se pregunta antes de congelar el JSON. Los demás no tienen página.

## Seed

```bash
npm run shorts:seed            # dry-run: valida el JSON y muestra SET/SKIP
npm run shorts:seed -- --apply # escribe y deja backup + manifiesto
```

- Valida **todo** el JSON antes de tocar la base y falla con la fila y el campo.
- Resuelve `(band, song)` contra `bands`/`stories`; si no existe, error y no
  escribe nada.
- Actualiza solo las filas que cambian. No borra shorts ausentes del JSON.
- Escribe `scripts/.backups/shorts-{timestamp}/backup.json` (valores anteriores)
  y `manifest.json` (campos cambiados, canal y procedencia).

Migración de esquema:

```bash
npx drizzle-kit generate   # ya generada: 0005_overrated_starbolt.sql
npx drizzle-kit migrate
```

## Página y SEO

`src/app/videoclip/[band]/[song]/page.tsx` (ISR de 60 s) muestra, en orden:
fachada vertical de YouTube, migas, `h1` canción, `h2` banda, título y
descripción curados, fecha y los botones **Read the full story** y **Watch the
full video**. Sin `views` del artículo y sin anuncios.

`src/lib/short-seo.ts` construye metadatos, `BreadcrumbList` y `VideoObject`:

- `thumbnailUrl` siempre `https://i.ytimg.com/vi/{short_id}/hqdefault.jpg`
  (evita los 404 de `maxresdefault`).
- `duration` con `isoDuration` (`PT59S`, `PT1M5S`).
- `embedUrl` al embed de YouTube. **Sin `contentUrl`**: el archivo vive en
  YouTube.
- Open Graph `video.other`, `og:video` al embed y `og:image` a la miniatura.

El short también se enlaza desde `/videos/{banda}/{canción}/` (**Watch the
short**) y desde la ficha (**View Short**) cuando existe. El sitemap emite una
URL `/videoclip/...` por short elegible, con `lastModified` de la fecha del
short, `changeFrequency: monthly` y prioridad 0.6.

## Eventos

- `video_play` con `location: "short_page"` al pulsar la miniatura.
- `short_to_story` con `{ youtube_id, band, song, location: "short_page" }` al
  pulsar **Read the full story**.

## Verificación

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/videoclip/michael-jackson/we-are-the-world/
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/videoclip/michael-jackson/we-are-the-world
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/videoclip/michael-jackson/no-existe/
curl -s http://localhost:3000/videoclip/michael-jackson/we-are-the-world/ | grep 'rel="canonical"'
curl -s http://localhost:3000/sitemap.xml | grep '/videoclip/'
```

- Rich Results Test manual en una URL de short: `VideoObject` válido, sin
  `contentUrl`.
- GSC a 28 días: impresiones de Vídeo con `page contains /videoclip/` y
  comparación con la línea base de 7 impresiones de la SPEC 23.
- GA4: `short_to_story` y `video_play` con `location=short_page`.

## Reversión

- Quitar una fila de `content/shorts/en.json` **no** borra el short de la base.
  Para retirar una página, vaciar los cinco campos de esa historia en
  `stories` (o restaurar el backup del seed); volverá a responder `308` a
  `/videos/`.
- Revertir la migración elimina las columnas nuevas; el sitio vuelve a no poder
  abrir páginas de short.
- Restaurar el backup del seed recupera los valores anteriores de las filas
  cambiadas.

## Límites

- No hay página por cada subida ni admin de shorts: una subida nueva no crea
  página hasta actualizar el JSON y ejecutar el seed.
- Sin `scripts/inventory-shorts.ts` ni `YOUTUBE_API_KEY` en esta fase; la
  lectura de la playlist es manual.
- Sin `story_shorts`, sin sitemap de vídeo y sin canal español. Se abrirá otra
  spec si el piloto de Michael Jackson justifica ampliar.
