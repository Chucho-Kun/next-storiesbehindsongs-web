# Triage de consultas GSC para CTR cualificado (SPEC 34)

> **Estado:** Vigente (preparación Fase 2; sin lotes aplicados)
> **Última actualización:** 2026-12-18
> **Responsable:** SEO / contenido

## Contexto

Preparación de la Fase 2 de la
[SPEC 34](../../specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md).
Ventana de lectura: **2026-12-03 → 2026-12-16** (14 días completos hasta el
último día disponible de GSC). La ventana de run-rate de la línea base es
7–16 dic; el triage usa 14 días para incluir el periodo completo y compara
cualitativamente con las cifras de la spec.

```text
query_search_analytics
  site_url: "https://storiesbehindsongs.com/"
  start_date: "2026-12-03"  end_date: "2026-12-16"
  dimensions: ["query"]        # y ["page","query"] para mapear página
```

GSC devuelve filas principales y anonimiza parte de la cola larga: **no es un
universo completo de consultas** y una ausencia no equivale a cero demanda.

## Resumen de la ventana

| Dato | Valor |
| --- | ---: |
| Consultas visibles | 2.286 |
| Impresiones visibles | 11.511 |
| Clics visibles | 31 |
| Consultas con ≥ 1 clic | **23** (1,0 % de las visibles) |
| Consultas con ≥ 20 impresiones | 78 |

### Por franja de posición (consultas visibles)

| Posición media | Consultas | Impresiones | Clics |
| --- | ---: | ---: | ---: |
| 1–3 | 182 | 240 | 1 |
| **4–10** | **1.094** | **6.398** | **21** |
| 11–20 | 643 | 3.450 | 3 |
| 21+ | 213 | 425 | 2 |

La mayor parte de las impresiones y de los clics está en posiciones 4–10, con
CTR ~0,33 %. El patrón (posiciones 1–3 casi sin clic, nombres de álbum y
ad-libs) es compatible con intención no accionable o resultados que no generan
clic, pero **sigue siendo hipótesis** hasta la verificación SERP de EE. UU.
(verificación dispensada explícitamente por el usuario el 2026-12-29; no se
confirma ni se usa como hecho).

### Clasificación por intención (heurística sobre las 2.286 consultas)

Clasificación por palabras clave, revisada a mano en el top 60; las consultas
que son solo el nombre de un álbum (p. ej. `physical graffiti`, `beggars
banquet`) caen en `otro` en la heurística y se anotan aquí como **álbum/nav**.
Cifras de consultas/impresiones/clics de la heurística:

| Intención | Consultas | Impresiones | Clics | Lectura |
| --- | ---: | ---: | ---: | --- |
| Marca (`stories behind the songs`, etc.) | 22 | 292 | 12 | Intención de marca; la home ya convierte (6,7 % en run-rate) |
| **Significado / historia / autoría** | **469** | **4.254** | **10** | **Prioritaria**: «meaning», «about», «who wrote», «story behind» |
| Letra / temas líricos sin intención de historia | 67 | 162 | 0 | Baja prioridad si solo pide letra |
| Ad-lib / frase de letra (`annie are you ok`, etc.) | 42 | 660 | 0 | **No perseguir**: intención de fragmento/letra, 0 clics |
| Género / contexto de banda | 66 | 402 | 0 | Separar: respuesta de género/contexto en banda cuando abra su ventana |
| Álbum / tracklist / fecha / navegación | 581 | 1.825 | 3 | Baja prioridad; nombres sueltos de álbum suman ~1.500 imp más, 0 clics |
| Otro (incluye nombres de álbum sueltos, idioma extranjero, marca parcial) | 1.039 | 3.916 | 6 | Revisar caso a caso; no es un lote automático |

> Las cifras por intención son orientativas (una consulta puede mezclar
> «meaning» y «lyrics»); se usan para ordenar el trabajo, no como KPI. El
> criterio de la spec es: priorizar **significado/historia/autoría** con
> posición 4–10 y clic posible; documentar y **dejar de perseguir** letras,
> ad-libs y nombres de álbum sin clic.

