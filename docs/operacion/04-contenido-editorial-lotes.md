# Contenido editorial por lotes

> **Estado:** Vigente
> **Última actualización:** 2026-12-07
> **Responsable:** lead editorial / implementador

## Contexto

La SPEC 18 reescribe 22 fichas por lotes de 5–6 y completa los álbumes. El
contenido vive en `content/seo/stories/{banda}/{cancion}.json`, versionado en
git. La base de datos no es la fuente del texto: el JSON es la fuente y el
pipeline lo aplica.

**Aviso:** `npm run content:apply -- --apply` escribe en la base apuntada por
`DATABASE_URL`. En este repo esa base es la de producción. No hay entorno de
staging. Un dry-run es obligatorio antes de aplicar.

## Archivos que manda

| Archivo | Papel |
| --- | --- |
| `content/seo/stories/{banda}/{cancion}.json` | Texto, metadatos, FAQ y `fact_sheet` de cada ficha. |
| `content/seo/manifest.json` | Hash aplicado por ficha; detecta ediciones manuales en la base. |
| `content/seo/backup/{timestamp}/stories.json` | Foto previa a cada `--apply`; **ignorada por git**. |
| `docs/estrategia/04-experimentos-contenido.md` | Registro del lote, baseline, resultado y decisión. |
| `docs/estrategia/01-seo.md` | Estado técnico y prioridades SEO. |

## Comandos

```bash
# Ver qué haría, sin escribir
npm run content:apply

# Solo respaldar el estado actual de las 75 fichas
npm run content:apply -- --export

# Respaldar y aplicar en una transacción
npm run content:apply -- --apply
npm run content:apply -- --export --apply   # equivale: el respaldo va dentro del apply

# Resolver un conflicto consciente (solo tras revisar el diff)
npm run content:apply -- --force

# Auditoría global
npm run content:audit
npm run content:audit -- --strict
```

- `--apply` exporta el backup antes de tocar la base y actualiza
  `content_updated_at`.
- No llama a `revalidatePath`: el ISR de 60 s regenera las fichas.
- Dos `--apply` seguidos con los mismos JSON son idempotentes (`noop`).
- Si la base cambió desde el último apply, el plan sale como `conflict` y no
  escribe. Se revisa el cambio y solo entonces se usa `--force`.

## Estándar por ficha

- `seoTitle` absoluto, sin «| Stories Behind Songs»; objetivo ≤ 60 caracteres,
  máximo 70 con `titleException`.
- `seoDescription` de 120–155 caracteres; 100–160 con excepción.
- Cuerpo de 600–1.200 palabras; si no se llega a 600 con hechos verificables, se
  acepta desde 400 y se marca `wordCountException`.
- Primer párrafo responde quién, cuándo y por qué en las dos primeras frases.
- FAQ de 4 respuestas de 40–60 palabras.
- 2–3 enlaces internos contextuales en el cuerpo, además del bloque automático
  **More stories from {band}**.
- `factSheet` obligatorio en las 22: `songwriters`, `releaseDate` y al menos una
  fuente verificable con URL `https` que responda 200. Se prefiere primaria o
  secundaria; si no existen, se acepta una terciaria (Wikipedia en español o
  inglés). La etiqueta debe identificar la fuente y su carácter terciario.
- Inglés, tercera persona, sin relleno.

## Verificar fuentes antes de aplicar

Cada URL del `factSheet` debe devolver 200:

```bash
curl -s -o /dev/null -w '%{http_code} %{url_effective}\n' -L \
  -A 'Mozilla/5.0' 'https://example.com/source'
```

Si una fuente no responde 200, se retira el hecho o se sustituye la fuente. No
se publica un hecho que no se pueda rastrear a una fuente listada.

## Estado actual: lote 1 aplicado

- **Fecha de aplicación:** 2026-12-03 (UTC; 2026-12-04 en el sello del backup).
- **Fichas (5):**
  - `guns-n-roses/patience`
  - `guns-n-roses/estranged`
  - `guns-n-roses/dont-cry`
  - `michael-jackson/we-are-the-world`
  - `pearl-jam/better-man`
- **Backup previo:**
  `content/seo/backup/2026-12-03T23-55-48-820Z/stories.json` (local, ignorado
  por git).
