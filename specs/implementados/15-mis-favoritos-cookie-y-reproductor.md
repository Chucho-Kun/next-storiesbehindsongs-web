# SPEC 15 — Mis favoritos con cookie, botón flotante y reproductor embebido

> **Estado:** Aprobado
> **Depende de:** SPEC 09, SPEC 14
> **Fecha:** 2026-12-03
> **Objetivo:** Permitir que cualquier visitante guarde canciones en una cookie de hasta 20 favoritos y las escuche, lea o abra su álbum desde `/favorites/`, con un botón estrella en la ficha y un acceso flotante global.

## Por qué existe esta spec

Hoy la ficha `/read/[band]/[song]/` termina el hero con un único botón, **View Only Video** (`src/shared/sections/StoryHero.tsx`). No existe ninguna forma de guardar canciones, no hay página de favoritos y el sitio no escribe cookies propias más allá de la preferencia de traducción (`googtrans`).

El usuario pidió tres piezas nuevas:

1. Un botón **ADD TO MY FAVORITES** con estrella junto a **View Only Video**.
2. Una cookie local que guarde la canción, el álbum, el año y el video de YouTube de cada favorito.
3. Un botón flotante rojo con estrella, visible en el home y en el resto de páginas cuando exista al menos un favorito, que lleve a una página especial con la foto del artículo, los datos de la canción y los botones **READ ARTICLE** y **GO TO ALBUM**.

Durante la definición se añadió un reproductor de YouTube en esa página. Se resolvió como **un solo reproductor arriba de la lista**: al hacer clic en la portada de una tarjeta se carga ese video en el reproductor y empieza a reproducirse. No hay iframes por tarjeta, no hay autoplay al entrar a la página y no hay avance automático.

La spec se apoya en la SPEC 14 para **GO TO ALBUM**: las páginas `/albums/[band]/[album]/` y `getAlbumByBandSlugAndName` ya están implementadas en la rama `spec-14-album-pages` (`b8886af`). Esta spec no crea páginas de álbum; solo enlaza a ellas.

Restricciones que condicionan el diseño:

- Las páginas son estáticas con ISR de 60 s. La cookie no puede leerse en el servidor durante el render; todo acceso a `document.cookie` ocurre en componentes cliente y dentro de `useEffect`.
- Una cookie pesa como máximo ~4 KB. La instantánea completa se guarda en formato compacto, con tope de 20 favoritos y un segundo límite de 3 800 bytes codificados.
- El layout raíz se conserva entre navegaciones cliente. El botón flotante no se vuelve a montar al cambiar de ruta; para refrescarlo se emite un evento propio cada vez que se escribe la cookie.

## Alcance

**Dentro:**

### 1. Librería de favoritos y cookie

- `src/lib/favorites.ts` (nuevo, sin APIs de navegador ni `"use client"`). Contiene tipos, constantes y funciones puras que también usa el servidor:
  - `Favorite`: `bandSlug`, `band`, `songSlug`, `song`, `album`, `year`, `youtubeId`, `coverPath`, `albumSlug`.
  - `COOKIE_NAME = "sbs_favorites"`, `COOKIE_VERSION = 1`, `MAX_FAVORITES = 20`, `MAX_COOKIE_BYTES = 3800`, `MAX_AGE_SECONDS = 31536000` (un año), `FAVORITES_EVENT = "sbs:favorites-changed"`.
  - `favoriteKey(favorite)`: `"{bandSlug}/{songSlug}"`.
  - `songNameFromTitle(title)`: parte anterior al primer `|`, recortada; si queda vacía, el título completo recortado. Ejemplo: `"Misty Mountain Hop | A criticism…"` → `"Misty Mountain Hop"`.
  - `albumName(album)`: quita el paréntesis final que contiene un año. `"Nevermind (1991)"` → `"Nevermind"`; `"Hey Jude (Single 1968)"` → `"Hey Jude"`; si no hay paréntesis con año, devuelve el texto recortado.
  - `albumYear(album)`: año de 4 dígitos del paréntesis final; `""` si no existe.
  - `encodeFavorites(items)`: JSON compacto versionado, con tuplas en lugar de objetos para ahorrar bytes:
    ```json
    {"v":1,"items":[["nirvana","Nirvana","something-in-the-way","Something in the Way","Nevermind","1991","4VxABCDEFG1","/covers/nirvana-something-in-the-way.webp","nevermind"]]}
    ```
  - `decodeFavorites(raw)`: parsea, valida y descarta entradas inválidas; nunca lanza. Devuelve como máximo 20.
  - `isFavorite(items, favorite)`, `addFavorite(items, favorite)`, `removeFavorite(items, key)`.
  - `fitsCookie(items)`: `encodeURIComponent(encodeFavorites(items)).length <= MAX_COOKIE_BYTES`.
