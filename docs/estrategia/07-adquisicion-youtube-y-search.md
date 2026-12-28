# Adquisición: YouTube y búsqueda

> **Estado:** Vigente
> **Última actualización:** 2026-12-21
> **Responsable:** producto / SEO / analítica

## Contexto

El sitio tiene un problema de distribución, no de contenido. Las 75 fichas
existen, están en el sitemap, las muestras inspeccionadas están indexadas,
cargan rápido y quien entra las lee: la sesión orgánica media dura entre 3 y
4 minutos y la tasa de interacción del canal `Organic Search` es del 65 %. Lo
que falta es que alguien llegue.

Hoy el sitio recibe **alrededor de una sesión orgánica al día** en la ventana
10 nov–7 dic (antes del salto del 6 de diciembre; desde entonces GA4 registra
~10 sesiones orgánicas/día en el corte sin centro de datos: 106 sesiones en
7–17 dic). En el mismo trimestre, los dos canales de YouTube sumaron
**242.280 vistas**. La distancia entre esos dos números sigue siendo la mayor
oportunidad de distribución disponible y no cuesta dinero: cuesta editar
descripciones y ordenar la medición.

Este documento fija el diagnóstico, las fases y las metas. La implementación
paso a paso vive en
[`specs/25-adquisicion-youtube-y-search.md`](../../specs/implementados/25-adquisicion-youtube-y-search.md)
y el procedimiento manual en
[`docs/operacion/09-adquisicion-utm.md`](../operacion/09-adquisicion-utm.md).

> **Actualización 2026-12-18 (SPEC 34).** Las cifras de adquisición de este
> documento son de la ventana 2026-11-10 → 2026-12-07, anteriores al salto del
> 6 de diciembre. La lectura vigente es GSC 7–16 dic: **95 clics y 24.079
> impresiones en 10 días** (~9,5 clics/día, ~285/mes), posición 8,96 y CTR
> 0,395 %; **no-home 0,287 % (68 / 23.676)**. En GA4 sin Singapur/China
> (7–17 dic) hay **106 sesiones orgánicas** con 68,9 % de interacción. El
> diagnóstico de CTR se mantiene y se refuerza: el cuello de botella ya no es
> el volumen absoluto de clics frente a 55/mes, sino la conversión de
> impresiones a clic. Las metas revisadas están en
> [`00-objetivos-y-kpis.md`](00-objetivos-y-kpis.md) y en la
> [SPEC 34](../../specs/34-ingresos-adsense-ctr-cualificado-fill-distribucion.md);
> el plan de YouTube/UTM de este documento sigue vigente.

## Evidencia

### Búsqueda (Search Console, 2026-11-10 → 2026-12-07)

| Métrica | Valor |
| --- | ---: |
| Clics | 31 |
| Impresiones | 2.034 |
| CTR | 1,52 % |
| Impresiones de la home (marca) | 305 |
| Clics de la home | 24 |
| **CTR de páginas distintas de la home** | **0,40 % (7 clics / 1.729 impresiones)** |

| Página | Impresiones | Clics | Posición media |
| --- | ---: | ---: | ---: |
| `/read/guns-n-roses/patience/` | 541 | 2 | 15,2 |
| `/read/michael-jackson/we-are-the-world/` | 326 | 1 | 17,7 |
| `/read/pearl-jam/better-man/` | 102 | 0 | 17,7 |
| `/read/guns-n-roses/estranged/` | 90 | 0 | 34,0 |
| `/read/michael-jackson/smooth-criminal/` | 68 | 0 | 24,9 |

Dos URLs concentran el 43 % de las impresiones y producen 3 clics. El resto es
cola larga repartida en una treintena de URLs.