- **Manifiesto:** `content/seo/manifest.json` con las 5 entradas.
- **Resultado:** 5/75 con `seoTitle` y `fact_sheet`; cuerpo de 621–716 palabras;
  todas las fuentes verificadas 200; Quick facts y `MusicRecording` visibles.
- **Medición:** ventana 2026-12-04 → 2026-12-31. No se aplica el lote 2 hasta
  cerrarla. La SPEC 22 cambió la plantilla de ficha el 2026-12-07 (YouTube,
  anuncios, portada); la medición no se reinicia y se decide con CTR/posición de
  GSC. Ver `../estrategia/04-experimentos-contenido.md`.
- **Registro:** [../estrategia/04-experimentos-contenido.md](../estrategia/04-experimentos-contenido.md).

## Lote 2: qué falta y cómo prepararlo

Quedan 17 fichas de las 22:

**Grupo A pendiente (12):**

`michael-jackson/smooth-criminal`,
`michael-jackson/i-just-cant-stop-loving-you`,
`the-beatles/here-comes-the-sun`,
`led-zeppelin/black-dog`,
`the-rolling-stones/jumpin-jack-flash`,
`michael-jackson/thriller`,
`guns-n-roses/knockin-on-heavens-door`,
`nirvana/aneurysm`,
`the-beatles/love-me-do`,
`the-rolling-stones/i-cant-get-no-satisfaction`,
`nirvana/territorial-pissings`,
`pearl-jam/black`.

**Grupo B, las 5 más cortas (5):**

`the-rolling-stones/gimme-shelter`,
`the-beatles/let-it-be`,
`pearl-jam/rearviewmirror`,
`led-zeppelin/kashmir`,
`the-beatles/i-want-to-hold-your-hand`.

La SPEC 18 pide 6 fichas en el lote 2: las 5 del grupo B más una del grupo A
elegida por impresiones de GSC. La sexta es `michael-jackson/smooth-criminal`:
63 impresiones en la exportación 2026-11-01 → 2026-11-30, la cifra más alta
entre las pendientes del grupo A.

**Estado (2026-12-07): preparado, verificado, sin aplicar.** Los 6 JSON existen
en `content/seo/stories/` con 627–801 palabras, títulos de 40–52 caracteres,
descripciones de 130–139, 3 enlaces contextuales, FAQ de 43–57 palabras y
`factSheet` con 3–4 fuentes verificadas 200. `npm run content:apply` (dry-run)
muestra 6 `update` y ningún `conflict`; la base sigue con 5 fichas.

Procedimiento para aplicar (solo después del 2026-12-31; lectura realista del
cierre el 2027-01-04 por el retraso de GSC):

1. Exportar el baseline por URL de GSC de las 6 fichas (ventana
   2026-12-04 → 2026-12-31) y anotarlo en el registro de experimentos.
2. Pedir al lead editorial la revisión de hechos, fuentes y tono.
3. `npm run content:apply` (dry-run): deben salir 6 `update`.
4. `npm run content:apply -- --apply`.
5. `npm run content:audit`: no debe haber líneas bajo **Story issues** para las
   6 fichas.
6. Anotar fecha, URLs, backup y baseline en
   [../estrategia/04-experimentos-contenido.md](../estrategia/04-experimentos-contenido.md).
7. Esperar 28 días completos antes del lote 3.

## Lote 3: preparado en borradores (2026-12-04)

El lote 3 tiene 6 fichas con JSON completo, pero vive en
`content/seo/drafts/lote-3/` para que `content:apply` no lo aplique junto al
lote 2. Fichas:

- `michael-jackson/i-just-cant-stop-loving-you`
- `the-beatles/here-comes-the-sun`
- `led-zeppelin/black-dog`
- `the-rolling-stones/jumpin-jack-flash`
- `guns-n-roses/knockin-on-heavens-door`
- `nirvana/aneurysm`

Selección: las 4 pendientes del grupo A con más impresiones en GSC
(`i-just-cant-stop-loving-you` 22, `here-comes-the-sun` 20, `black-dog` 16,
`jumpin-jack-flash` 5) y, entre las tres que empataban a 3 impresiones
(`thriller`, `knockin-on-heavens-door`, `aneurysm`), las dos con cuerpo más
delgado y más margen de posición (`knockin` y `aneurysm`). `thriller` queda para
el lote 4.