- **Validación de datos leídos** (defensa contra una cookie editada a mano):
  - `bandSlug`, `songSlug` y `albumSlug` deben cumplir `^[a-z0-9]+(?:-[a-z0-9]+)*$`; `albumSlug` también admite `null`.
  - `youtubeId` debe cumplir `^[A-Za-z0-9_-]{11}$`.
  - `coverPath` debe empezar por un único `/` y contener solo caracteres de path (`^/(?!/)[A-Za-z0-9._~!$&'()*+,;=:@%/-]*$`).
  - `band`, `song` y `album` son textos recortados de hasta 255 caracteres.
  - `year` es `^\d{4}$` o cadena vacía.
  - Cualquier entrada que falle se descarta sin romper la lectura.
- `src/lib/favorites-cookie.ts` (nuevo, solo se importa desde componentes cliente):
  - `readFavorites()`: lee `document.cookie`, decodifica y llama a `decodeFavorites`; devuelve `[]` si no existe o está malformada.
  - `writeFavorites(items)`: si la lista está vacía, borra la cookie con `Max-Age=0`. Si no, escribe con `Path=/; Max-Age=31536000; SameSite=Lax` y `Secure` cuando `window.location.protocol === "https:"`. **No** usa `HttpOnly` porque el cliente debe leerla.
  - Comprueba el tamaño antes de escribir y verifica leyendo la cookie de vuelta. Devuelve `{ ok: true }` o `{ ok: false; reason: "full" | "blocked" }`.
  - Tras una escritura correcta emite `window.dispatchEvent(new CustomEvent(FAVORITES_EVENT))`.
  - `readFavorites` y `writeFavorites` solo se invocan dentro de `useEffect` o de manejadores de eventos; nunca durante el render.
- `src/lib/favorites.test.ts` (nuevo): pruebas de `songNameFromTitle`, `albumName`, `albumYear`, encode/decode, versión desconocida, JSON malformado, entradas inválidas, duplicados, tope de 20 y límite de bytes.

### 2. Botón en la ficha de canción

- `src/shared/favorites/FavoriteButton.tsx` (nuevo, `"use client"`).
  - Recibe `favorite: Favorite` ya resuelto por el servidor.
  - En el primer `useEffect` lee la cookie y muestra el estado real; durante el SSR muestra el estado por defecto **Add to my favorites** con estrella vacía.
  - Botón `type="button"` con `aria-pressed={saved}`:
    - No guardado: texto **Add to my favorites**, borde `border-title`, texto `text-title`, fondo blanco, estrella de contorno.
    - Guardado: texto **Remove from my favorites**, fondo `bg-title`, texto blanco, estrella rellena.
  - Mantiene la altura y el ritmo de `LinkButton`: `inline-flex items-center gap-2 px-6 py-2 text-sm font-bold uppercase tracking-wide`.
  - Al pulsar:
    - Si no está guardado: `addFavorite` + `writeFavorites`. Si la lista está llena o la cookie está bloqueada, muestra un `role="alert"` debajo y no cambia el estado.
    - Si está guardado: `removeFavorite` + `writeFavorites`.
    - Emite `add_to_favorites` o `remove_from_favorites` con `{ source: "story_hero", total }`.
  - Escucha `FAVORITES_EVENT` y el evento `focus` de la ventana para resincronizar el estado si otra pestaña o la página de favoritos cambia la cookie. El efecto se ancla a `favoriteKey(favorite)`, no a la identidad del objeto.
  - Un `<span role="status" className="sr-only">` anuncia **Added to favorites** o **Removed from favorites**.
- `src/shared/sections/StoryHero.tsx`:
  - Construye el objeto `favorite` con `songNameFromTitle(story.title)`, `albumName(story.album)`, `albumYear(story.album)`, `story.youtubeId`, `story.coverPath`, `story.band.slug`, `story.band.name`, `story.slug` y el `albumSlug` recibido.
  - Cambia el bloque del botón por un contenedor `flex flex-wrap items-center gap-3` con **View Only Video** y `<FavoriteButton favorite={favorite} />`.
  - El botón de favoritos queda al lado, nunca encima, del de video. En móvil ambos se apilan si no caben.
- `src/app/read/[band]/[song]/page.tsx`:
  - Aprovecha la resolución de álbum de la SPEC 14 (`getAlbumByBandSlugAndName` + `albumTitle`) y añade `albumSlug={album?.slug ?? null}` a `<StoryHero />`, además del `albumHref` que ya introduce la SPEC 14.

### 3. Botón flotante global

