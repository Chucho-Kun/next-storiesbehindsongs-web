# Lista de 30 videos para UTM y artículo equivalente

> **Estado:** Piloto de 5 videos etiquetado (2026-12-28); lista de 30 y 25 restantes pendientes (Fase 1.3 de la SPEC 25)
> **Última actualización:** 2026-12-28
> **Responsable:** producto / contenido / analítica

Lista de trabajo de la Fase 0.3 y la Fase 1 de
[`estrategia/07-adquisicion-youtube-y-search.md`](../estrategia/07-adquisicion-youtube-y-search.md).
La regla, la plantilla de descripción y la convención de UTM viven en
[`09-adquisicion-utm.md`](09-adquisicion-utm.md).

## Cómo se eligió

1. Vistas de los últimos 90 días por canal (YouTube Analytics, **2026-09-09 →
   2026-12-07**).
2. Se excluyen los Shorts: duración **≤ 60 s**. El canal ES publica verticales
   de exactamente 60 s, así que el corte es `> 60 s`.
3. Se recorre el ranking y se toman los **15 primeros por canal que tengan un
   artículo equivalente** en `stories` (una canción, no una lista).
4. Ningún video enlaza a la home. Los videos de formato «TOP N historias» no
   tienen un artículo único y quedan fuera; se anotan como candidatos de
   contenido en la sección final.
5. El título del video no siempre nombra la canción. El mapeo se verificó con la
   **primera línea de la descripción** del video, no con el título.
6. La duración y la descripción se leyeron de la metadata pública del video
   (`yt-dlp`); el MCP de YouTube Analytics no expone ninguna de las dos. Es solo
   lectura: no se editó nada en YouTube.
7. Los 26 artículos únicos respondieron **200** el 2026-12-08.

## Canal EN — `stories` (15)

| # | `video_id` | Título del video | Banda | Canción | Artículo | Vistas 90 d | Duración | Piloto |
| ---: | --- | --- | --- | --- | --- | ---: | ---: | :---: |
| 1 | `8sZntxphT4A` | This Queen Song Will Break Your Heart and Lift Your Soul | queen | Somebody to Love | `/read/queen/somebody-to-love/` | 10.610 | 2:26 | Sí |
| 2 | `1B7NX634aO4` | Don't Stop Me Now: The Song Queen Never Played Live in America | queen | Don't Stop Me Now | `/read/queen/dont-stop-me-now/` | 7.030 | 2:48 | Sí |
| 3 | `vF9LbtE8ASw` | Inside Freddie Mercury's Mind: The Making of Bohemian Rhapsody | queen | Bohemian Rhapsody | `/read/queen/bohemian-rhapsody/` | 6.679 | 4:52 | Sí |
| 4 | `6JJ3BBXBdow` | Discover the hidden origins of Michael Jackson's Smooth Criminal | michael-jackson | Smooth Criminal | `/read/michael-jackson/smooth-criminal/` | 5.712 | 3:30 | — |
| 5 | `_WWj8mkVGEs` | Why "Welcome to the Jungle" Became Guns N' Roses' Greatest Hit | guns-n-roses | Welcome to the Jungle | `/read/guns-n-roses/welcome-to-the-jungle/` | 3.430 | 2:19 | — |
| 6 | `fxiV_4pDdIs` | 'We Will Rock You' Like Never Before – The Untold Story of Queen's Iconic Anthem | queen | We Will Rock You | `/read/queen/we-will-rock-you/` | 3.158 | 1:59 | — |
| 7 | `yDl5VOHFV7Q` | The Girl Who Broke Guns N' Roses | guns-n-roses | November Rain | `/read/guns-n-roses/november-rain/` | 2.434 | 4:41 | — |
| 8 | `r0FZg20Vj60` | Freddie Mercury Wrote a Hit Song… In the Bathtub?! | queen | Crazy Little Thing Called Love | `/read/queen/crazy-little-thing-called-love/` | 2.424 | 2:05 | — |
| 9 | `n6LxaDe6XDc` | The Joke Riff That Became Guns N' Roses' Biggest Hit | guns-n-roses | Sweet Child O' Mine | `/read/guns-n-roses/sweet-child-o-mine/` | 1.692 | 3:02 | — |
| 10 | `7BWWQq9fVCY` | Did Nirvana Steal This Riffs? The Killing Joke and Life Goes On Controversy | nirvana | Come As You Are | `/read/nirvana/come-as-you-are/` | 1.510 | 1:03 | — |
| 11 | `iP8R5shHBug` | Queen, Bowie, and the Fierce Competition Behind 'Under Pressure' | queen | Under Pressure | `/read/queen/under-pressure/` | 1.494 | 3:19 | — |
| 12 | `vHkvHfY9Occ` | What Makes "We Are the Champions" So Powerful? | queen | We Are the Champions | `/read/queen/we-are-the-champions/` | 1.322 | 2:04 | — |
| 13 | `Vp-EBvoHZBc` | This chorus girl was so good that Michael Jackson himself invited her to sing a duet | michael-jackson | I Just Can't Stop Loving You | `/read/michael-jackson/i-just-cant-stop-loving-you/` | 1.253 | 2:49 | — |
| 14 | `39Xy0oRXLvM` | Knockin' On Heaven's Door: Guns N' Roses' Greatest Cover Ever? | guns-n-roses | Knockin' On Heaven's Door | `/read/guns-n-roses/knockin-on-heavens-door/` | 1.170 | 2:04 | — |
| 15 | `9qVIupPiNuk` | The story behind We Are The World by #michaeljackson will surprise you | michael-jackson | We Are The World | `/read/michael-jackson/we-are-the-world/` | 899 | 3:48 | — |