## Top 60 consultas por impresiones (3–16 dic)

| # | Consulta | Imp. | Clics | Pos. | Intención | Página que acoge | Ventana / estado |
| ---: | --- | ---: | ---: | ---: | --- | --- | --- |
| 1 | physical graffiti | 886 | 0 | 12,1 | álbum/nav | `/albums/led-zeppelin/physical-graffiti/` | SPEC 30 (7 ene) |
| 2 | another one bites the dust meaning | 616 | 0 | 9,6 | significado | `/read/queen/another-one-bites-the-dust/` | SPEC 30 control (7 ene) |
| 3 | annie are you ok | 569 | 0 | 11,1 | ad-lib | `/read/michael-jackson/smooth-criminal/` | SPEC 30 (7 ene) |
| 4 | beggars banquet | 311 | 0 | 8,8 | álbum/nav | `/albums/the-rolling-stones/beggars-banquet/` | SPEC 33 (30 dic/13 ene) |
| 5 | u.s.a. for africa we are the world: the story behind the song part 5 | 155 | 0 | 5,8 | marca/serie | `/read/michael-jackson/we-are-the-world/` | SPEC 18 lote 1 (31 dic) + SPEC 30 (7 ene) |
| 6 | polly nirvana meaning | 138 | 2 | 9,0 | significado | `/read/nirvana/polly/` | SPEC 30 sprint (7 ene) |
| 7 | hot space | 129 | 0 | 8,6 | álbum/nav | `/albums/queen/hot-space/` | SPEC 33 (30 dic/13 ene) |
| 8 | what genre is nirvana | 111 | 0 | 10,0 | género | `/bands/nirvana/` | SPEC 30 override (7 ene) |
| 9 | gnr lies | 93 | 0 | 11,4 | álbum/nav | `/albums/guns-n-roses/gnr-lies/` | SPEC 33 (30 dic/13 ene) |
| 10 | killer queen meaning | 93 | 0 | 9,1 | significado | `/read/queen/killer-queen/` | SPEC 30 sprint (7 ene) |
| 11 | appetite for destruction | 79 | 0 | 15,1 | álbum/nav | `/albums/guns-n-roses/appetite-for-destruction/` | SPEC 33 (30 dic/13 ene) |
| 12 | black dog led zeppelin meaning | 71 | 0 | 8,2 | significado | `/read/led-zeppelin/black-dog/` | Lote 14 dic (29/30 dic) |
| 13 | drain you nirvana meaning | 70 | 0 | 10,0 | significado | `/read/nirvana/drain-you/` | SPEC 30 control (7 ene) |
| 14 | killer queen lyrics meaning | 68 | 0 | 8,8 | significado | `/read/queen/killer-queen/` | SPEC 30 sprint (7 ene) |
| 15 | breed nirvana meaning | 67 | 0 | 8,9 | significado | `/read/nirvana/breed/` | SPEC 30 control (7 ene) |
| 16 | nirvana genre | 64 | 0 | 11,0 | género | `/bands/nirvana/` | SPEC 30 override (7 ene) |
| 17 | killer queen song meaning | 62 | 0 | 9,5 | significado | `/read/queen/killer-queen/` | SPEC 30 sprint (7 ene) |
| 18 | patience song meaning | 60 | 0 | 5,2 | significado | `/read/guns-n-roses/patience/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 19 | what is killer queen about | 60 | 0 | 8,4 | significado | `/read/queen/killer-queen/` | SPEC 30 sprint (7 ene) |
| 20 | 1993 michael jackson album | 56 | 0 | 10,0 | álbum/nav | `/albums/michael-jackson/dangerous/` | SPEC 33 (30 dic/13 ene) |
| 21 | dont cry guns n roses meaning | 56 | 0 | 5,3 | significado | `/read/guns-n-roses/dont-cry/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 22 | another one bites the dust song meaning | 54 | 2 | 10,0 | significado | `/read/queen/another-one-bites-the-dust/` | SPEC 30 control (7 ene) |
| 23 | smooth criminal meaning | 54 | 0 | 11,1 | significado | `/read/michael-jackson/smooth-criminal/` | SPEC 30 sprint (7 ene) |
| 24 | patience guns n roses meaning | 52 | 0 | 6,3 | significado | `/read/guns-n-roses/patience/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 25 | what is polly by nirvana about | 52 | 0 | 8,7 | significado | `/read/nirvana/polly/` | SPEC 30 sprint (7 ene) |
| 26 | guns n' roses g n' r lies songs | 51 | 0 | 10,8 | álbum/nav | `/albums/guns-n-roses/gnr-lies/` | SPEC 33 (30 dic/13 ene) |
| 27 | explore the evolution of axl rose's songwriting style and lyrical themes | 50 | 0 | 7,1 | consulta generativa/letra | `/bands/guns-n-roses/` | SPEC 33 (30 dic/13 ene) |
| 28 | what is killer queen by queen about | 50 | 0 | 8,7 | significado | `/read/queen/killer-queen/` | SPEC 30 sprint (7 ene) |
| 29 | who wrote somebody to love for queen | 50 | 0 | 9,3 | significado/autoría | `/read/queen/somebody-to-love/` | SPEC 30 control (7 ene) |
| 30 | polly nirvana lyrics meaning | 49 | 1 | 7,6 | significado | `/read/nirvana/polly/` | SPEC 30 sprint (7 ene) |
| 31 | we are the world michael jackson | 44 | 0 | 22,4 | otro/navegación | `/videoclip/michael-jackson/we-are-the-world/` | URL legacy en GSC; sin ventana |
| 32 | the spaghetti incident | 40 | 0 | 12,1 | álbum/nav | `/albums/guns-n-roses/the-spaghetti-incident/` | SPEC 33 (30 dic/13 ene) |
| 33 | love me do meaning | 38 | 0 | 9,9 | significado | `/read/the-beatles/love-me-do/` | Lote 14 dic (29/30 dic) |
| 34 | michael jackson we are the world | 38 | 0 | 20,3 | otro/navegación | `/read/michael-jackson/we-are-the-world/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 35 | nirvana polly meaning | 38 | 0 | 7,8 | significado | `/read/nirvana/polly/` | SPEC 30 sprint (7 ene) |
| 36 | guns n' roses use your illusion i songs | 37 | 0 | 12,1 | álbum/nav | `/albums/guns-n-roses/use-your-illusion-i/` | SPEC 33 (30 dic/13 ene) |
| 37 | when did appetite for destruction come out | 37 | 0 | 9,6 | álbum/nav | `/albums/guns-n-roses/appetite-for-destruction/` | SPEC 33 (30 dic/13 ene) |
| 38 | guns n' roses - patience lyrics meaning | 36 | 0 | 5,9 | significado | `/read/guns-n-roses/patience/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 39 | territorial pissings meaning | 36 | 0 | 7,3 | significado | `/read/nirvana/territorial-pissings/` | Lote 14 dic (29/30 dic) |
| 40 | what is breed by nirvana about | 36 | 0 | 9,2 | significado | `/read/nirvana/breed/` | SPEC 30 control (7 ene) |
| 41 | appetite for destruction tracklist | 33 | 0 | 10,2 | álbum/nav | `/albums/guns-n-roses/appetite-for-destruction/` | SPEC 33 (30 dic/13 ene) |
| 42 | hvilket band udgav albummet 'nevermind' i 1991? | 33 | 0 | 8,0 | álbum/nav (danés) | `/albums/nirvana/nevermind/` | SPEC 33 (30 dic/13 ene) |
| 43 | guns n' roses don t cry lyrics meaning | 32 | 0 | 4,7 | significado | `/read/guns-n-roses/dont-cry/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 44 | appetite for destruction release date | 31 | 0 | 10,6 | álbum/nav | `/albums/guns-n-roses/appetite-for-destruction/` | SPEC 33 (30 dic/13 ene) |
| 45 | guns n' roses dont cry meaning | 30 | 0 | 4,4 | significado | `/read/guns-n-roses/dont-cry/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 46 | let it bleed tracklist | 30 | 0 | 6,7 | álbum/nav | `/albums/the-rolling-stones/let-it-bleed/` | SPEC 33 (30 dic/13 ene) |
| 47 | what is drain you by nirvana about | 30 | 0 | 10,0 | significado | `/read/nirvana/drain-you/` | SPEC 30 control (7 ene) |
| 48 | what is smooth criminal by michael jackson about | 30 | 0 | 9,3 | significado | `/read/michael-jackson/smooth-criminal/` | SPEC 30 sprint (7 ene) |
| 49 | stories behind the songs | 29 | 4 | 4,7 | marca | `/` | Home |
| 50 | what is black dog by led zeppelin about | 29 | 0 | 8,1 | significado | `/read/led-zeppelin/black-dog/` | Lote 14 dic (29/30 dic) |
| 51 | better man lyrics pearl jam meaning | 28 | 0 | 8,2 | significado | `/read/pearl-jam/better-man/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 52 | better man pearl jam meaning | 28 | 0 | 9,8 | significado | `/read/pearl-jam/better-man/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 53 | smooth criminal genre | 28 | 0 | 9,9 | género | `/read/michael-jackson/smooth-criminal/` | SPEC 30 sprint (7 ene) |
| 54 | smooth criminal lyrics meaning | 28 | 0 | 9,3 | significado | `/read/michael-jackson/smooth-criminal/` | SPEC 30 sprint (7 ene) |
| 55 | don't cry guns n roses meaning | 26 | 0 | 4,5 | significado | `/read/guns-n-roses/dont-cry/` | Lote 1 (31 dic) + SPEC 30 (7 ene) |
| 56 | nirvana in utero | 26 | 0 | 15,0 | álbum/nav | `/albums/nirvana/in-utero/` | SPEC 33 (30 dic/13 ene) |
| 57 | what is the song killer queen about | 25 | 1 | 10,6 | significado | `/read/queen/killer-queen/` | SPEC 30 sprint (7 ene) |
| 58 | guns n' roses use your illusion ii songs | 25 | 0 | 11,9 | álbum/nav | `/albums/guns-n-roses/use-your-illusion-ii/` | SPEC 33 (30 dic/13 ene) |
| 59 | killer queen meaning song | 24 | 0 | 8,2 | significado | `/read/queen/killer-queen/` | SPEC 30 sprint (7 ene) |
| 60 | led zeppelin black dog lyrics meaning | 24 | 0 | 9,6 | significado | `/read/led-zeppelin/black-dog/` | Lote 14 dic (29/30 dic) |