- `src/shared/favorites/FavoritesFab.tsx` (nuevo, `"use client"`).
  - Se monta en `src/app/layout.tsx` justo después de `<ScrollToTopButton />`.
  - Se oculta mientras no haya favoritos y también en `/favorites/` y en cualquier ruta que empiece por `/admin`.
  - Posición `fixed bottom-[128px] right-4 z-40`, círculo de 48×48 px, fondo `#C23434` y estrella blanca de 24 px. Queda en la misma columna que **volver arriba** (`bottom-[72px]`) y el traductor (`bottom-4`), sin solaparse.
  - Es un `<Link href="/favorites/" aria-label="My favorites, {count} saved">`. Sin contador visible.
  - Al hacer clic emite `open_favorites` con `{ total: count }`.
  - Lee la cookie al montar, escucha `FAVORITES_EVENT` y `focus` para actualizar el conteo cuando se agrega, quita o vacía la lista.
  - No renderiza nada en el HTML del servidor; aparece tras la hidratación para no provocar mismatch.

### 4. Página `/favorites/`

- `src/app/favorites/page.tsx` (nuevo, componente servidor):
  - `metadata`: `title: "My Favorites"`, `description: "The songs you saved on this device."`, `robots: { index: false, follow: false, noarchive: true }`.
  - Estructura: `main` con fondo `#efefef`, contenedor `mx-auto max-w-6xl px-4 py-8 sm:px-8`, `h1` **My Favorites** en `font-heading text-3xl font-bold text-title` y subtítulo **Songs you saved on this device. They stay in this browser.**
  - Monta `<FavoritesView />` (cliente).
- `src/shared/favorites/FavoritesView.tsx` (nuevo, `"use client"`):
  - Estado: `items`, `loaded`, `activeKey`, `confirmClear`.
  - En `useEffect` lee la cookie y se suscribe a `FAVORITES_EVENT` y `focus`.
  - **Reproductor único** arriba de la lista, siempre en el mismo sitio para que la página no salte:
    - Sin selección: recuadro negro `aspect-video` con estrella y el texto **Select a favorite to play its video.**
    - Con selección: barra negra con **Now playing** y `{song} — {band}`; debajo, un `FavoritePlayer` con un iframe `youtube-nocookie.com/embed/{youtubeId}?autoplay=1`.
    - **Autoplay iniciado por el usuario:** la página no crea ningún iframe al entrar; el `?autoplay=1` solo se añade cuando el usuario pulsa una portada. Sin avance automático y sin un iframe por tarjeta. En el DOM solo existe un iframe de YouTube, y solo después de seleccionar un video.
    - El reproductor es un componente propio (`FavoritePlayer`) para no modificar `VideoEmbed`.
  - Cabecera de la lista: conteo (`N favorites`) y botón **Clear all** (deshabilitado con 0). Al pulsarlo muestra una confirmación en línea con **Remove all N favorites?**, **Yes, clear all** y **Cancel**; no usa `window.confirm`.
  - **Foco después de borrar:**
    - Tras **Remove**, el foco va al botón **Remove** de la siguiente tarjeta; si no queda ninguna, va a **Browse stories** del estado vacío.
    - Tras **Clear all**, el foco va a **Browse stories** del estado vacío.
    - Al cancelar la confirmación, el foco vuelve a **Clear all**.
  - Lista `<ul>` en `grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3`.
  - Estado inicial: el HTML del servidor y el modo sin JavaScript muestran el estado vacío, con un `<noscript>` que avisa de que los favoritos necesitan JavaScript. Tras la hidratación, la lista se puebla desde la cookie.
  - Estado vacío: tarjeta blanca con estrella, **You haven't saved any favorites yet.** y un enlace **Browse stories** a `/`.
- `src/shared/favorites/FavoriteCard.tsx` (nuevo, `"use client"`), una tarjeta por favorito:
  - Portada 4:3 con `next/image` (`sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"`). Si la imagen falla, se muestra un bloque neutro con una estrella y el nombre de la canción.
  - La portada es un `<button type="button" aria-label="Play {song} video">` con un círculo de reproducción visible. Al pulsarlo se selecciona ese video y se hace `scrollIntoView` del reproductor, respetando `prefers-reduced-motion`.
  - La tarjeta activa se marca con `ring-2 ring-title` y la etiqueta **Now playing**.
  - Texto: nombre de la canción en `font-heading` rojo, nombre de la banda, y álbum + año (`Nevermind · 1991`). Si `year` está vacío, solo el álbum.
  - Acciones:
    - **READ ARTICLE**: enlace sólido `bg-title text-white` a `/read/{bandSlug}/{songSlug}/`.
    - **GO TO ALBUM**: enlace de contorno `border border-title text-title` a `/albums/{bandSlug}/{albumSlug}/`. Si `albumSlug` es `null`, cae de forma defensiva a la búsqueda de YouTube del álbum (`https://www.youtube.com/results?search_query={band} {album} full album`).
    - **Remove**: botón de texto pequeño, `aria-label="Remove {song} from favorites"`. Quita la tarjeta, limpia el reproductor si era la activa y emite `remove_from_favorites` con `{ source: "favorites_page", total }`.
  - Las tarjetas y el reproductor no tienen scroll horizontal a 390, 768, 1024 ni 1440 px.
