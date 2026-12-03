# SPEC 13 — Carrusel de bandas con descripción y género en las páginas de banda

> **Estado:** Aprobado (grilling 2026-12-03)
> **Depende de:** SPEC 03, SPEC 06, SPEC 07, SPEC 10, SPEC 11
> **Fecha:** 2026-12-03
> **Objetivo:** Sustituir, solo en `/bands/[band]/`, la fila de tiles de "Bands More Popular" por un carrusel horizontal de tarjetas con logo, descripción de tres líneas y género, arrastrable con el mouse, sin tocar el diseño que usa el home.

## Por qué existe esta spec

`PopularBands` (`src/shared/sections/PopularBands.tsx`) se usa en dos lugares: el home y `/bands/[band]/`. Renderiza los ocho logos como tiles de 120×100 centrados en una sola fila y no muestra ninguna información de la banda más allá del logo.

El usuario comparte `screenshots/Blog/bands-card.png` como referencia del nuevo diseño:

- Una sola fila de tarjetas de ~200 px de ancho, con gutters amplios.
- Cada tarjeta muestra el logo de la banda en un área de 200×100 px con esquinas redondeadas.
- Debajo, la descripción de la banda en negrita de ~18 px, recortada a tres líneas con puntos suspensivos.
- Debajo, el género en gris de ~14 px y mayúsculas (por ejemplo `POP ROCK`).
- La fila se desplaza horizontalmente; además del scroll nativo, se puede arrastrar con el mouse.

La petición es explícita: **el diseño del home se queda intacto**; el cambio aplica al resto de páginas donde hoy se usa ese bloque, que en el código es únicamente `/bands/[band]/`. La descripción y el género ya existen en `bands` (`description`, `genre`), pero `getBands` no los devuelve hoy.

El grilling del 2026-12-03 fijó tres puntos que la primera redacción no resolvía:

- La captura usa ~200 px de contenido y ~18 px de texto, no 260 px y 15 px.
- La captura estira los logos; esta spec mantiene el logo completo y resuelve el fondo con el color de borde del propio logo.
- El carrusel incluye a la banda actual y conserva el encabezado "Bands More Popular".

## Alcance

**Dentro:**

- **Consulta (`src/db/queries.ts`).**
  - `getBands` añade `description` y `genre` al `select`, además de los campos actuales (`slug`, `name`, `logoPath`, `storyCount`).
  - `BandSummary` gana `description: string` y `genre: string`.
  - Se conserva el orden actual (`count(stories) DESC`), el `limit`/`offset` y la firma `getBands(limit, offset)`.
  - Sin columnas nuevas, sin migración y sin consultas adicionales para el home: sigue llamando `getBands(8, 0)` y simplemente ignora los dos campos nuevos.
- **Componente de sección (`src/shared/sections/BandsCarousel.tsx`, nuevo).**
  - Componente servidor que recibe `bands: BandSummary[]` desde la página; no hace fetch propio.
  - Devuelve `null` si `bands.length === 0`.
  - Encabezado igual al de `PopularBands`: icono `public/brand/section-mark.svg` de 30×30 px, título "Bands More Popular" en `h2` de 16 px y contenedor `mx-auto max-w-[1440px] px-6 py-10 sm:px-10`. En `/bands/[band]/` el wrapper `max-w-6xl` de la página lo recorta a 1152 px, igual que a las `StoryGrid` vecinas.
  - Renderiza el track cliente descrito abajo con `mt-4`.