Las 60 consultas de la tabla suman 5.225 impresiones y 10 clics. La consulta
con clic más alta del top es `polly nirvana meaning` (2 clics); solo 23
consultas tienen algún clic en toda la ventana:

| Consulta con clic | Imp. | Clics | Pos. |
| --- | ---: | ---: | ---: |
| stories behind the songs | 29 | 4 | 4,7 |
| story behind the song | 20 | 3 | 6,8 |
| polly nirvana meaning | 138 | 2 | 9,0 |
| another one bites the dust song meaning | 54 | 2 | 10,0 |
| stories behind songs | 16 | 2 | 4,5 |
| polly nirvana lyrics meaning | 49 | 1 | 7,6 |
| what is the song killer queen about | 25 | 1 | 10,6 |
| michael jackson thriller album | 14 | 1 | 12,6 |
| the rolling stones let it bleed | 13 | 1 | 11,4 |
| polly nirvana | 11 | 1 | 18,0 |
| we are the one we are the children | 10 | 1 | 10,9 |
| gnr dont cry meaning | 9 | 1 | 3,8 |
| killer queen | 9 | 1 | 5,6 |
| don't cry song meaning guns and roses | 7 | 1 | 5,7 |
| story behind songs | 5 | 1 | 3,6 |
| story of songs | 5 | 1 | 7,2 |
| pearl jam 2nd album | 4 | 1 | 8,3 |
| we are the world | 4 | 1 | 8,3 |
| behind the songs | 3 | 1 | 9,7 |
| stairway to heaven history | 2 | 1 | 4,5 |
| best nirvana songs | 1 | 1 | 37,0 |
| who organized we are the world song | 1 | 1 | 1,0 |
| yellow ledbetter video | 1 | 1 | 21,0 |