**La tendencia acaba de girar, y cambia el diagnóstico.** La media de 28 días
(15,2 y 17,7) incluye octubre; en las **últimas dos semanas** `patience` está en
**posición 11,9** con 261 impresiones y **1 clic**, y `we-are-the-world` en
**13,2** con 200 impresiones y **0 clics**. El 6 de diciembre el sitio hizo 272
impresiones y 7 clics (posición media 8,97) y GA4 registró 7 sesiones orgánicas;
el 7 de diciembre, 13.

Es decir: el cuello de botella ya no es la posición, es el **CTR**. A posición 12
se espera del orden del 1–1,5 % y se está en 0,4 %: entre dos y cuatro veces por
debajo. Por eso la Fase 2 trabaja el fragmento visible (`subtitle`, título y
metadatos), no el ranking.

Consecuencia operativa: **no se toca plantilla, arquitectura ni títulos ahora**.
Cualquier cambio de plantilla reinicia la lectura justo cuando la curva sube.

### Sitio (GA4, 2026-09-09 → 2026-12-07)

| Canal | Sesiones |
| --- | ---: |
| Direct | 1.091 |
| Organic Search | 108 |
| Organic Social | 18 |
| Organic Video | 11 |
| Referral | 1 |
| **Total** | **1.234** |

De las 1.234 sesiones, **789 (64 %) son de Singapur (707) y China (82)**. El
canal Direct, donde caen casi todas, tiene 13 % de interacción y 38 s de
duración: patrón de crawler ya documentado en
[`medicion/04-adsense-ga4-y-trafico-interno.md`](../medicion/04-adsense-ga4-y-trafico-interno.md).
El tráfico real del sitio es de unas **140 sesiones por trimestre**.

Además, el **77 %** de las sesiones orgánicas aterrizan en la home (83 de 108):
los artículos todavía no reciben clics de búsqueda, solo impresiones.

El bot no solo visita la home: aterriza en fichas concretas. `billie-jean` (35
sesiones), `man-in-the-mirror` (34) y `beat-it` (31) desde Singapur, con 3,25 %
de interacción y 0,6 s de duración media. Por eso la contaminación afecta
justamente a la métrica de artículo que se quiere leer, y por eso el filtro va
por comparación y no por «quitar la home».

### YouTube (2026-09-08 → 2026-12-07)

| Métrica | `stories` (EN) | `what-a-show` (ES) |
| --- | ---: | ---: |
| Vistas | 133.986 | 108.294 |
| Minutos vistos | 51.136 | 156.695 |
| Duración media por vista | 37 s | 170 s |
| Suscriptores ganados / perdidos | 362 / 90 | 244 / 80 |

El 53 % y el 52 % de las vistas son Shorts, que no llevan enlace clicable: de las
242.280 vistas del trimestre, unas **115.000 son de formato largo**. Con 11
sesiones desde `youtube.com/referral`, la conversión es del **0,01 %**. En la
ventana de 28 días de la SPEC 24 (2026-11-09 → 12-06) fueron unas 30.000 vistas
largas.

**La cobertura manda sobre el total.** Los 15 videos más vistos de cada canal
suman el **41 % de las vistas del canal EN** (55.394 de 133.986) y el **38 % del
ES** (41.537 de 108.294). Pero esa cifra es del **top 15 de todos los formatos**,
no de la lista que se va a etiquetar. La lista real de 30 —formato largo con
artículo único— cubre **26,4 %**: **37,9 % del EN** (50.817 vistas) y **12,1 %
del ES** (13.082). La diferencia no es un error de la lista: es que el canal ES
concentra sus vistas en Shorts y en videos «TOP N», que no tienen un artículo
único.

Dos consecuencias:

- En el EN, el formato largo es el canal: los 15 seleccionados rinden casi lo
  mismo que el top 15 de todos los formatos (37,9 % vs 41,3 %).
- En el ES, los 15 videos de una sola canción cubren poco y dos de ellos (We Are
  The World y November Rain) son el 74 % de esa cobertura. Los «TOP N» sin
  artículo único suman unas 16.400 vistas en 90 días y quedan como excepción a
  decidir; si se enlazan a la página de banda, la cobertura ES subiría a ~27 %,
  no al 38 %.