- **Track arrastrable (`src/shared/ui/BandsCarouselTrack.tsx`, nuevo).**
  - Componente cliente (`"use client"`) que recibe `bands: BandSummary[]` ya resueltas en el servidor; no hace fetch.
  - Contenedor desplazable: un `<div>` con `overflow-x-auto`, `overscroll-x-contain`, `[scrollbar-width:none]` y `[&::-webkit-scrollbar]:hidden` (sin barra visible). Dentro, un `<ul>` con `flex w-max flex-nowrap gap-14` conserva la semántica de lista; los manejadores de puntero, el foco y el `role="region"` van en el `<div>`, no en el `<ul>`, para no perderla.
  - Sin `scroll-snap`: pelea con el arrastre con mouse y no aporta nada cuando el gesto principal es arrastrar.
  - El viewport de scroll mide 1072 px en la página de banda a 1440 px (1152 del wrapper menos 2×40 de padding). Con tarjetas de 200 px y `gap-14` (56 px): a 1440 px se ven cuatro tarjetas completas y 48 px de la quinta; a 1024 px, tres completas y 176 px de la cuarta; a 768 px, dos completas y 176 px de la tercera; a 390 px, una completa y 86 px de la segunda.
  - **Color de fondo del logo (`src/shared/ui/band-logo-backgrounds.ts`, nuevo).** Mapa estático `Record<string, string>` por slug con el color de la esquina del asset: `queen` y `the-rolling-stones` en `#000000`, `led-zeppelin` en `#f8f8f8`, el resto en `#ffffff` (valor por defecto). La tarjeta aplica ese color al área de imagen con `style={{ backgroundColor }}`; si se reemplaza un logo, se actualiza el mapa.
  - Tarjeta: `<li className="w-[200px] shrink-0">` con un `<Link>` `block` a `/bands/{slug}/`.
    - Área de imagen `relative h-[100px] w-full overflow-hidden rounded-lg transition-opacity group-hover:opacity-80` con el color de fondo del mapa y `next/image` en `fill`, `sizes="200px"`, `alt=""` y `object-contain`. El logo se ve completo, centrado, sin recorte ni deformación; Queen y The Rolling Stones quedan sobre una franja negra y el resto sobre el color de su propio fondo. El `alt` es decorativo porque el enlace ya tiene nombre accesible.
    - Descripción `mt-2 line-clamp-3 min-h-[75px] text-[18px] font-bold leading-snug text-neutral-900` con la fuente del cuerpo (Open Sans 700), no Montserrat. `min-h` equivale a las tres líneas de `leading-snug` a 18 px y mantiene alineado el género.
    - Género `mt-2 truncate text-[14px] uppercase tracking-wide text-neutral-500`.
    - Si `description` está vacío, se muestra `band.name` dentro de un `<span translate="no" className="notranslate">`; si `genre` está vacío, no se renderiza la línea. La descripción y el género con contenido quedan traducibles.
    - Foco visible en el enlace: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title`. La región tiene su propio anillo `focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400`.
  - **Arrastre con mouse:**
    - Solo botón primario y `pointerType === "mouse"`; touch y trackpad siguen usando el scroll nativo (el handler hace `return` antes de cualquier `preventDefault` para no bloquear el gesto vertical de la página).
    - `pointerdown`: `preventDefault` para evitar selección de texto y arrastre nativo, guarda `pointerId`, `clientX` y `scrollLeft`, llama `setPointerCapture` sobre el `<div>` y marca `isDragging`.
    - `pointermove`: si el `pointerId` coincide, actualiza `scrollLeft = scrollLeftInicial - (clientX - clientXInicial)` y marca `moved` cuando el desplazamiento supera 5 px.
    - `pointerup`, `pointercancel` y `lostpointercapture`: terminan el arrastre, liberan la captura si sigue activa y restauran el cursor. Si `moved` es verdadero, dejan `suppressClick` en `true`.
    - `click` en captura: si `suppressClick` está activo, hace `preventDefault` + `stopPropagation`, lo consume y no navega. El `click` de teclado (Enter) no pasa por `pointerdown`, así que no se suprime.
    - `dragstart` neutralizado en el `<div>` (no solo en la imagen) para que el enlace y la imagen no secuestren el gesto; `draggable={false}` en la imagen como refuerzo.
    - Al soltar o cancelar se restaura el cursor y se limpia el estado de arrastre.
  - **Teclado:** `onKeyDown` en el contenedor maneja `ArrowLeft`/`ArrowRight`, hace `preventDefault` y desplaza `scrollBy({ left: ±256 })` (200 px de tarjeta + 56 px de gap). No se confía en el scroll por flechas del navegador.
  - **Accesibilidad:** el contenedor es `role="region"` con `aria-label="More popular bands"` y `tabIndex={0}`. Cada enlace conserva `aria-label="{band.name} stories"`.
- **Página de banda (`src/app/bands/[band]/page.tsx`).**
  - `getBands(8, 0)` se suma al `Promise.all` existente y se pasa a `<BandsCarousel bands={bands} />`; así no hay un fetch anidado después del bloque de datos de la página.
  - Se sustituye `PopularBands` por `BandsCarousel` en la misma posición: entre las dos `StoryGrid`, después de "Recent Articles About {band}".
  - El resto de la página (BandInfo, AlbumShelf, grids, ISR) no cambia.
- **Home (`src/app/page.tsx`).** No se toca. Sigue renderizando `PopularBands` con los tiles de 120×100, el borde `#efefef` y la fila centrada desde `sm`.
- **Verificación visual** de `/` y `/bands/nirvana/` a 390, 768, 1024, 1280 y 1440 px.