Las 23 consultas suman 31 clics; el resto de las consultas visibles no registra
clic en GSC.

## Consultas sí / consultas no

### Prioridad (intención ganable, posición 4–10, clic posible)

1. **Significado e historia de canciones** con posición 4–10: `another one
   bites the dust meaning` (616/0/9,6), `polly nirvana meaning` (138/2/9,0),
   `killer queen meaning` y variantes (`lyrics meaning`, `song meaning`,
   `what is ... about`) (~450 imp agregadas, 1 clic), `black dog led zeppelin
   meaning` (71/0/8,2), `drain you nirvana meaning` (70/0/10,0), `breed nirvana
   meaning` (67/0/8,9), `patience song meaning` y variantes (~200/0), `dont cry
   ... meaning` y variantes (~200/1), `territorial pissings meaning` (36/0/7,3),
   `smooth criminal meaning` y variantes (~140/0), `love me do meaning`
   (38/0/9,9), `what is black dog ... about` (29/0/8,1), `better man ... meaning`
   (~90/0), `somebody to love` y `who wrote somebody to love for queen`
   (~80/0).
2. **Autoría/historia** (`who wrote somebody to love`, `who organized we are the
   world`, `stairway to heaven history`) con clic posible: son consultas de
   respuesta directa; el Quick answer y la FAQ existentes son el formato
   adecuado cuando abra la ventana.