El contenido ya mapea: *Somebody to Love*, *Don't Stop Me Now*, *Bohemian
Rhapsody*, *Smooth Criminal*, *Welcome to the Jungle*, *We Will Rock You*,
*November Rain*, *We Are the World* y *Patience* tienen artículo equivalente. La
lista completa, el mapeo y los enlaces UTM están en
[`operacion/10-lista-30-videos.md`](../operacion/10-lista-30-videos.md).

**La descripción no estaba resuelta.** La revisión del 2026-12-08 sobre los 30
seleccionados —con la metadata pública de cada video— da **28 de 30 sin el
dominio** en la descripción, 1 con el dominio como texto sin URL, 1 con URL sin
UTM y **0 con UTM**. La revisión manual del 2026-12-07 contó «tres sin dominio»
sobre los 12 videos más vistos de la ventana, que en su mayoría son Shorts; no se
contradice, midió otra muestra. La tarea 0.5 y la 1.3 son la misma edición en 30
descripciones, no en tres.

### Otros canales

Discover y Noticias: 0 impresiones. Imagen: 79 impresiones y 0 clics.
Vídeo: 7 impresiones y 0 clics. La búsqueda web es el único canal orgánico con
volumen; el resto no justifica trabajo todavía.

## Diagnóstico

1. **YouTube no envía tráfico.** 242 mil vistas por trimestre y 11 sesiones. No
   falta destino —falta enlace etiquetado, comentario fijado y un CTA que se vea.
   Los Shorts, que son la mitad de las vistas, no convierten y no se corrigen.
2. **La búsqueda pierde clics en la página 1.** Dos fichas con el 43 % de las
   impresiones producen 3 clics en 28 días (1 en los últimos 14) estando en
   posición 12–13. El problema ya no es llegar: es que el fragmento no se
   elige.
3. **La medición no permite decidir.** Sin UTM no hay atribución por canal ni
   por video, y con 64 % de sesiones bot —que además aterrizan en fichas— la
   métrica de artículo está contaminada.

## Estrategia por fases

### Fase 0 — Instrumentación y plumbing (0–7 días)

Objetivo: poder medir antes de empujar.

- Crear dos **comparaciones guardadas** en GA4: «tráfico válido» (excluye
  `hostName` = `localhost` y `127.0.0.1`) y «sin centro de datos» (excluye
  Singapur y China). Los reportes de decisión se leen con una de las dos y se
  anota cuál. **No se usan filtros de datos por país**: GA4 no los admite y los
  filtros por IP no excluyen `localhost`, porque Google ve la IP pública.
- Cerrar el pendiente de la SPEC 23: enviar `/sitemap.xml` y retirar los cuatro
  sitemaps legacy en Search Console. Verificado el 2026-12-08: `patience` sigue
  asociada a `sitemapImg.xml`, `sitemapNews.xml`, `sitemapVideo.xml` y
  `stories.xml`.
- Etiquetar con UTM **5 videos piloto** (3 del canal EN, 2 del ES) con la
  convención ya fijada en `medicion/03-youtube.md`: `utm_source=youtube`,
  `utm_medium=video|shorts`, `utm_campaign=stories-en|what-a-show-es`,
  `utm_content={video_id}`. El enlace fijo de la portada de cada canal usa
  `utm_medium=channel` y `utm_content=channel-links`; se reporta aparte de la
  métrica puente por video.
- Corregir los videos cuya descripción no incluye el dominio.

Cierre: 5/5 piloto etiquetados, comparaciones documentadas, un solo sitemap en
GSC y cobertura de vistas anotada.

### Fase 1 — Convertir YouTube en canal de adquisición (8–60 días)

Objetivo: que la audiencia existente llegue al artículo.