**Fuera de alcance:**

- El diseño, el orden y el contenido de "Bands More Popular" en el home.
- Cambiar los logos de banda, recortarlos, deformarlos o generar banners nuevos. Se reutiliza `public/bands/*.webp` (200×167) y un mapa de colores estático.
- Mostrar el nombre de la banda como título separado: la referencia no lo tiene y las ocho descripciones mencionan la banda en su primera frase.
- Autoplay, flechas, dots, loop infinito, paginación o "View More" en el carrusel.
- Excluir la banda de la página actual del carrusel.
- Cambiar el orden de `getBands`, su criterio de popularidad o su límite de ocho.
- Cambiar `StoryCard`, `StoryGrid`, `AlbumShelf` o el comportamiento de "Listen Full Album".
- Convertir el carrusel en un componente reutilizable configurable para el home u otras páginas.
- Migraciones, índices, nuevas dependencias o llamadas a la API de bandas en el cliente.
- Garantizar que la banda actual aparezca si el catálogo supera las ocho bandas; hoy entran todas en el top 8 por número de historias.

## Modelo de datos

No hay cambios de esquema ni migraciones. `bands` ya tiene `description` (texto, párrafos separados por `\n\n`) y `genre` (varchar). Hoy las ocho filas tienen descripciones de entre 669 y 1890 caracteres y géneros guardados en mayúsculas (`POP ROCK`, `POP`, `HARD ROCK`, `CLASSIC ROCK`, `GRUNGE`), aunque el seeder solo hace `trim()`; el CSS `uppercase` hace que el diseño no dependa de ello. La única modificación es incluir ambas columnas en el `select` de `getBands` y en el tipo `BandSummary`:

```ts
export type BandSummary = {
  slug: string;
  name: string;
  logoPath: string;
  storyCount: number;
  description: string;
  genre: string;
};
```

El home no consume los dos campos nuevos. La página de banda pasa las ocho filas al track en una sola consulta, dentro de su `Promise.all`. Los saltos de línea de `description` se colapsan a espacios al renderizar, así que `line-clamp-3` recorta el texto como en la captura. El payload adicional son las ocho descripciones completas (~15 KB como máximo), aceptado para ocho tarjetas.

El único dato nuevo es de presentación, no de base de datos: `src/shared/ui/band-logo-backgrounds.ts` con el color de fondo de cada logo.

```ts
const BAND_LOGO_BACKGROUNDS: Record<string, string> = {
  queen: "#000000",
  "the-rolling-stones": "#000000",
  "led-zeppelin": "#f8f8f8",
};

export function bandLogoBackground(slug: string): string {
  return BAND_LOGO_BACKGROUNDS[slug] ?? "#ffffff";
}
```