3. **Contexto de banda** (`what genre is nirvana` 111/0, `nirvana genre` 64/0):
   no son zero-click por definición; se responden con la respuesta explícita de
   género/contexto en `/bands/nirvana/` **cuando abra su ventana (7 ene)**,
   sin tocar su override de SPEC 30 antes.

### No perseguir como lote de CTR (documentar, no gastar metadatos)

- **Ad-lib / fragmento de letra:** `annie are you ok` (569/0/11,1) y sus ~40
  variantes (`anne are you ok`, `annie are you okay`, etc.): 0 clics en 660
  impresiones; el destino (`/read/michael-jackson/smooth-criminal/`) está en
  ventana SPEC 30. Cambiar el título hacia la frase no tiene evidencia de clic.
- **Nombres de álbum sueltos y navegación de álbum:** `physical graffiti`
  (886/0/12,1), `beggars banquet` (311/0/8,8), `hot space` (129/0/8,6), `gnr
  lies` (93/0/11,4), `appetite for destruction` (79/0/15,1), `the spaghetti
  incident` (40/0/12,1), `appetite for destruction tracklist` (33/0/10,2),
  `release date` (31/0/10,6), `let it bleed tracklist` (30/0/6,7), etc. Son
  páginas de álbum, en su mayoría dentro de SPEC 33 (30 dic/13 ene) o del
  override de SPEC 30 (`physical-graffiti`, 7 ene). No se persiguen como
  metadatos de CTR mientras no haya SERP que muestre clic posible.
- **Solo letra:** consultas sin «meaning/about» (`... lyrics`, `... letra`), 67
  consultas / 162 impresiones / 0 clics. La ficha ya contiene la letra; no se
  reescribe el cuerpo para repetirla.
- **Género en ficha** (`smooth criminal genre` 28/0, `another one bites the dust
  genre` 21/0): se responde en contexto si el dato lo justifica; no se fuerza un
  lote masivo.
- **Idioma extranjero / consultas generativas** (`hvilket band udgav albummet
  'nevermind' i 1991?` 33/0, `explore the evolution of axl rose's...` 50/0):
  no se traduce ni se crea contenido nuevo en esta spec.

## Ventanas: ninguna página material está desbloqueada antes del 29/30 dic

El mapeo consulta → página del top 60 muestra el mismo patrón de la spec:

| Ventana | Páginas que reciben las consultas del top | Fecha de lectura |
| --- | --- | --- |
| Lote del 14 dic (`black-dog`, `territorial-pissings`, `thriller`, `love-me-do`) | 4 fichas | 29/30 dic |
| SPEC 18 lote 1 (`patience`, `estranged`, `dont-cry`, `we-are-the-world`, `better-man`) | 5 fichas | 31 dic |
| SPEC 30 sprint/control/TOP 20 + overrides (`polly`, `killer-queen`, `smooth-criminal`, `another-one-bites-the-dust`, `breed`, `drain-you`, `somebody-to-love`, `we-are-the-world`, `patience`, `dont-cry`, `better-man`, `/bands/nirvana/`, `physical-graffiti`, TOP 20 Nirvana) | mayoría del top 60 | 7 ene |
| SPEC 33 lote + Fase 2 álbumes/bandas (`beggars-banquet`, `hot-space`, `gnr-lies`, `appetite-for-destruction`, `nevermind`, `in-utero`, `use-your-illusion-*`, `let-it-bleed`, `the-spaghetti-incident`, `dangerous`, `/bands/guns-n-roses/`, etc.) | casi todos los álbumes/bandas con volumen | 30 dic (14 d) / 13 ene (28 d) |
| SPEC 32 (`/bands/the-beatles/`, `/top-the-beatles-songs/`) | páginas propias de la playlist | lecturas propias |

Conclusión operativa: **del 18 al 30 dic no hay una página desbloqueada con
volumen material**; esta etapa es de preparación (triage, SERP/dispensa,
borradores). No se fuerza un lote de bajo impacto ni se toca ninguna página en
ventana.

## Verificación SERP: intento documentado (2026-12-18)

- **Intento con Google.com `gl=us&hl=en`:** se hizo la petición al SERP de
  EE. UU. para la consulta prioritaria `another one bites the dust meaning`
  (`https://www.google.com/search?q=another+one+bites+the+dust+meaning&gl=us&hl=en`).
  La respuesta fue la página de error/anti-bot de Google («If you're having
  trouble accessing Google Search…»), sin resultados orgánicos ni AI Overview
  observables. **No se presenta como verificación hecha.**
- **Intento alternativo (direccional, no sustituye):** el proveedor de búsqueda
  web disponible devolvió para esa misma consulta resultados de estilo
  explicativo/editorial (American Songwriter, MelodyInsight, Wikipedia,
  SongContext y otros), no una única respuesta directa. Es evidencia
  direccional de que la consulta tiene intención de significado y resultados
  orgánicos; **no cumple** el requisito de SERP de EE. UU. con `gl=us&hl=en`.
- **Dispensa explícita del usuario (2026-12-29):** el usuario solicitó y
  concedió la dispensa explícita de la comprobación SERP de EE. UU.: «Para el
  tema del SERP de EEUU solicito la dispensa de forma explícita». El intento
  anti-bot del 2026-12-18 queda como intento documentado; la verificación SERP
  **no** se presenta como hecha. La dispensa cubre el gate SERP para aplicar
  los lotes de CTR/metadatos/Quick answer por ventanas (SPEC 34 Fase 2), con
  la limitación documentada. Registrada en SPEC 34, SPEC 33 (criterio 4),
  `docs/medicion/08-checklist-manual-2026-12-22.md`, `CLAUDE.md` y
  `specs/TODO.md`.

## Borradores de siguiente ronda (no aplicados)

Preparación para páginas que abren el **29/30 dic** y el **7 ene**. No se
mueven a `content/seo/meta/` ni se toca `story-quick-answer.ts` hasta que la
ventana esté leída, el gate SERP esté cerrado o exista dispensa explícita, y
el `meta:apply` en dry-run confirme que no hay `conflict`. Verificar los hechos
con el lead editorial antes de aplicar.