- **Puerta del piloto:** a los 14 días, si los 5 videos no alcanzan un 0,1 % de
  sesiones por vista, se documenta el ajuste antes de editar los otros 25. El
  canal EN retiene 37 s por vista, así que «la audiencia no lee» es un riesgo
  real, no teórico.
- Plantilla de descripción de tres líneas: gancho, enlace con UTM, y
  **comentario fijado** con el mismo enlace. Se aplica a todo video nuevo y a
  los 25 restantes.
- CTA hablado en el outro de los videos largos. En el canal ES la gente llega al
  minuto 2:50 de media, así que el outro sí se ve; en el EN, con 37 s, el CTA va
  al principio o no existe.
- Pantalla final y tarjeta hacia el artículo cuando la pieza lo permita.
- En Shorts: enlace en el comentario fijado y en la descripción del video largo
  asociado. **No se esperan clics desde Shorts** y no se usan para fijar metas.
- Medición semanal: sesiones por `utm_campaign` y `utm_content`, y la métrica
  puente **sesiones por 1.000 vistas largas**.

Meta al día 60: ≥50 sesiones/mes desde YouTube. La base medida de los 30
seleccionados es **12.287 vistas en 28 días** (2026-11-10 → 12-07), así que la
meta exige un **0,41 %** de sesiones por vista; la del día 30 (≥25) exige 0,20 %
y la del día 90 (≥80), 0,65 %. La meta se mide contra la cobertura anotada, no
contra las 242.280 vistas del trimestre. La línea base y la cuenta están en
[`medicion/05-linea-base-adquisicion.md`](../medicion/05-linea-base-adquisicion.md).

### Fase 2 — Subir las dos fichas que ya tienen demanda (30–90 días)

Objetivo: convertir impresiones en clics sin reiniciar la medición editorial.

- El fragmento que se ve es el **hero**, no el primer párrafo: la ficha muestra
  título, banda y `subtitle` antes del video, y el bloque `YoutubeChannelPromo`
  empuja el cuerpo hacia abajo. Por eso el trabajo es reescribir `subtitle` y
  metadatos, que además alimentan la `description`. No se toca la plantilla.
- `patience` y `we-are-the-world`: responder quién la escribió, cuándo y por qué
  en ≤150 caracteres visibles sobre el video. Tres enlaces internos entrantes
  por ficha, **desde historias fuera del lote 1**, para no contaminar el
  experimento editorial.
- **No se compite por «lyrics».** El 42 % de las impresiones de `patience` (171
  de 408) son consultas de letra, donde Genius y AZLyrics no se ganan. La
  intención ganable es significado, autoría e historia; se documenta y se deja
  de perseguir la otra.
- **Intención ganable (tarea 2.6).** La lectura del 2026-12-08 confirma 98
  consultas y 408 impresiones para `patience`: 44 consultas y 171 impresiones
  (41,9 %) contienen «lyrics»/«letra». El `subtitle` y el primer párrafo que se
  escriban en 2.1 responden a **quién la escribió, cuándo y por qué**, no a la
  letra. La letra se queda en la página por lectura; no se persigue su ranking
  ni se reescribe para competir con Genius o AZLyrics.
- Cola larga: las fichas con posición ≤15 y cero o un clic. Hoy son **nueve**:
  `killer-queen`, `crazy-little-thing-called-love`, `somebody-to-love`,
  `polly`, `breed`, `drain-you`, `dont-cry`, `i-just-cant-stop-loving-you` y
  `love-me-do`. Mismo patrón, coste bajo.
- Lotes 2–4 de la SPEC 18 **después del 2026-12-31**, sin solaparlos entre sí
  ni con cambios de plantilla.

Meta al día 90: ≥55 clics/mes, CTR de páginas distintas de la home ≥1,5 % y
posición ≤11 en `patience` y `we-are-the-world` **medida por URL**. No se usa la
posición media de la propiedad: la mueve la home. La cuenta: ~2.100 impresiones
no-home al mes al 1,5 % son 31 clics, más ~25 de la home.