- **Clear all**: `writeFavorites([])` borra la cookie, vacía `items`, limpia `activeKey`, cierra la confirmación y emite `remove_from_favorites` con `{ source: "clear_all", total: 0 }`.

### 5. Robots, sitemap y privacidad

- `src/app/robots.ts`: **no** se toca. `/favorites/` no se añade a `disallow`; la página se protege con `noindex, nofollow`, que los rastreadores sí pueden leer al no estar bloqueada.
- `src/app/sitemap.ts`: **no** se toca. `/favorites/` no entra al sitemap.
- `src/app/notice-of-privacy/page.tsx`:
  - Nueva fila en la tabla de cookies:
    - Categoría: **Favorites**
    - Ejemplos: `sbs_favorites`
    - Propósito: recordar las canciones guardadas en **My Favorites** en ese navegador.
    - Set by: **Us**
  - Párrafo después de la tabla: la cookie es funcional, dura hasta un año, solo guarda las canciones elegidas y no se usa para publicidad ni analítica; se puede borrar con **Clear all** o desde el navegador.
  - Se añade `LAST_UPDATED` (fecha en que se publique el cambio) y se muestra junto a `EFFECTIVE_DATE`; no se cambia la fecha de entrada en vigor.

### 6. Analítica y documentación

- `docs/medicion/01-taxonomia-eventos.md`: añadir los tres eventos **antes** de implementarlos:
  - `add_to_favorites` — `source: "story_hero"`, `total: number`.
  - `remove_from_favorites` — `source: "story_hero" | "favorites_page" | "clear_all"`, `total: number`.
  - `open_favorites` — `total: number`.
  - Sin nombres de canción ni texto libre; `total` es el número de favoritos después de la acción.
- `CLAUDE.md`: bloque de estado de la SPEC 15 al terminar, con la cookie, la página, el reproductor y las rutas.
- `package.json`: añadir `src/lib/favorites.test.ts` al script `test` existente.

**Fuera de alcance:**

- Cuentas de usuario, login, sincronización entre dispositivos o persistencia en PostgreSQL.
- Una tabla `favorites` o una API `/api/favorites/`.
- Reproductor por tarjeta, autoplay al cargar la página, avance automático, aleatorio, listas ordenables o carpetas.
- Reproducir el video dentro de la ficha sin salir de la página; el reproductor es solo de `/favorites/`.
- Editar, reordenar o compartir favoritos, exportarlos o importarlos.
- Notificaciones, correos o recordatorios.
- Guardar la traducción del contenido del favorito.
- Un contador visible en el botón flotante.
- Fallback a `localStorage` cuando las cookies están bloqueadas.
- Crear las páginas internas de álbum (SPEC 14) o reparar álbumes sin fila.
- Cambiar el diseño de `StoryCard`, `StoryGrid`, `LinkButton`, `VideoEmbed`, `ScrollToTopButton` o `LanguageSwitcher`.
- Indexar `/favorites/` o incluirla en el sitemap.

## Modelo de datos

### Tipo `Favorite`

```ts
export type Favorite = {
  bandSlug: string;
  band: string;
  songSlug: string;
  song: string;
  album: string; // sin el año
  year: string; // "1991" o ""
  youtubeId: string;
  coverPath: string;
  albumSlug: string | null;
};
```

Se guarda el **id** de YouTube (11 caracteres), no la URL completa. La URL canónica `https://www.youtube.com/watch?v={youtubeId}` se deriva al renderizar y en el reproductor. Ahorra 32 bytes por favorito, que es lo que permite que 20 canciones quepan en la cookie.

### Cookie `sbs_favorites`

- Nombre: `sbs_favorites`.
- Contenido: `encodeURIComponent(JSON.stringify({ v: 1, items: [...] }))`.
- Formato de cada ítem (tupla, en este orden):
  `[bandSlug, band, songSlug, song, album, year, youtubeId, coverPath, albumSlug]`.
- Orden: el más reciente primero.
- Atributos: `Path=/; Max-Age=31536000; SameSite=Lax`; `Secure` solo en HTTPS.
- No es `HttpOnly`: el navegador debe leerla y escribirla.
- Se borra con `Max-Age=0` cuando la lista queda vacía.

### Límites

- Máximo 20 favoritos.
- Máximo 3 800 bytes para el valor codificado. Si agregar uno más supera cualquiera de los dos límites, el alta se rechaza con un mensaje accesible y la cookie no se modifica.
- El tope puede alcanzarse antes de 20 si los títulos son muy largos; es un límite real de las cookies y se comunica al usuario.

### Ejemplo de cookie

```json
{
  "v": 1,
  "items": [
    ["nirvana", "Nirvana", "something-in-the-way", "Something in the Way", "Nevermind", "1991", "4VxABCDEFG1", "/covers/nirvana-something-in-the-way.webp", "nevermind"]
  ]
}
```