Estado del contenido: 631–679 palabras, títulos de 47–52 caracteres,
descripciones de 128–140, 3 enlaces internos, FAQ de 42–56 palabras y
`factSheet` con 3 fuentes por ficha (18 URLs verificadas 200 el 2026-12-04).

**Para aplicarlo**, después de cerrar la medición del lote 2:

```bash
rsync -a content/seo/drafts/lote-3/ content/seo/stories/
npm run content:apply            # dry-run: 6 update
npm run content:apply -- --apply
```

Antes de mover, exportar el baseline por URL de las 6 fichas y pedir la
revisión del lead editorial.

## Lote 4: preparado en borradores (2026-12-04)

Las 5 fichas restantes también están redactadas en
`content/seo/drafts/lote-4/`: `michael-jackson/thriller`,
`the-beatles/love-me-do`, `the-rolling-stones/i-cant-get-no-satisfaction`,
`nirvana/territorial-pissings` y `pearl-jam/black`.

Contenido: 601–637 palabras, títulos de 40–52 caracteres, descripciones de
123–146, 3 enlaces internos, FAQ de 41–57 palabras y `factSheet` con 3 fuentes
(15 URLs verificadas 200 el 2026-12-04).

El procedimiento es el mismo: baseline por URL, revisión del lead, `rsync -a
content/seo/drafts/lote-4/ content/seo/stories/`, dry-run y `--apply` cuando
cierre la medición del lote 3.

## Limitación conocida de `--strict`

`audit-content.ts --strict` es global, no por lote. Desde el 2026-12-04 cierra
en verde: **32/32 álbumes** con ≥ 150 palabras, portada y fuentes, y las fichas
aplicadas con `seoTitle`, `factSheet` y ≥ 400 palabras. La comprobación por lote
sigue siendo:

- No hay líneas de **Story issues** para las fichas del lote.
- Cada ficha tiene `seoTitle`, `seoDescription`, `factSheet` y ≥ 400 palabras.

## Reversión

El script ya restaura un backup exportado. El modo es dry-run por defecto y no
escribe hasta que se añade `--apply`:

```bash
# Ver qué fichas volverían a su estado anterior y en qué campos
npm run content:apply -- --restore content/seo/backup/{timestamp}/stories.json

# Respaldar el estado actual y restaurar
npm run content:apply -- --restore content/seo/backup/{timestamp}/stories.json --apply
```

- Solo restaura las fichas incluidas en el backup; las demás no se tocan.
- Antes de escribir, exporta un backup del estado actual, para poder deshacer
  la propia reversión.
- Actualiza `contentUpdatedAt` y deja en `content/seo/manifest.json` el hash del
  estado restaurado. Un apply posterior de los JSON detecta el cambio como
  `update`, no como `conflict`.
- Si una ficha del backup ya no existe en la base, el comando falla sin
  escribir.
- Verificar después que la ficha muestra el título, cuerpo y FAQ anteriores y
  que `npm run content:apply` (dry-run) no marca `conflict`.

## Álbumes: fuentes y contexto

El formulario `/admin/albums/` edita:

- **Contexto:** texto plano, objetivo 150–400 palabras. Avisa si hay menos de
  150, pero no bloquea.
- **Sources:** una por línea con el formato `Label | https://…`; máximo 6,
  solo `https`. El servidor valida con `parseAlbumSources` y guarda `null` si se
  deja vacío.

Hoy los 32 álbumes tienen contexto (≥ 150 palabras) y al menos una fuente en
`albums.sources`. *Bleach* y *Nevermind* se completaron el 2026-12-04 con
Wikipedia en español y una fuente secundaria. La primaria + secundaria de
`06-fuentes-albumes.md` sigue siendo una mejora opcional. Al completar un
álbum, guardar y comprobar que la página muestra **Sources**. Las historias
relacionadas ya funcionan en 30/32 álbumes; los dos sin historias muestran
**More stories from {band}**.

## Verificación de cierre de lote

- `npx tsc --noEmit` sin errores.
- `npm run lint` sin errores (los 4 warnings de `<img>` son preexistentes).
- `npm test` en verde.
- `npm run build` compila y genera las páginas.
- `npm run content:apply` sin `--apply` no muestra `conflict` ni `ERROR`.
- Las fichas del lote muestran **Quick facts** y el `<title>` del `seoTitle`.
- El registro de experimentos tiene fecha, baseline y ventana de medición.