## Canal ES — `what-a-show` (15)

| # | `video_id` | Título del video | Banda | Canción | Artículo | Vistas 90 d | Duración | Piloto |
| ---: | --- | --- | --- | --- | --- | ---: | ---: | :---: |
| 1 | `sFnLoRHMdYc` | La historia detrás de We Are The World te sorprenderá | michael-jackson | We Are The World | `/read/michael-jackson/we-are-the-world/` | 7.544 | 3:48 | Sí |
| 2 | `9PC6ZohffeY` | La balada que casi dividió a Guns N' Roses 💔🎹 | guns-n-roses | November Rain | `/read/guns-n-roses/november-rain/` | 2.135 | 4:40 | Sí |
| 3 | `T-dLcbKB-BY` | ¿Por qué Black or White causó tanto escándalo? | michael-jackson | Black or White | `/read/michael-jackson/black-or-white/` | 1.360 | 4:34 | — |
| 4 | `R8tXZqCnH10` | De Starlight a Thriller: El Cambio que Hizo Historia | michael-jackson | Thriller | `/read/michael-jackson/thriller/` | 515 | 4:21 | — |
| 5 | `JsJE82fTK3E` | Black de Pearl Jam: el monólogo de dolor que casi no sale a la luz | pearl-jam | Black | `/read/pearl-jam/black/` | 253 | 1:58 | — |
| 6 | `axu9_XUeSMg` | Paradise City: La Canción Que Nació Entre Whisky, Guitarras y Caos | guns-n-roses | Paradise City | `/read/guns-n-roses/paradise-city/` | 174 | 2:41 | — |
| 7 | `3SIH-U1IVII` | Aneurysm \| Kurt describe las sensaciones que Tobi Vail le provocaba | nirvana | Aneurysm | `/read/nirvana/aneurysm/` | 169 | 3:05 | — |
| 8 | `fJQoAQ--NO0` | La grabación casera que dio vida a Drain You | nirvana | Drain You | `/read/nirvana/drain-you/` | 168 | 3:07 | — |
| 9 | `qbrB6HMrqT4` | Cómo nació Welcome to the Jungle: Historia completa | guns-n-roses | Welcome to the Jungle | `/read/guns-n-roses/welcome-to-the-jungle/` | 129 | 2:19 | — |
| 10 | `O0_QDHB3P6A` | ¡Lo que no sabías de Estranged y su increíble video! | guns-n-roses | Estranged | `/read/guns-n-roses/estranged/` | 112 | 1:49 | — |
| 11 | `UEvBZGCpwvI` | Pearl Jam y la carta amarilla que inspiró su canción más triste | pearl-jam | Yellow Ledbetter | `/read/pearl-jam/yellow-ledbetter/` | 110 | 2:47 | — |
| 12 | `lJWEOsQUEHo` | El llanto de Frances Bean en la grabación de Rape Me | nirvana | Rape Me | `/read/nirvana/rape-me/` | 110 | 4:49 | — |
| 13 | `zImTR4xWgD0` | La historia secreta detrás del riff más icónico de Guns N' Roses | guns-n-roses | Sweet Child O' Mine | `/read/guns-n-roses/sweet-child-o-mine/` | 107 | 3:02 | — |
| 14 | `G9Cz5cyH8fk` | El oscuro significado de "Daughter" de Pearl Jam | pearl-jam | Daughter | `/read/pearl-jam/daughter/` | 105 | 2:01 | — |
| 15 | `5k3WJMj2jWI` | Nirvana destruye todo: Territorial Pissings en vivo | nirvana | Territorial Pissings | `/read/nirvana/territorial-pissings/` | 91 | 2:13 | — |