### Mapeo desde `StoryDetail`

| Origen | Destino |
| --- | --- |
| `story.band.slug` | `bandSlug` |
| `story.band.name` | `band` |
| `story.slug` | `songSlug` |
| `songNameFromTitle(story.title)` | `song` |
| `albumName(story.album)` | `album` |
| `albumYear(story.album)` | `year` |
| `story.youtubeId` | `youtubeId` |
| `story.coverPath` | `coverPath` |
| `album.slug` de la SPEC 14 | `albumSlug` |

### Estructura de archivos

```text
src/lib/favorites.ts                    # tipos, constantes y funciones puras
src/lib/favorites-cookie.ts             # lectura/escritura de document.cookie
src/lib/favorites.test.ts               # pruebas unitarias de lo puro
src/shared/favorites/FavoriteButton.tsx # botón de la ficha
src/shared/favorites/FavoritesFab.tsx   # botón flotante global
src/shared/favorites/FavoritesView.tsx  # lista + reproductor + clear all
src/shared/favorites/FavoriteCard.tsx   # tarjeta individual
src/shared/favorites/FavoritePlayer.tsx # iframe con autoplay iniciado por el usuario
src/shared/favorites/StarIcon.tsx       # estrella compartida
src/app/favorites/page.tsx              # ruta /favorites/
```

## Plan de implementación

1. **Librería pura y pruebas.** Crear `src/lib/favorites.ts` con tipos, constantes, validación, encode/decode y helpers de canción/álbum; crear `src/lib/favorites.test.ts` y añadirlo al script `test`. Verificación: `npm test` pasa los casos de pipe en el título, `(Single 1968)`, año ausente, versión desconocida, JSON roto, 20 ítems, 21 ítems, duplicados y límite de bytes; `npx tsc --noEmit` compila.
2. **Cookie y botón de la ficha.** Crear `src/lib/favorites-cookie.ts` y `src/shared/favorites/FavoriteButton.tsx`; integrar el botón en `StoryHero` y pasar `albumSlug` desde la página de lectura (sobre la base de la SPEC 14). Verificación: en `/read/nirvana/something-in-the-way/` el botón aparece junto a **View Only Video**; al pulsarlo se crea `sbs_favorites` con los datos y atributos esperados; recargar mantiene **Remove from my favorites**; un segundo clic elimina el ítem y borra la cookie si queda vacía; el ítem no se duplica; al llegar al tope se muestra el aviso y no se escribe.
3. **Botón flotante.** Crear `FavoritesFab` y montarlo en `src/app/layout.tsx` después de `ScrollToTopButton`. Verificación: con 0 favoritos no existe en el DOM; con 1 aparece; navegar del home a `/read/` y a `/bands/nirvana/` lo mantiene actualizado; el clic lleva a `/favorites/` y emite `open_favorites`; en `/favorites/` y `/admin/` no se renderiza; a 390, 768, 1024 y 1440 px no se solapa con **volver arriba** ni con el traductor.
4. **Página y tarjetas.** Crear `src/app/favorites/page.tsx`, `FavoritesView` y `FavoriteCard` con el reproductor único, la selección por portada, READ ARTICLE, GO TO ALBUM, Remove y Clear all. Verificación: la página lista los favoritos del más reciente al más antiguo; la portada carga el video en el reproductor y solo existe un iframe; READ ARTICLE abre `/read/{band}/{song}/`; GO TO ALBUM abre `/albums/{band}/{album}/`; Remove y Clear all actualizan lista, reproductor y botón flotante; el estado vacío aparece en una visita directa; no hay errores de hidratación.
5. **Privacidad y analítica.** No tocar `robots.ts`; actualizar la tabla y el párrafo de `notice-of-privacy`; documentar y emitir los tres eventos. Verificación: `robots.txt` **no** bloquea `/favorites/`; el HTML de `/favorites/` tiene `noindex, nofollow, noarchive`; el sitemap no contiene la ruta; la política menciona `sbs_favorites`; los eventos aparecen en GA4 con los parámetros documentados.
6. **Cierre.** `npm run build`, `npx tsc --noEmit`, `npm run lint`, `npm test`; revisión visual a 390, 768, 1024, 1280 y 1440 px; Lighthouse de escritorio en `/favorites/` (solo Accessibility, porque el `noindex` invalida el audit de SEO) y en una ficha; actualizar `CLAUDE.md` con el estado de la SPEC 15.

## Criterios de aceptación