### Decisiones programadas (fuera de esta spec)

Objetivo: decidir con datos si se amplía el sitio, no ampliarlo por intuición.
Ninguna de estas tres entra en los criterios de aceptación de la SPEC 25: cada
una abre su propia spec o su propia nota de decisión.

- **Español: la decisión vigente se mantiene.** El umbral de
  [`03-idioma-espanol.md`](03-idioma-espanol.md) exige ≥10 % de impresiones en
  consultas en español durante dos ventanas de 28 días; hoy son ~0,9 %. El canal
  ES es un activo de **alcance**, no una prueba de demanda de búsqueda. La
  revisión formal es el **2027-03-07** (90 días post-DNS, 2026-12-07). Si para
  entonces el funnel de la Fase 1 demuestra que el canal ES puede enviar
  tráfico, se añade ese dato a la decisión, sin saltarse los otros dos
  criterios.
- **Páginas de lista:** los videos *TOP 10 historias de Queen* (36.401 vistas),
  *TOP 9 curiosidades de The Beatles* (43.621) y *TOP 8 historias de Nirvana*
  (146.227) prueban demanda de formato «lista» que el sitio no cubre: solo tiene
  índices de banda. Es candidato a spec aparte, con plantilla y `ItemList`
  propios.
- **Shorts:** extender la arquitectura de `/videoclip/{banda}/{canción}/` (hoy
  8 canciones de Michael Jackson) a los 20 shorts con más vistas. Es la única
  señal de vídeo del sitio y ya está probada.

Meta al día 180 (fuera de esta spec): decisión de idioma documentada con datos,
2 páginas de lista publicadas y medidas, 20 shorts con watch page.

## Metas

**Metas revisadas el 2026-12-18 (SPEC 34).** Las metas originales del 2026-12-08
(≥40, ≥55 y ≥100 clics/mes; CTR no-home ≥1,5 % y ≥2,2 %) quedan superadas en
clics por el salto del 6 de diciembre (~285 clics/mes de run-rate) y sustituidas
por un objetivo de CTR y de clics absolutos coherente con la nueva base. Las
metas de YouTube se mantienen.

| Horizonte | Meta revisada (2026-12-18) | Cómo se verifica |
| --- | --- | --- |
| 2027-01-07 (30 d) | Piloto de 5 videos, comparaciones documentadas, un solo sitemap, ≥25 sesiones/mes desde YouTube, lectura de CTR no-home (base 0,287 %) | GA4 por `utm_campaign`; GSC |
| 2027-02-06 (60 d) | 30/30 videos etiquetados, ≥50 sesiones/mes desde YouTube, CTR no-home ≥0,50 % (~430–460 clics/mes) | GA4; GSC |
| 2027-03-07 (90 d) | **~600–800 clics/mes, CTR no-home ≥0,80–1,00 %**, posición ≤11 por URL en las dos fichas, ≥80 sesiones/mes desde YouTube | GSC; GA4 |
| 2027-06-07 (180 d) | **≥1.000–1.200 clics/mes, CTR no-home ≥1,5 %**, 20 consultas en top 10, ≥150 sesiones/mes desde YouTube | GSC; GA4 |

Las metas de 60, 90 y 180 días son hipótesis hasta la lectura de los 28 días
completos posteriores al 2026-12-07 (2027-01-04). Se revisan cada mes y se
sustituyen por evidencia; no se reescriben para que cuadren.

### Lectura 2026-12-21 (SPEC 35)