## Piloto de 5

Los 3 videos EN y los 2 ES con más vistas de la lista. Se etiquetan primero y
se leen a 14 días antes de tocar los 25 restantes.

| Canal | `video_id` | Canción | Vistas 28 d (2026-11-10 → 12-07) | Enlace etiquetado |
| --- | --- | --- | ---: | --- |
| EN | `8sZntxphT4A` | Somebody to Love | 2.028 | `https://storiesbehindsongs.com/read/queen/somebody-to-love/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=8sZntxphT4A` |
| EN | `1B7NX634aO4` | Don't Stop Me Now | 1.098 | `https://storiesbehindsongs.com/read/queen/dont-stop-me-now/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=1B7NX634aO4` |
| EN | `vF9LbtE8ASw` | Bohemian Rhapsody | 1.312 | `https://storiesbehindsongs.com/read/queen/bohemian-rhapsody/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=vF9LbtE8ASw` |
| ES | `sFnLoRHMdYc` | We Are The World | 2.452 | `https://storiesbehindsongs.com/read/michael-jackson/we-are-the-world/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=sFnLoRHMdYc` |
| ES | `9PC6ZohffeY` | November Rain | 641 | `https://storiesbehindsongs.com/read/guns-n-roses/november-rain/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=9PC6ZohffeY` |

**Vistas del piloto en los 28 días previos:** 7.531. Con el umbral de 0,1 % de
sesiones por vista, la puerta de 14 días equivale a unas **4 sesiones** (7,5
sesiones por 28 días).

**Estado del piloto (2026-12-28):** los 5 videos (3 EN, 2 ES) quedaron
etiquetados por el usuario en YouTube Studio con el enlace UTM de su artículo
en la **descripción** y, además, como **enlace clicable en la sección final del
video** (pantalla final/tarjeta de cierre), para que el espectador pase al
sitio con un clic sin copiar la URL. El mismo enlace se usa en ambos lugares;
no se añade un segundo destino.

- **Fecha de inicio del piloto:** 2026-12-28.
- **Ventana de lectura de 14 días:** 2026-12-28 → 2027-01-10 (inclusive).
- **Lectura objetivo:** **2027-01-13** (YouTube Analytics publica con 2–3 días
  de rezago; se anota la cobertura real).
- **Puerta:** ≥0,1 % de sesiones por vista en los 5 videos; si no se cumple,
  decisión escrita de ajuste antes de tocar los 25 restantes.
- **Comentario fijado:** confirmado por el usuario el **2026-12-28** en el
  canal EN y en el canal ES (Fase 0.4 cubierta en el piloto). El CTA en el
  outro sigue pendiente.
- **Verificación:** el MCP de YouTube es de solo lectura y no expone
  descripción ni pantalla final; el estado se registra como reportado por el
  usuario, pendiente de lectura con GA4 por `utm_campaign`/`utm_content`.

## Cobertura

La cobertura se calcula sobre las vistas del canal en el trimestre, no sobre
una estimación de formato largo.

| Canal | Vistas 90 d | Top 15 todos los formatos | Top 15 formato largo | **Los 15 seleccionados** | Cobertura |
| --- | ---: | ---: | ---: | ---: | ---: |
| EN | 133.986 | 55.394 (41,3 %) | 51.348 (38,3 %) | **50.817** | **37,9 %** |
| ES | 108.294 | 41.537 (38,4 %) | 31.064 (28,7 %) | **13.082** | **12,1 %** |
| **Total** | **242.280** | 96.931 (40,0 %) | 82.412 (34,0 %) | **63.899** | **26,4 %** |

Los 30 videos suman **12.287 vistas en los 28 días previos** (EN 8.479, ES
3.808). La meta del día 60 (≥50 sesiones/mes) exige por tanto un **0,41 %** de
sesiones por vista sobre esta base; la del día 30 (≥25), un **0,20 %**.

## Lo que hay que saber antes de editar

- **El canal EN sí es formato largo.** Los 15 seleccionados rinden casi lo mismo
  que el top 15 de todos los formatos (37,9 % vs 41,3 %). Añadir los Shorts no
  habría cambiado la selección.
- **El canal ES no.** Sus vistas están en Shorts y en videos «TOP N». Los 15
  videos de una sola canción solo cubren **12,1 %** del canal, y dos de ellos
  (We Are The World y November Rain) son el **74 %** de esa cobertura. La
  lectura del piloto ES no se puede extrapolar al canal.