- [ ] `npm run build`, `npx tsc --noEmit`, `npm run lint` y `npm test` terminan sin errores.
- [ ] En `/read/nirvana/something-in-the-way/` aparece un botón **Add to my favorites** con estrella junto a **View Only Video**, en la misma fila en escritorio y apilado sin solaparse en móvil.
- [ ] Al pulsar el botón se crea la cookie `sbs_favorites` con `Path=/`, `Max-Age=31536000`, `SameSite=Lax` y `Secure` en HTTPS; la cookie contiene banda, canción, álbum, año, id de YouTube, portada y slug del álbum.
- [ ] El favorito guardado aparece primero en la lista; volver a pulsar el botón muestra **Remove from my favorites**, estrella rellena y `aria-pressed="true"`, y elimina el ítem sin dejar duplicados.
- [ ] Al llegar a 20 favoritos o a 3 800 bytes codificados, el siguiente alta se rechaza con un mensaje accesible y la cookie no cambia; no se borra ningún favorito existente.
- [ ] Con las cookies bloqueadas, el clic muestra un mensaje accesible, no cambia el estado y no rompe la página.
- [ ] El botón flotante no existe con 0 favoritos y aparece con al menos 1 en el home, `/read/`, `/bands/`, `/tags/`, `/videos/` y `/search/`.
- [ ] El botón flotante mide 48×48 px, es rojo, contiene una estrella blanca, está en `bottom-[128px] right-4`, no se solapa con **volver arriba** ni con el traductor a 390, 768, 1024 ni 1440 px, y su `aria-label` incluye el número de favoritos.
- [ ] El botón flotante no se renderiza en `/favorites/` ni en `/admin/`; su clic navega a `/favorites/` y emite `open_favorites`.
- [ ] `/favorites/` muestra los favoritos del más reciente al más antiguo con portada, nombre de la canción, banda, álbum, año, **READ ARTICLE**, **GO TO ALBUM** y **Remove**.
- [ ] La portada de una tarjeta carga ese video en el reproductor único de arriba y lo empieza a reproducir (autoplay iniciado por el usuario); no hay autoplay al entrar a la página, no hay avance automático y en el DOM solo existe un iframe de YouTube.
- [ ] **READ ARTICLE** abre `/read/{band}/{song}/`; **GO TO ALBUM** abre `/albums/{band}/{album}/`; si `albumSlug` es `null`, abre la búsqueda de YouTube del álbum.
- [ ] **Remove** quita solo esa tarjeta, limpia el reproductor si era la activa, actualiza el contador del botón flotante y mueve el foco al siguiente **Remove** o a **Browse stories** si la lista queda vacía. **Clear all** pide confirmación, vacía la lista, borra la cookie, oculta el botón flotante tras la navegación y mueve el foco a **Browse stories**. Cancelar devuelve el foco a **Clear all**.
- [ ] Una visita directa a `/favorites/` sin favoritos muestra el estado vacío con **Browse stories**; no hay errores en consola ni de hidratación. Sin JavaScript se ve el shell, el estado vacío y el aviso de que los favoritos necesitan JavaScript.
- [ ] Una cookie malformada, con versión desconocida o con entradas inválidas no rompe la página: se descartan las entradas inválidas y se muestra una lista vacía o parcial.
- [ ] Una cookie editada a mano no puede introducir un `coverPath` externo, un `youtubeId` inválido ni un slug con caracteres fuera del patrón; esos ítems se descartan.
- [ ] `/favorites/` responde con `meta robots` `noindex, nofollow, noarchive`; `robots.txt` **no** bloquea `/favorites/`; el sitemap no contiene `/favorites/`.
- [ ] `/notice-of-privacy/` menciona la cookie `sbs_favorites`, su finalidad, su duración de un año y cómo borrarla.
- [ ] Los eventos `add_to_favorites`, `remove_from_favorites` y `open_favorites` se emiten con `source` y `total` como se documenta en `docs/medicion/01-taxonomia-eventos.md`.
- [ ] `/favorites/` y la ficha no tienen scroll horizontal a 390, 768, 1024 ni 1440 px.
- [ ] Lighthouse de escritorio en `/favorites/` mantiene Accessibility 100 y no muestra errores de hidratación; el audit de SEO no se evalúa porque la página es `noindex` por diseño.

## Decisiones