| Página / ventana | Título propuesto (≤ 60) | Descripción propuesta (120–160) | Acción adicional propuesta |
| --- | --- | --- | --- |
| `queen/another-one-bites-the-dust` (SPEC 30 control, 7 ene) | Another One Bites the Dust: Real Meaning & Story | John Deacon wrote Another One Bites the Dust around a Chic-style bassline. The story behind the lyric, its real meaning and Queen's disco hit. | Añadir a `QUICK_ANSWER_STORIES` si se confirma la ventana; el Quick answer sale de `faqs.meaning` existente |
| `nirvana/breed` (SPEC 30 control, 7 ene) | Breed by Nirvana: Meaning & Nevermind Story | What Breed by Nirvana is really about: the lyric, the riff and how the song fit into Nevermind, with the story behind its recording. | Igual: Quick answer desde `faqs.meaning` existente |
| `nirvana/drain-you` (SPEC 30 control, 7 ene) | Drain You by Nirvana: Meaning & Real Story | What Drain You by Nirvana is really about: the lyric, its place on Nevermind and the story behind the song's recording and verses. | Igual |
| `queen/somebody-to-love` (SPEC 30 control, 7 ene) | Somebody to Love by Queen: Meaning & Story | What Somebody to Love by Queen is really about: Freddie Mercury's gospel-inspired prayer, the lyric and the story behind the 1976 hit. | Igual |
| `guns-n-roses/dont-cry` (lote 1, 31 dic + SPEC 30 control, 7 ene) | Don't Cry by Guns N' Roses: Meaning & Story | What Don't Cry by Guns N' Roses is really about: Axl Rose's lyric, the Use Your Illusion story and the alternate versions of the song. | Revisar si `seoTitle`/`seoDescription` del lote 1 ya cubren la intención; Quick answer desde `faqs.meaning` existente |
| `pearl-jam/better-man` (lote 1, 31 dic + SPEC 30 control, 7 ene) | Better Man by Pearl Jam: Meaning & Real Story | What Better Man by Pearl Jam is really about: Eddie Vedder's lyric, the story in the song and its place on the 1993 album Vs. | Igual |

Notas de coherencia:

- Las ventanas de `patience`, `dont-cry`, `we-are-the-world` y `better-man`
  están también dentro de SPEC 18 lote 1 (hasta 31 dic) y SPEC 30 (hasta 7 ene):
  cualquier cambio espera al **7 de enero** (la fecha más tardía) si se solapa
  con ambas.
- `black-dog`, `territorial-pissings`, `thriller` y `love-me-do` ya tienen
  Quick answer y metadatos aplicados el 14 dic; su lectura a 14 días se hizo
  el **2026-12-29** (4 clics / 1.051 imp / CTR 0,38 %; sin reversiones;
  detalle en `docs/estrategia/04-experimentos-contenido.md`). No se propone
  cambiarlos antes de su lectura a 28 días (~2027-01-13).
- La respuesta explícita de género/contexto de `/bands/nirvana/` y los cambios
  de álbum/banda quedan para después de sus respectivas lecturas (7 ene y
  30 dic/13 ene), coordinados con SPEC 30 y SPEC 33.
- Cualquier lote que se aplique después debe llevar fecha, backup, manifiesto,
  grupo de control y lectura a 14/28 días; los borradores de esta tabla **no**
  son un lote aprobado.

## Siguientes pasos

1. **Dispensa SERP:** concedida explícitamente por el usuario el 2026-12-29 y
   registrada en esta sección, la SPEC 34 y la SPEC 33; mantener documentada la
   limitación en cada lote aplicado y no presentar la verificación como hecha.
2. Leer las ventanas del 29/30 dic (lote del 14 dic: leído el 2026-12-29; 28
   días ~2027-01-13), 31 dic, 7 ene y 30 dic/13 ene antes de aplicar cualquier
   propuesta.
3. Reforzar el enlazado interno desde las páginas con más impresiones hacia
   historias y páginas TOP con demanda **solo cuando abran sus ventanas** y sin
   editar páginas bloqueadas; no es un cambio de plantilla global.
4. Mantener el ingreso como observación (<1.000 impresiones/mes) y no usar el
   RPM como umbral; el KPI de esta fase es CTR no-home y sesiones orgánicas.