Los logos miden 200×167 px. Al mostrarlos con `object-contain` dentro de un área de 200×100 px, el logo se renderiza a 120×100 px centrado; el color de fondo del mapa llena los 80 px laterales. Queen y The Rolling Stones muestran una franja negra de 200×100, Led Zeppelin un fondo `#f8f8f8` y el resto blanco. Es la forma de mantener el logo sin recortes ni deformación.

## Plan de implementación

1. **Datos.** En `src/db/queries.ts`, añadir `description: bands.description` y `genre: bands.genre` al `select` de `getBands` y los dos campos a `BandSummary`. Verificación: `npx tsc --noEmit` compila; `getBands(8, 0)` devuelve las ocho bandas con descripción y género; el home sigue mostrando los mismos ocho tiles.
2. **Mapa de fondos.** Crear `src/shared/ui/band-logo-backgrounds.ts` con los tres valores no blancos y el fallback `#ffffff`. Verificación: `bandLogoBackground("queen")` devuelve `#000000`, `bandLogoBackground("nirvana")` devuelve `#ffffff`.
3. **Track cliente.** Crear `src/shared/ui/BandsCarouselTrack.tsx` con el contenedor, la lista, la tarjeta, el fondo dinámico, el `next/image` contenido, la descripción de tres líneas, el género, el hover y los focos visibles. Verificación: con datos reales, la tarjeta muestra logo, tres líneas y género; a 390 px la fila no se envuelve.
4. **Arrastre.** Añadir la matriz de eventos de puntero, la captura, el umbral de 5 px, la supresión de clic de un solo uso, la neutralización de `dragstart` y el manejador de flechas. Verificación: arrastrar con mouse desplaza la fila; un clic sin arrastre abre `/bands/{slug}/`; un arrastre seguido de clic no navega; el touch sigue haciendo scroll nativo; las flechas mueven una tarjeta con foco en la región.
5. **Sección servidor.** Crear `src/shared/sections/BandsCarousel.tsx` con el encabezado actual, la prop `bands`, el guard de lista vacía y el track. Verificación: el encabezado conserva icono, Montserrat 16 px y alineación con las `StoryGrid`.
6. **Cableado.** En `src/app/bands/[band]/page.tsx`, sumar `getBands(8, 0)` al `Promise.all` y cambiar el import y `<PopularBands />` por `<BandsCarousel bands={bands} />` en la misma posición. Verificación: `/bands/nirvana/` muestra el carrusel entre "Recent Articles About Nirvana" y "Most Popular Songs of Nirvana"; el home no cambia.
7. **Cierre.** `npm run build`, `npx tsc --noEmit`, revisión en navegador a los cinco anchos y Lighthouse de escritorio en `/bands/nirvana/`. Verificación: sin scroll horizontal de página, sin errores de hidratación y sin regresión de Accessibility/SEO respecto al baseline actual.

## Criterios de aceptación

- [ ] `npm run build` y `npx tsc --noEmit` terminan sin errores.
- [ ] El home conserva exactamente el bloque actual: ocho tiles de 120×100, borde de 2 px `#efefef`, esquinas redondeadas, fila centrada desde `sm` y sin descripciones ni géneros.
- [ ] `/bands/nirvana/` muestra el nuevo carrusel en lugar de los tiles, entre las dos cuadrículas de historias.
- [ ] El carrusel muestra las ocho bandas en una sola fila, sin envolver, con scroll horizontal propio y sin barra visible.
- [ ] Cada tarjeta mide 200 px de ancho, enlaza a `/bands/{slug}/` y muestra: logo contenido y centrado en un área de 200×100 px con esquinas redondeadas, descripción en negrita de 18 px y hasta tres líneas con puntos suspensivos, y género en gris de 14 px mayúsculas.
- [ ] Queen y The Rolling Stones se ven sobre una franja negra de 200×100; Led Zeppelin sobre `#f8f8f8`; el resto sobre blanco.
- [ ] El género queda alineado entre tarjetas aunque una descripción ocupe menos de tres líneas.
- [ ] Drag con el botón primario del mouse desplaza la fila; touch y trackpad usan el scroll nativo.
- [ ] Un clic sin arrastre abre la página de la banda; un arrastre seguido de clic no navega.
- [ ] El contenedor del carrusel recibe foco con el teclado y las flechas izquierda/derecha desplazan una tarjeta (256 px) por pulsación.
- [ ] A 1440 px se ven cuatro tarjetas completas y 48 px de la quinta; a 1024 px, tres completas y 176 px de la cuarta; a 768 px, dos completas y 176 px de la tercera; a 390 px, una completa y 86 px de la segunda.
- [ ] `/` y `/bands/nirvana/` no tienen scroll horizontal de página a 390, 768, 1024, 1280 ni 1440 px.
- [ ] Lighthouse de escritorio en `/bands/nirvana/` no tiene regresión respecto al baseline actual (Accessibility 100, SEO 100) y la consola no muestra errores de hidratación.