- **Los «TOP N» son la excepción pendiente de decidir.** Los videos ES de
  formato largo sin artículo único suman unas **16.400 vistas** en 90 días:
  Queen TOP 10 (2.952), Nirvana TOP 8 (2.916), Beatles TOP 9 (2.897), MJ TOP 8
  (1.551), Pearl Jam TOP 8 (1.367), GNR TOP 8 (1.062), Queen TOP 5 (1.025), Led
  Zeppelin TOP 8 (831), tres «TOP 3» (549, 486 y 254) y dos recopilatorios más
  (245 y 227). No entran en la lista porque no tienen un artículo único. Si el
  lead aprueba enlazarlos a la página de banda, subirían la cobertura ES a
  ~27 %, pero dejan de cumplir la regla «un enlace por descripción a un
  artículo».
- **El «subtitle» de la ficha no es el del video.** El mapeo de canciones
  ambiguas se hizo con la descripción: `8sZntxphT4A` es *Somebody to Love*,
  `yDl5VOHFV7Q` y `9PC6ZohffeY` son *November Rain*, `r0FZg20Vj60` es *Crazy
  Little Thing Called Love*, `n6LxaDe6XDc` y `zImTR4xWgD0` son *Sweet Child
  O' Mine*, `7BWWQq9fVCY` es *Come As You Are* y `T-dLcbKB-BY` es *Black or
  White*.

## Estado de la descripción (tarea 0.5)

Auditoría con la metadata pública de cada video:

| Fecha | Estado | Videos |
| --- | --- | ---: |
| 2026-12-08 | Sin `storiesbehindsongs.com` | 28 |
| 2026-12-08 | Dominio como texto / URL sin UTM | 1 / 1 |
| 2026-12-09 | Enlace a la **home** `https://storiesbehindsongs.com`, sin UTM | **29** |
| 2026-12-09 | Sin dominio | 1 (`vF9LbtE8ASw`, *Bohemian Rhapsody*) |
| 2026-12-09 | Enlace al **artículo** con UTM | **0** |
| 2026-12-28 | **Piloto (5 videos)** con enlace al artículo + UTM en descripción y enlace clicable al final del video | **5** |
| 2026-12-28 | Resto de la lista (25 videos) con enlace al artículo + UTM | **0** (pendiente Fase 1.3) |

La actualización del 2026-12-09 añadió el dominio, pero a la **home** y sin UTM.
Eso no atribuye la visita a un video, no cumple la decisión 7 («ninguno a la
home») y no sustituye al enlace del artículo. De los 29, solo 8 tienen el enlace
en las dos primeras líneas; 13 en la 3, 7 en la 4 y 1 en la 13.

**Corrección pendiente (25 restantes):** reemplazar `https://storiesbehindsongs.com`
por el enlace del artículo de esta lista, en la segunda línea, y fijar el mismo
enlace como comentario. No se añade un segundo enlace. La tarea 0.5 y la 1.3
siguen siendo la misma edición en los 25 videos que faltan.

La revisión manual del 2026-12-07 contó «tres videos sin dominio» sobre los 12
videos más vistos de la ventana, que en su mayoría son Shorts; no se contradice,
midió otra muestra.

## Ajustes propuestos al lead

1. **Revisar las 30 filas** (tarea 0.3). El corte EN es nítido; el ES depende de
   aceptar que la cobertura sea 12,1 % o de abrir la excepción de los «TOP N».
2. **Cambiar el puesto 15 de EN por `patience`.** El puesto 16 es
   `aQv8ZTcvzjo` (*Patience*, 847 vistas) y el 17 `lBHuas1SbS0` (*Another One
   Bites the Dust*, 803). Sustituir `9qVIupPiNuk` (*We Are The World*, 899) por
   *Patience* cuesta 52 vistas y alinea el experimento YouTube con la ficha
   prioritaria de la Fase 2. No se aplica sin aprobación.
3. **Decidir si los «TOP N» enlazan a la página de banda.** Si se aprueba, se
   abre una lista complementaria; no se mezcla con esta.

## Enlaces listos para pegar

