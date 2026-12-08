# Podcast de audio: feed RSS retirado

> **Estado:** Vigente (decisión de no continuar por ahora)
> **Última actualización:** 2026-12-08
> **Responsable:** producto / contenido

## Contexto

Entre 2024 y 2026 el proyecto distribuyó un podcast de audio por banda con el
formato «Podcast | {Banda} - Historias detrás de sus canciones». Los episodios
eran clips de **1 a 3 minutos** derivados de las historias del sitio y se
publicaron en Spotify y Amazon Music; YouTube Music ya mostraba varias bandas
como podcast (por ejemplo, «Nirvana | Historias detrás de sus canciones»).

La distribución se hacía con un **feed RSS propio por banda**, alojado fuera de
este repositorio (sitio legacy / archivo del propietario):

```text
https://storiesbehindsongs.com/feed/{banda}.xml
```

Ejemplo real: `https://storiesbehindsongs.com/feed/ledZeppelin.xml`.

El feed incluía los episodios con sus archivos de audio en `<enclosure>` y las
etiquetas `itunes:*`. **Nunca formó parte del código de Next.js**: no hay ruta,
archivo estático ni variable de entorno que lo genere en este repositorio.

## Qué pasó en la migración

Al cortar el dominio al sitio Next (2026-12-07), la familia de feeds
`/feed/{banda}.xml` dejó de existir. YouTube y Spotify siguieron consultando la
URL y recibieron **404**, por lo que YouTube avisó que algunos episodios no se
subirían.

Evidencia (logs HTTP de Railway):

| Fecha | Cliente | Ruta | Estado |
| --- | --- | --- | --- |
| 2026-12-06 22:52 → 2026-12-07 23:24 | `Googlebot/2.1` | `/feed/ledZeppelin.xml` | 404, cada ~5 min |
| 2026-12-06 22:52 → 2026-12-07 23:24 | `Spotify/1.0` | `/feed/ledZeppelin.xml` | 404, cada ~5 min |

No era un fallo temporal de YouTube ni del hosting: era un 404 permanente de un
archivo que no se migró.

## Decisión

**No retomar el podcast de audio por ahora y no restaurar el feed.** El
propietario retiró la integración del lado de YouTube/Spotify el 2026-12-08 y el
feed queda documentado aquí solo como historial, por si en el futuro se quiere
reabrir.

Razones:

- Episodios de 1–3 minutos: inventario publicitario mínimo en YouTube (los
  mid-rolls requieren 8+ minutos) y en audio el CPM por descarga es bajo.
- El tráfico no era atribuible: GA4 registró **2 sesiones desde YouTube en 28
  días** y los enlaces de las descripciones no tenían UTM. Un podcast nuevo
  heredaría el mismo problema.
- El esfuerzo compite con la palanca que sí tiene retorno: el formato largo en
  español. En la línea base 2026-11-09 → 2026-12-06, el canal ES retuvo
  **187 s por vista** frente a **40 s** del canal EN.
- El objetivo del proyecto es ingreso por sesión sin degradar la lectura; el
  podcast de clips no acerca a ese objetivo.

## Alcance del retiro

- **Fuera del repositorio:** el propietario retiró el feed y su configuración en
  YouTube/Spotify. No hay nada que borrar en el código.
- **Sin cambios en `/feed.xml`:** es el feed RSS de **artículos** (30 historias,
  solo extracto, SPEC 17), no el feed de podcast. Sigue vigente y no se toca.
- **Sin cambios en `/feed/rss.xml`:** es el 301 del feed de artículos legacy a
  `/feed.xml`, también ajeno al podcast.

## Si se decide reabrirlo

El feed y los audios originales deben recuperarse de un backup del hosting
legacy. Para que la reapertura tenga sentido, el experimento debe cumplir:

1. **Episodios de 10–15 minutos** reutilizando el audio de videos largos, con
   producción menor a una hora por episodio.
2. **Feed estable** en una URL definitiva (propia o de un host de podcast):
   HTTP 200, `application/rss+xml`, sin redirects, sin `www` roto, accesible
   para Googlebot/Spotify y con `<enclosure>` + `itunes:*` válidos.
3. **Atribución desde el día uno:** un CTA y una UTM distinta por episodio
   hacia `/read/{banda}/{cancion}/`.
4. **Ventana de 90 días y 8 episodios** con tres métricas: descargas, sesiones
   referidas y ingreso por episodio. Si no mueve ninguna, se cierra sin culpa.
5. **Validación previa:** Cast Feed Validator o Podcast Index antes de enviar el
   feed a YouTube, Spotify o Amazon.

## Evidencia y referencias

- Advertencia de YouTube recibida en diciembre de 2026 (feed inaccesible).
- Logs HTTP de Railway del 2026-12-06 y 2026-12-07 (404 de Googlebot y Spotify).
- Ficha pública del podcast en Spotify: episodios de 1–3 minutos, 29 de mayo de
  2024.
- [medicion/03-youtube.md](../medicion/03-youtube.md): línea base de canales,
  retención y falta de UTM.
- [estrategia/02-monetizacion-adsense.md](02-monetizacion-adsense.md): objetivo
  de ingreso por sesión.
