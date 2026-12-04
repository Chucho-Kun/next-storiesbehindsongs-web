# Contenido editorial por lotes

> **Estado:** Vigente
> **Última actualización:** 2026-12-04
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
- `factSheet` obligatorio en las 22: `songwriters`, `releaseDate`, al menos una
  fuente primaria y una secundaria, URLs `https` que respondan 200.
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
  cerrarla.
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
elegida por impresiones de GSC. La sexta no está decidida todavía; se elige con
la exportación del periodo, no por intuición.

Procedimiento:

1. Exportar el baseline por URL de GSC y anotarlo en el registro de
   experimentos.
2. Crear los 6 JSON con el estándar de arriba.
3. Verificar las fuentes con `curl` (200).
4. `npm run content:apply` (dry-run): deben salir 6 `update`.
5. `npm run content:apply -- --apply`.
6. `npm run content:audit`: no debe haber líneas bajo **Story issues** para las
   6 fichas.
7. Anotar fecha, URLs, backup y baseline en
   [../estrategia/04-experimentos-contenido.md](../estrategia/04-experimentos-contenido.md).
8. Esperar 28 días completos antes del lote 3.

## Limitación conocida de `--strict`

`audit-content.ts --strict` es global, no por lote. Hoy falla porque los 32
álbumes no tienen `sources` y *Bleach* / *Nevermind* no tienen contexto. Eso no
invalida un lote de historias. Para aceptar un lote, la comprobación es:

- No hay líneas de **Story issues** para las fichas del lote.
- Cada ficha tiene `seoTitle`, `seoDescription`, `factSheet` y ≥ 400 palabras.

El día que los 32 álbumes tengan contexto y fuentes, `--strict` se convierte en
la puerta global.

## Reversión

No existe todavía un comando `--restore`. Mientras tanto:

1. Localizar el backup anterior al lote en
   `content/seo/backup/{timestamp}/stories.json`.
2. Restaurar `seoTitle`, `seoDescription`, `bodyHtml`, `faqs` y `factSheet` de
   las fichas afectadas con un script puntual o SQL.
3. Ajustar `content/seo/manifest.json`: borrar la entrada de la ficha o dejar el
   hash del estado restaurado.
4. Verificar que la ficha vuelve a su título, cuerpo y FAQ anteriores.

**Pendiente recomendado antes del lote 3:** añadir `--restore <archivo>` al
script para que la reversión sea una operación reproducible y no un script
manual.

## Álbumes: fuentes y contexto

El formulario `/admin/albums/` edita:

- **Contexto:** texto plano, objetivo 150–400 palabras. Avisa si hay menos de
  150, pero no bloquea.
- **Sources:** una por línea con el formato `Label | https://…`; máximo 6,
  solo `https`. El servidor valida con `parseAlbumSources` y guarda `null` si se
  deja vacío.

Hoy los 32 álbumes tienen contexto salvo *Bleach* y *Nevermind* (0 palabras), y
**ninguno tiene fuentes**. Al completar un álbum, guardar y comprobar que la
página muestra **Sources**. Las historias relacionadas ya funcionan en 30/32
álbumes; los dos sin historias muestran **More stories from {band}**.

## Verificación de cierre de lote

- `npx tsc --noEmit` sin errores.
- `npm run lint` sin errores (los 4 warnings de `<img>` son preexistentes).
- `npm test` en verde.
- `npm run build` compila y genera las páginas.
- `npm run content:apply` sin `--apply` no muestra `conflict` ni `ERROR`.
- Las fichas del lote muestran **Quick facts** y el `<title>` del `seoTitle`.
- El registro de experimentos tiene fecha, baseline y ventana de medición.