```text
8sZntxphT4A: https://storiesbehindsongs.com/read/queen/somebody-to-love/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=8sZntxphT4A
1B7NX634aO4: https://storiesbehindsongs.com/read/queen/dont-stop-me-now/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=1B7NX634aO4
vF9LbtE8ASw: https://storiesbehindsongs.com/read/queen/bohemian-rhapsody/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=vF9LbtE8ASw
6JJ3BBXBdow: https://storiesbehindsongs.com/read/michael-jackson/smooth-criminal/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=6JJ3BBXBdow
_WWj8mkVGEs: https://storiesbehindsongs.com/read/guns-n-roses/welcome-to-the-jungle/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=_WWj8mkVGEs
fxiV_4pDdIs: https://storiesbehindsongs.com/read/queen/we-will-rock-you/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=fxiV_4pDdIs
yDl5VOHFV7Q: https://storiesbehindsongs.com/read/guns-n-roses/november-rain/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=yDl5VOHFV7Q
r0FZg20Vj60: https://storiesbehindsongs.com/read/queen/crazy-little-thing-called-love/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=r0FZg20Vj60
n6LxaDe6XDc: https://storiesbehindsongs.com/read/guns-n-roses/sweet-child-o-mine/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=n6LxaDe6XDc
7BWWQq9fVCY: https://storiesbehindsongs.com/read/nirvana/come-as-you-are/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=7BWWQq9fVCY
iP8R5shHBug: https://storiesbehindsongs.com/read/queen/under-pressure/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=iP8R5shHBug
vHkvHfY9Occ: https://storiesbehindsongs.com/read/queen/we-are-the-champions/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=vHkvHfY9Occ
Vp-EBvoHZBc: https://storiesbehindsongs.com/read/michael-jackson/i-just-cant-stop-loving-you/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=Vp-EBvoHZBc
39Xy0oRXLvM: https://storiesbehindsongs.com/read/guns-n-roses/knockin-on-heavens-door/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=39Xy0oRXLvM
9qVIupPiNuk: https://storiesbehindsongs.com/read/michael-jackson/we-are-the-world/?utm_source=youtube&utm_medium=video&utm_campaign=stories-en&utm_content=9qVIupPiNuk
sFnLoRHMdYc: https://storiesbehindsongs.com/read/michael-jackson/we-are-the-world/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=sFnLoRHMdYc
9PC6ZohffeY: https://storiesbehindsongs.com/read/guns-n-roses/november-rain/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=9PC6ZohffeY
T-dLcbKB-BY: https://storiesbehindsongs.com/read/michael-jackson/black-or-white/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=T-dLcbKB-BY
R8tXZqCnH10: https://storiesbehindsongs.com/read/michael-jackson/thriller/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=R8tXZqCnH10
JsJE82fTK3E: https://storiesbehindsongs.com/read/pearl-jam/black/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=JsJE82fTK3E
axu9_XUeSMg: https://storiesbehindsongs.com/read/guns-n-roses/paradise-city/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=axu9_XUeSMg
3SIH-U1IVII: https://storiesbehindsongs.com/read/nirvana/aneurysm/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=3SIH-U1IVII
fJQoAQ--NO0: https://storiesbehindsongs.com/read/nirvana/drain-you/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=fJQoAQ--NO0
qbrB6HMrqT4: https://storiesbehindsongs.com/read/guns-n-roses/welcome-to-the-jungle/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=qbrB6HMrqT4
O0_QDHB3P6A: https://storiesbehindsongs.com/read/guns-n-roses/estranged/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=O0_QDHB3P6A
UEvBZGCpwvI: https://storiesbehindsongs.com/read/pearl-jam/yellow-ledbetter/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=UEvBZGCpwvI
lJWEOsQUEHo: https://storiesbehindsongs.com/read/nirvana/rape-me/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=lJWEOsQUEHo
zImTR4xWgD0: https://storiesbehindsongs.com/read/guns-n-roses/sweet-child-o-mine/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=zImTR4xWgD0
G9Cz5cyH8fk: https://storiesbehindsongs.com/read/pearl-jam/daughter/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=G9Cz5cyH8fk
5k3WJMj2jWI: https://storiesbehindsongs.com/read/nirvana/territorial-pissings/?utm_source=youtube&utm_medium=video&utm_campaign=what-a-show-es&utm_content=5k3WJMj2jWI
```

## Siguientes pasos

1. Revisión del lead de las 30 filas y de los tres ajustes propuestos.
2. ~~Etiquetar el piloto de 5 en YouTube Studio (tarea 0.4): descripción con el
   enlace en la segunda línea + el mismo enlace como comentario fijado.~~
   **Hecho en descripción, enlace final y comentario fijado el 2026-12-28**
   (comentario fijado confirmado en canal EN y ES).
3. Leer el piloto a 14 días (ventana 2026-12-28 → 2027-01-10; lectura objetivo
   **2027-01-13**) por `utm_content`; si no llega a 0,1 %, decisión escrita de
   ajuste antes de tocar los 25 restantes.
4. Si pasa, etiquetar los 25 restantes en lotes de 5 (Fase 1.3), con el mismo
   patrón de descripción + comentario fijado + enlace final cuando aplique.
