# Contenido SEO por ficha

Cada ficha se edita en `content/seo/stories/{banda}/{cancion}.json`. El nombre del
archivo no se usa: mandan los campos `band` y `song`.

## Flujo

```bash
# 1. Ver qué haría el pipeline, sin escribir
npm run content:apply

# 2. Respaldar el estado actual de todas las fichas
npm run content:apply -- --export

# 3. Aplicar los JSON
npm run content:apply -- --apply
```

- `--apply` escribe en una transacción y actualiza `content/seo/manifest.json`.
- Si la base cambió después del último apply, el archivo entra en `conflict` y no
  se escribe. Se revisa y, solo entonces, se usa `--force`.
- El respaldo queda en `content/seo/backup/{timestamp}/stories.json`.
- No se llama a `revalidatePath`: el ISR de 60 s regenera las fichas.

## Borradores por lote

`content/seo/drafts/lote-N/` guarda fichas preparadas que **todavía no se
aplican**. El pipeline solo lee `content/seo/stories/`, así que un borrador no
entra en `content:apply` ni en la base. Cuando cierre la medición del lote
anterior, se mueven los JSON a `content/seo/stories/{banda}/{canción}.json` y se
sigue el procedimiento normal.

Esto evita que un `--apply` aplique dos lotes a la vez y rompa la cadencia de
28 días de la SPEC 18.

## Formato

```json
{
  "band": "guns-n-roses",
  "song": "patience",
  "seoTitle": "Patience by Guns N' Roses: Meaning & Real Story",
  "seoDescription": "What Patience by Guns N' Roses is really about: who wrote it, when, and the story behind the lyrics.",
  "bodyHtml": "<p>First paragraph…</p><p>Second paragraph with an <a href=\"/read/guns-n-roses/dont-cry/\">internal link</a>.</p>",
  "faqs": {
    "author": "…",
    "meaning": "…",
    "facts": "…",
    "lyrics": "…"
  },
  "factSheet": {
    "songwriters": ["Axl Rose", "Izzy Stradlin"],
    "producers": ["Mike Clink"],
    "releaseDate": "1989-04-01",
    "label": "Geffen Records",
    "chartPeak": "No. 4 (US Billboard Hot 100)",
    "recordedAt": "1988",
    "sources": [
      { "label": "Primary source", "url": "https://example.com/primary" },
      { "label": "Secondary source", "url": "https://example.com/secondary" }
    ]
  }
}
```

- `bodyHtml` es el cuerpo completo, sin campo `intro`.
- `factSheet` es opcional para el pipeline, obligatorio para las 22 fichas de la
  SPEC 18. Si falta, la ficha no muestra **Quick facts** ni emite
  `MusicRecording`.
- Las fuentes deben ser `https`, entre 1 y 6, con etiqueta y URL.
- Las excepciones editoriales se marcan con `titleException` o
  `wordCountException` en `true`.

## Auditoría

```bash
npm run content:audit
npm run content:audit -- --strict
```

`--strict` falla si un álbum no tiene 150 palabras, portada o fuentes, o si una
ficha con `seoTitle` no tiene descripción, `factSheet` o al menos 400 palabras.

## Metadatos aislados (SPEC 30)

`content/seo/meta/{banda}/{cancion}.json` cambia **solo** título y descripción
SEO, sin tocar `bodyHtml`, `faqs`, `factSheet`, `short_*` ni `views`:

```bash
npm run meta:apply            # dry-run
npm run meta:apply -- --apply # escribe y respalda
```

- Formato: `{ band, song, seoTitle, seoDescription }`; título ≤ 60 y
  descripción ≤ 160 caracteres.
- Respaldo en `content/seo/meta/backup/{timestamp}/meta.json` y manifiesto en
  `content/seo/meta/manifest.json`.
- Idempotente: una segunda pasada sin cambios reporta `noop`. Si la base cambió
  desde el último apply, el archivo entra en `conflict` y exige `--force`.
- No sustituye a `content:apply`: ese pipeline es para fichas completas.