## Decisiones

- **Sí:** crear `BandsCarousel` como componente aparte en vez de añadir una variante a `PopularBands`. El home debe quedar intacto y el track necesita `"use client"` para el arrastre; una variante obligaría a convertir la sección del home en cliente o a mantener dos ramas de render en un mismo componente.
- **Sí:** reutilizar `getBands` añadiendo `description` y `genre` en vez de una consulta nueva. Es la misma lista de ocho bandas, una sola consulta y el home no paga nada relevante.
- **Sí:** pasar `bands` desde el `Promise.all` de la página en vez de que `BandsCarousel` haga su propio fetch. Evita un fetch anidado después del bloque de datos y deja la sección como presentación pura.
- **Sí:** descripción de tres líneas con `line-clamp-3`. El usuario aclaró que "solo una línea" se refiere a una sola fila de tarjetas, no a recortar el texto a una línea; la referencia muestra tres líneas.
- **Sí:** escala de la captura: tarjeta de 200 px, descripción de 18 px y género de 14 px. Decisión explícita del grilling del 2026-12-03; con 260 px/15 px la tarjeta se alejaba de la referencia y el logo contenido quedaba proporcionalmente más pequeño.
- **Sí:** gutters de 56 px (`gap-14`) en vez de los ~80 px de la captura. El viewport de scroll de la página de banda mide 1072 px; con 80 px solo se ven cuatro tarjetas y la quinta no asoma. Con 56 px se ven cuatro completas y 48 px de la quinta, que sirve de pista de arrastre.
- **Sí:** fondo del logo por color de esquina. Decisión explícita del grilling: Queen y The Rolling Stones dejan de verse como un recuadro negro pequeño sobre blanco y pasan a verse sobre una franja negra, sin estirar ni recortar el logo.
- **Sí:** mapa estático de colores en `src/shared/ui/band-logo-backgrounds.ts` en vez de una columna en la base o de generar banners. Son ocho bandas, tres colores no blancos y ningún coste en build; si se reemplaza un logo, se actualiza el mapa.
- **No:** estirar los logos con `object-fill` ni recortarlos con `object-cover`. La captura los estira (Guns N' Roses queda como elipse), pero deformar marcas de banda es peor que el pequeño espacio lateral.
- **No:** mostrar el nombre de la banda como título aparte. La referencia no lo tiene y las ocho descripciones mencionan la banda en su primera frase.
- **Sí:** ocultar la scrollbar y quitar `scroll-snap`. La referencia no muestra barra; el arrastre con mouse cubre escritorio y el fragmento de quinta tarjeta da la pista. El snap pelea con `scrollLeft` programático durante el arrastre.
- **Sí:** `overscroll-x-contain` para que un swipe horizontal al final de la fila no dispare la navegación "atrás" del navegador.
- **Sí:** mantener el encabezado "Bands More Popular" con el icono rojo. Decisión explícita del grilling; conserva la jerarquía con las cuadrículas vecinas.
- **Sí:** incluir a la banda actual en el carrusel. Decisión explícita del grilling; hoy las ocho bandas caben en el top 8 por número de historias. La spec no cambia el límite ni garantiza la banda actual si el catálogo crece por encima de ocho.
- **Sí:** arrastre con mouse además del scroll nativo. El usuario lo pidió explícitamente; hoy "Listen Full Album" solo tiene scroll nativo, así que el carrusel nuevo mejora ese comportamiento sin tocar `AlbumShelf`.
- **Sí:** arrastre solo con mouse; touch y trackpad conservan el scroll nativo. Evita secuestrar el gesto vertical de la página en móvil y mantiene el momentum del sistema.
- **Sí:** manejador explícito de flechas en vez de confiar en el scroll nativo del contenedor enfocado. Safari no lo garantiza y el criterio de aceptación debe cumplirse en todos los navegadores objetivo.
- **Sí:** `alt=""` en el logo porque el enlace ya tiene `aria-label` con el nombre de la banda; el texto visible de la descripción y el género sigue disponible para lectores de pantalla.
- **No:** autoplay, flechas, dots ni loop. No están en la referencia ni se pidieron; añadirlos cambia el comportamiento respecto a "Listen Full Album".
- **No:** tocar `PopularBands`, `AlbumShelf`, `StoryCard` ni `StoryGrid`. Quedan fuera del alcance visual.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El mapa de fondos se desactualiza si se reemplaza un logo | Vive junto al componente, tiene un fallback blanco y solo tres entradas no blancas; se revisa al cambiar assets de banda. |
| El fondo `#f8f8f8` de Led Zeppelin se nota como un rectángulo gris sobre el blanco de la página | Es el color real del asset; se ve como una tarjeta sutil, no como un borde. Si molesta, se cambia esa entrada a `#ffffff`. |
| El arrastre con mouse entra en conflicto con el enlace de la tarjeta y abre una banda al soltar | `suppressClick` de un solo uso, `click` en captura, umbral de 5 px y pruebas manuales de clic vs. arrastre; el Enter del teclado no se ve afectado. |
| Un `pointerup` fuera del contenedor deja el estado de arrastre colgado | `setPointerCapture` sobre el `<div>` y limpieza también en `pointercancel` y `lostpointercapture`. |
| El arrastre con mouse inicia la selección de texto o el arrastre nativo del enlace | `select-none` durante el arrastre, `preventDefault` en `pointerdown` de mouse, `dragstart` neutralizado en el contenedor y `draggable={false}` en la imagen. |
| Descripciones cortas desalinean la fila de géneros | `min-h-[75px]` en la descripción, equivalente a tres líneas de 18 px con `leading-snug`. |
| La descripción de 18 px en negrita pesa más que el resto de la página | Es la escala de la referencia y la decisión explícita del grilling; se revisa en 390, 768 y 1440 px. |
| El orden de `getBands` solo desempata por `count(stories) DESC`; con empates puede cambiar entre revalidaciones ISR | Es preexistente y afecta igual al home. Se acepta para no cambiar el alcance; añadir un tiebreaker quedaría en otra spec. |
| La consulta del home devuelve ahora descripciones largas que no usa y el track recibe ~15 KB | Coste despreciable con ocho filas y una sola consulta; el home no las renderiza. |
| A 390 px la tarjeta de 200 px deja poco margen | La fila tiene scroll propio y la página no desborda; 86 px de la segunda tarjeta asoman como pista. |
| El contenedor con `tabIndex=0` añade un foco extra que no existía | Tiene `role="region"` y `aria-label`, por lo que el foco es comprensible y habilita el desplazamiento por teclado; el anillo de foco se define explícitamente. |
| El género viene en mayúsculas desde la base y se vuelve a aplicar `uppercase` | Es idempotente y protege el diseño si en el futuro se guarda en minúsculas. |
| Los estados de descripción/género vacíos no se pueden verificar con los datos actuales | El fallback es defensivo y no tiene criterio de aceptación propio; si se quiere cubrir, se hará con un fixture en una spec de pruebas. |