Última semana completa disponible de YouTube Analytics: **12–18 dic**. `stories`
suma 9.247 vistas / 3.031 minutos; `what-a-show` 7.132 vistas / 10.087 minutos;
**16.379 vistas combinadas** y ~1 sesión orgánica de vídeo en GA4 en la semana
14–20, con 0 impresiones/ingreso atribuibles. El piloto UTM de 5 vídeos de la
SPEC 25 sigue pendiente de ejecución: sin UTM no se puede atribuir la visita al
canal ni medir la cadena `utm_campaign` → sesiones → `ad_impression`/
`totalAdRevenue`. La puerta de 0,1 % sesiones/vista a 14 días y los runbooks de
edición siguen siendo propiedad de SPEC 25; SPEC 35 solo coordina la lectura
semanal en
[`../medicion/04-adsense-ga4-y-trafico-interno.md`](../medicion/04-adsense-ga4-y-trafico-interno.md).

**Actualización 2026-12-28 (piloto UTM iniciado):** el usuario completó el
etiquetado de los 5 videos del piloto (3 EN, 2 ES) en YouTube Studio: enlace
UTM del artículo en la descripción y, además, enlace clicable en la sección
final del video para que el espectador pase al sitio con un clic. Fecha de
inicio: **2026-12-28**; ventana de 14 días: **2026-12-28 → 2027-01-10**; lectura
objetivo: **2027-01-13** (rezago de YouTube de 2–3 días). El **comentario
fijado** quedó confirmado por el usuario el **2026-12-28** en los canales EN y
ES; el CTA en el outro sigue pendiente. El piloto queda en observación hasta la
lectura; no se tocan los 25 restantes antes de esa decisión. Ese mismo día el
usuario colocó el enlace de la portada con UTM (`utm_medium=channel`,
`utm_content=channel-links`) en los dos canales; el tráfico de canal se reporta
aparte y no entra en la métrica puente ni en la cobertura de videos.

## Lo que no se hace

- Comprar tráfico ni usar Shorts para inflar sesiones.
- Cambiar el título para cazar CTR sin cambiar el fragmento que responde. El
  título se queda; lo que se reescribe es `subtitle` y metadatos, que es donde
  vive la respuesta y lo que Google muestra.
- Publicar historias en serie sin consulta de origen.
- Traducir el sitio al español antes de cumplir el umbral documentado.
- Reiniciar la ventana de medición del lote 1 (cierra el 2026-12-31).

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un update de Google revierte la posición ganada | No cambiar plantilla ni títulos; leer a 28 días y comparar con la curva, no con un solo día |
| La comparación deja fuera tráfico real y parece una caída | Reportar sesiones con interacción y anotar la comparación; la caída se documenta como corrección de medición |
| Editar 30 descripciones a mano se eterniza | Piloto de 5, luego lotes de 5; checklist en `operacion/09-adquisicion-utm.md` |
| El tráfico de YouTube desvía la lectura editorial del lote 1 | La decisión del lote 1 se toma solo con CTR/posición de GSC por URL |
| Extender shorts/listas abre demasiado frente | Cada extensión va a su propia spec; SPEC 25 no las implementa |

## Siguientes pasos

1. Crear las dos comparaciones en GA4 y retirar los cuatro sitemaps legacy en
   Search Console. La lógica de las comparaciones está verificada y documentada.
2. Revisar con el lead la lista de 30
   ([`operacion/10-lista-30-videos.md`](../operacion/10-lista-30-videos.md)). El
   **piloto de 5 quedó etiquetado el 2026-12-28** (descripción + enlace
   clicable al final del video); la línea base está congelada el 2026-12-08 en
   [`medicion/05-linea-base-adquisicion.md`](../medicion/05-linea-base-adquisicion.md).
3. Leer el piloto de 5 videos a 14 días (**lectura objetivo 2027-01-13**;
   ventana 2026-12-28 → 2027-01-10) y decidir antes de editar los 25 restantes.
4. Revisar semanalmente `utm_campaign` en GA4 y la posición de `patience` y
   `we-are-the-world` en GSC.
5. El **2027-01-04** leer el cierre del lote 1 y el **2027-03-07** la revisión
   de idioma.