- **Sí:** cookie de primera parte con instantánea completa, tope de 20 y 3 800 bytes. Es lo que pidió el usuario y evita depender del servidor para pintar la lista.
- **Sí:** formato compacto de tuplas y guardar el `youtubeId` en vez de la URL completa. El usuario aceptó el cambio: la URL canónica se deriva y se ahorran 32 bytes por favorito; sin esto, 20 canciones no caben. Guardar la URL completa obligaría a trocear la cookie.
- **Sí:** el nombre visible de la canción es la parte anterior al primer `|` del título (`"Misty Mountain Hop"`), con el título completo como fallback. Es el nombre de la canción y ahorra bytes frente al título entero del artículo.
- **Sí:** límite doble (20 ítems o 3 800 bytes). Una cookie de 4 KB no admite 20 títulos largos; se prefiere bloquear el alta con un aviso antes que corromper la cookie o borrar favoritos en silencio.
- **Sí:** borrar la cookie cuando la lista queda vacía. Evita dejar un JSON vacío y hace que el botón flotante desaparezca de inmediato.
- **Sí:** `SameSite=Lax` y `Secure` en HTTPS, sin `HttpOnly`. Es una preferencia funcional que el cliente necesita leer; `SameSite=Lax` cubre la navegación normal y evita envíos cross-site.
- **Sí:** el botón de la ficha alterna **Add** / **Remove** con `aria-pressed`. El usuario lo eligió; evita obligarlo a ir a otra página para quitar un favorito.
- **Sí:** estrella de contorno que se vuelve rojo sólido. Mantiene la jerarquía de **View Only Video** y hace visible el estado guardado.
- **Sí:** botón flotante en `bottom-[128px] right-4`, encima de **volver arriba** y del traductor. El usuario lo eligió; la pila de tres botones ya existe y no requiere mover los actuales.
- **Sí:** ocultar el flotante en `/favorites/` y en `/admin/`. En la página de favoritos apuntaría a sí misma; en admin no es una acción pública.
- **Sí:** un solo reproductor arriba, seleccionado al hacer clic en la portada. Es ligero, funciona en móvil y evita 20 iframes. **No hay autoplay al entrar a la página**; el clic en la portada es una acción explícita del usuario y carga el iframe con `?autoplay=1` para que no tenga que pulsar play dos veces.
- **Sí:** la portada es un botón **Play**, no un enlace al artículo. READ ARTICLE sigue siendo el enlace explícito al artículo; la portada gana la acción de reproducir, que es la que pidió el usuario para el reproductor.
- **Sí:** GO TO ALBUM enlaza a `/albums/{band}/{album}/` de la SPEC 14. El usuario confirmó que todas las canciones tendrán página de álbum; se deja un fallback defensivo a YouTube si `albumSlug` es `null`.
- **Sí:** `/favorites/` es `noindex, nofollow`, no entra al sitemap y **no** se añade a `robots.txt`. Si estuviera en `Disallow`, Google no podría leer el `noindex` y la URL podría seguir apareciendo en resultados; se deja rastreable para que el `noindex` se aplique.
- **Sí:** actualizar el aviso de privacidad. Es una cookie funcional de primera parte y debe estar declarada, aunque no requiera consentimiento publicitario.
- **Sí:** eventos de analítica con `source` y `total`, sin nombres de canciones. Sigue la convención de no enviar texto libre y permite medir adopción, borrados y apertura.
- **Sí:** gestión de foco tras **Remove**, **Clear all** y **Cancel**. Al borrar, el botón desaparece; sin mover el foco, el usuario de teclado o lector de pantalla se queda sin referencia. El foco va al siguiente **Remove** o a **Browse stories**.
- **Sí:** `/favorites/` se renderiza en cliente y sin JavaScript muestra solo el shell y el estado vacío. Hacerla dinámica en el servidor obligaría a leer cookies en todas las páginas y romper el modelo estático/ISR actual; guardar favoritos también requiere JavaScript.
- **No:** guardar los favoritos en PostgreSQL o crear una API. El usuario pidió una cookie local; una tabla añadiría cuentas, privacidad y sincronización que no están en el alcance.
- **No:** usar `localStorage` como respaldo. La cookie es el requisito; si el navegador la bloquea, se explica y no se simula el guardado.
- **No:** iframes por tarjeta, autoplay al cargar la página, autoavance, shuffle ni listas reproducibles. El reproductor único cubre la petición sin el coste de 20 embeds.
- **No:** contador visible en el botón flotante. El usuario pidió solo la estrella; el total va en el `aria-label`.
- **No:** reordenar, editar, compartir, exportar o importar favoritos. Queda para otra spec si aparece la necesidad.
- **No:** validar contra la base de datos que la historia o el álbum siguen existiendo. La cookie es una instantánea; si una historia se elimina, READ ARTICLE puede dar 404. Se acepta y se documenta como riesgo.
- **No:** tocar `StoryCard`, `StoryGrid`, `LinkButton`, `VideoEmbed`, `ScrollToTopButton` o `LanguageSwitcher`. La feature añade componentes propios; `FavoritePlayer` reemplaza a `VideoEmbed` solo en `/favorites/` para poder añadir `?autoplay=1` sin modificarlo.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| La cookie supera los ~4 KB y el navegador la trunca o la ignora | Formato compacto de tuplas, tope de 20, límite de 3 800 bytes comprobado antes de escribir y verificación de lectura tras escribir. |
| El usuario tiene las cookies bloqueadas y el botón parece no hacer nada | `writeFavorites` relee la cookie después de escribir; si no persiste, devuelve `blocked` y el botón muestra un `role="alert"` sin cambiar de estado. |
| El layout raíz se conserva entre navegaciones y el botón flotante no se actualiza | `writeFavorites` emite `sbs:favorites-changed`; el FAB y el botón de la ficha escuchan el evento, además de `focus` para otras pestañas. |
| El HTML del servidor no conoce la cookie y hay un flash de estado | El botón de la ficha muestra el estado por defecto en SSR y se corrige en `useEffect`; el FAB no renderiza nada hasta montar. No hay mismatch porque el primer render del cliente coincide con el del servidor. |
| La página de favoritos muestra datos obsoletos si cambia el título, el álbum o la portada | La cookie es una instantánea deliberada. Para datos siempre frescos habría que consultar la base; se acepta a cambio de no necesitar sesión ni API. |
| Una historia o un álbum se elimina y los enlaces dan 404 | Se acepta como límite de la instantánea. El usuario puede quitar el favorito; una limpieza automática queda para otra spec. |
| El video de YouTube fue eliminado y el reproductor muestra error | El iframe de YouTube muestra su propio mensaje; no se rompe la página. Se puede quitar el favorito. |
| Una cookie editada a mano intenta inyectar una URL externa o un slug malicioso | `decodeFavorites` valida slugs, `youtubeId`, `coverPath` y tipos; descarta lo inválido. Los textos se renderizan con React, que escapa el HTML. |
| La portada guardada en la cookie ya no existe | `FavoriteCard` detecta el error de carga y muestra un bloque neutro con el nombre de la canción. |
| El botón flotante tapa contenido en móvil | Se apila a 128/72/16 px, mide 48 px y se revisa a 390, 768, 1024 y 1440 px; no se solapa con los flotantes existentes. |
| Tres botones flotantes saturan la esquina derecha | Es la consecuencia de la pila elegida; se revisa visualmente y, si molesta, se puede mover el de favoritos en otra spec. No se mueven los existentes en esta. |
| El usuario espera sincronización entre dispositivos | La spec dice explícitamente que es una cookie de ese navegador; la página lo explica con **They stay in this browser.** |
| La fecha del aviso de privacidad queda desactualizada | Se añade `LAST_UPDATED` separado de `EFFECTIVE_DATE` y se actualiza al publicar el cambio. |
| Los eventos de analítica se implementan antes de documentarse | El plan incluye actualizar `docs/medicion/01-taxonomia-eventos.md` en el mismo paso que los emite. |
| La SPEC 14 no está mergeada y `albumSlug` no existe | La SPEC 14 ya está completa en esta rama (`b8886af`); `getAlbumByBandSlugAndName`, `albumHref` y `/albums/` están disponibles. Si la rama se revierte, la spec no se puede implementar tal cual. |
| Un título sin `|` deja el nombre completo y ocupa más bytes | `songNameFromTitle` cae al título completo; el límite de bytes protege la cookie y el aviso de lista llena es claro. |
| Un álbum sin año deja la tarjeta con un separador vacío | `albumYear` devuelve `""` y la tarjeta renderiza solo el nombre del álbum, sin `·`. |
| Sin JavaScript no se ven los favoritos guardados | La página es estática y lee la cookie en cliente; sin JS muestra el shell y el estado vacío. Es coherente con que guardar también requiere JS. |
| La cookie de hasta 3 800 bytes viaja en cada petición al mismo origen | Es el coste de una cookie de primera parte; el tope mantiene el header por debajo de los límites habituales y evita usar `localStorage`, que el usuario no pidió. |
| El navegador bloquea el autoplay con sonido aunque venga de un clic | El iframe se crea después de una acción explícita del usuario, que es la condición que permiten los navegadores; si aun así se bloquea, el usuario pulsa play en el propio reproductor de YouTube. |
| Google no aplica el `noindex` por estar la URL en `Disallow` | Decisión explícita: `/favorites/` no se añade a `robots.txt`; se deja rastreable para que el `noindex` se lea y se mantiene fuera del sitemap. |

## Qué **no** entra en esta spec

- Cuentas, login, sincronización entre dispositivos o favoritos en PostgreSQL.
- Una tabla `favorites`, una API de favoritos o un panel de administración de favoritos.
- Reproductor por tarjeta, autoplay al cargar la página, avance automático, aleatorio o listas ordenables.
- Editar, reordenar, compartir, exportar o importar favoritos.
- Notificaciones, correos o recordatorios.
- Un contador visible en el botón flotante.
- Respaldo en `localStorage` cuando las cookies están bloqueadas.
- Crear o reparar páginas de álbum; eso es de la SPEC 14.
- Cambiar el diseño de `StoryCard`, `StoryGrid`, `LinkButton`, `VideoEmbed`, `ScrollToTopButton` o `LanguageSwitcher`.
- Indexar `/favorites/` o incluirla en el sitemap.

Cada uno de esos puntos, si llega, va en su propia spec.
