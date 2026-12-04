# Fuentes de álbumes por lote

> **Estado:** Vigente  
> **Última actualización:** 2026-12-04  
> **Responsable:** lead editorial / implementador

## Cómo usar esta ficha

Cada bloque tiene las dos líneas exactas que acepta el campo **Sources** de
`/admin/albums/`. La primera es la fuente primaria y la segunda la secundaria.
El formulario acepta como máximo 6 fuentes, solo `https`, con etiquetas de
hasta 120 caracteres.

1. Abrir `/admin/albums/?band={slug}` y pulsar **Load**.
2. Pegar el bloque `Sources` del álbum en el campo **Sources**.
3. Guardar y comprobar que la página pública muestra **Sources**.
4. Anotar el álbum como completado en el registro de experimentos.

Todas las URLs se verificaron con `curl` y respondieron **200** el
2026-12-04. Las fuentes primarias de Nirvana, Led Zeppelin y Guns N' Roses
usan el archivo de listas de Billboard porque sus webs oficiales bloquean la
verificación automática con 403; si el lead prefiere una página oficial, se
sustituye la primaria sin tocar la secundaria.

**Pendiente de contenido:** *Bleach* y *Nevermind* siguen sin contexto. Las
fuentes no sustituyen el texto de 150–400 palabras que pide la SPEC 18.

## Resumen

| Bloque | Álbumes | Fuentes |
| --- | ---: | ---: |
| Lote 1 — Michael Jackson y 2 de Queen | 7 | 14 |
| Lote 2 — Queen restantes y The Beatles | 7 | 14 |
| Lote 3 — Nirvana y Pearl Jam | 7 | 14 |
| Lote 4 — Led Zeppelin y The Rolling Stones | 6 | 12 |
| Revisión — Guns N' Roses | 5 | 10 |
| **Total** | **32** | **64** |

## Lote 1 — Michael Jackson y 2 de Queen

### Michael Jackson

#### Thriller (1982)

- **Primaria:** Michael Jackson — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Michael Jackson — official album page | https://www.michaeljackson.com/album/thriller/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/michael-jackson-thriller/
```

#### Bad (1987)

- **Primaria:** Michael Jackson — official album page
- **Secundaria:** Rolling Stone — album review

```text
Michael Jackson — official album page | https://www.michaeljackson.com/album/bad/
Rolling Stone — album review | https://www.rollingstone.com/music/music-album-reviews/bad-251305/
```

#### Off The Wall (1979)

- **Primaria:** Michael Jackson — official album page
- **Secundaria:** Rolling Stone — album review

```text
Michael Jackson — official album page | https://www.michaeljackson.com/album/off-the-wall/
Rolling Stone — album review | https://www.rollingstone.com/music/music-album-reviews/off-the-wall-190444/
```

#### Dangerous (1991)

- **Primaria:** Michael Jackson — official album page
- **Secundaria:** Rolling Stone — album review

```text
Michael Jackson — official album page | https://www.michaeljackson.com/album/dangerous/
Rolling Stone — album review | https://www.rollingstone.com/music/music-album-reviews/dangerous-251372/
```

#### We Are the World: U.S.A. for Africa (1985)

- **Primaria:** USA for Africa — official site
- **Secundaria:** Ultimate Classic Rock — song feature

```text
USA for Africa — official site | https://www.usaforafrica.org/
Ultimate Classic Rock — song feature | https://ultimateclassicrock.com/we-are-the-world/
```

> No hay página oficial del álbum; se usa la web de la organización y una pieza periodística sobre la canción.

### Queen

#### The Game (1980)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/the-game
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-the-game/
```

#### A Night At The Opera (1975)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/a-night-at-the-opera
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-a-night-at-the-opera/
```

## Lote 2 — Queen restantes y The Beatles

### Queen

#### Jazz (1978)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/jazz
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-jazz/
```

#### Sheer Heart Attack (1974)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/sheer-heart-attack
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-sheer-heart-attack/
```

#### The Works (1984)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/the-works
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-the-works/
```

#### A Day At The Races (1976)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/a-day-at-the-races
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-day-at-the-races/
```

#### News Of The World (1977)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/news-of-the-world
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-news-of-the-world/
```

#### Hot Space (1982)

- **Primaria:** Queen — official album page
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Queen — official album page | https://www.queenonline.com/album/hot-space
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/queen-hot-space/
```

### The Beatles

#### Let It Be (1970)

- **Primaria:** The Beatles — official album page
- **Secundaria:** American Songwriter — song feature

```text
The Beatles — official album page | https://www.thebeatles.com/let-it-be
American Songwriter — song feature | https://americansongwriter.com/let-it-be-by-the-beatles-behind-the-song/
```

## Lote 3 — Nirvana y Pearl Jam

### Nirvana

#### Bleach (1989)

- **Primaria:** Billboard — Nirvana chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Nirvana chart history | https://www.billboard.com/artist/nirvana/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/nirvana-bleach/
```

> El sitio oficial de Nirvana bloquea la verificación automática (403); se usa el archivo de listas de Billboard como fuente primaria.

#### Nevermind (1991)

- **Primaria:** Billboard — Nirvana chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Nirvana chart history | https://www.billboard.com/artist/nirvana/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/nirvana-nevermind/
```

> Falta el contexto del álbum (0 palabras); las fuentes no sustituyen ese trabajo.

#### Incesticide (1992)

- **Primaria:** Billboard — Nirvana chart history
- **Secundaria:** Rolling Stone — album review

```text
Billboard — Nirvana chart history | https://www.billboard.com/artist/nirvana/chart-history/tlp/
Rolling Stone — album review | https://www.rollingstone.com/music/music-album-reviews/review-nirvanas-incesticide-delivers-emotional-honesty-96308/
```

#### In Utero (1993)

- **Primaria:** Billboard — Nirvana chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Nirvana chart history | https://www.billboard.com/artist/nirvana/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/nirvana-in-utero/
```

#### MTV Unplugged in New York (1994)

- **Primaria:** Billboard — Nirvana chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Nirvana chart history | https://www.billboard.com/artist/nirvana/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/nirvana-mtv-unplugged-in-new-york/
```

### Pearl Jam

#### Ten (1991)

- **Primaria:** Pearl Jam — official album page
- **Secundaria:** Rolling Stone — album feature

```text
Pearl Jam — official album page | https://pearljam.com/music/album/ten
Rolling Stone — album feature | https://www.rollingstone.com/feature/pearl-jams-ten-10-things-you-didnt-know-250550/
```

#### Vs. (1993)

- **Primaria:** Pearl Jam — official album page
- **Secundaria:** Billboard — album track-by-track

```text
Pearl Jam — official album page | https://pearljam.com/music/album/vs
Billboard — album track-by-track | https://www.billboard.com/music/music-news/pearl-jams-vs-at-20-classic-track-by-track-review-5763096/
```

## Lote 4 — Led Zeppelin y The Rolling Stones

### Led Zeppelin

#### Led Zeppelin II (1969)

- **Primaria:** Billboard — Led Zeppelin chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Led Zeppelin chart history | https://www.billboard.com/artist/led-zeppelin/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/led-zeppelin-ii/
```

> El sitio oficial de Led Zeppelin bloquea la verificación automática (403); se usa el archivo de listas de Billboard.

#### Led Zeppelin III (1970)

- **Primaria:** Billboard — Led Zeppelin chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Led Zeppelin chart history | https://www.billboard.com/artist/led-zeppelin/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/led-zeppelin-iii/
```

#### Led Zeppelin IV (1971)

- **Primaria:** Billboard — Led Zeppelin chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Led Zeppelin chart history | https://www.billboard.com/artist/led-zeppelin/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/led-zeppelin-iv/
```

#### Physical Graffiti (1975)

- **Primaria:** Billboard — Led Zeppelin chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Led Zeppelin chart history | https://www.billboard.com/artist/led-zeppelin/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/led-zeppelin-physical-graffiti/
```

### The Rolling Stones

#### Beggars Banquet (1968)

- **Primaria:** The Rolling Stones — official release
- **Secundaria:** Ultimate Classic Rock — album feature

```text
The Rolling Stones — official release | https://www.rollingstones.com/release/beggars-banquet/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/rolling-stones-beggars-banquet/
```

#### Let It Bleed (1969)

- **Primaria:** The Rolling Stones — official release
- **Secundaria:** Ultimate Classic Rock — album feature

```text
The Rolling Stones — official release | https://www.rollingstones.com/release/let-it-bleed/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/rolling-stones-let-it-bleed/
```

## Revisión — Guns N' Roses

### Guns N' Roses

#### Appetite for Destruction (1987)

- **Primaria:** Billboard — Guns N' Roses chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Guns N' Roses chart history | https://www.billboard.com/artist/guns-n-roses/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/guns-n-roses-appetite-for-destruction/
```

> El sitio oficial de Guns N' Roses bloquea la verificación automática (403); se usa el archivo de listas de Billboard.

#### GNR Lies (1988)

- **Primaria:** Billboard — Guns N' Roses chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Guns N' Roses chart history | https://www.billboard.com/artist/guns-n-roses/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/guns-n-roses-lies/
```

#### Use Your Illusion I (1991)

- **Primaria:** Billboard — Guns N' Roses chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Guns N' Roses chart history | https://www.billboard.com/artist/guns-n-roses/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/guns-n-roses-use-your-illusion-i/
```

#### Use Your Illusion II (1991)

- **Primaria:** Billboard — Guns N' Roses chart history
- **Secundaria:** Rolling Stone — album review

```text
Billboard — Guns N' Roses chart history | https://www.billboard.com/artist/guns-n-roses/chart-history/tlp/
Rolling Stone — album review | https://www.rollingstone.com/music/music-album-reviews/use-your-illusion-ii-100368/
```

#### The Spaghetti Incident (1993)

- **Primaria:** Billboard — Guns N' Roses chart history
- **Secundaria:** Ultimate Classic Rock — album feature

```text
Billboard — Guns N' Roses chart history | https://www.billboard.com/artist/guns-n-roses/chart-history/tlp/
Ultimate Classic Rock — album feature | https://ultimateclassicrock.com/guns-n-roses-spaghetti-incident/
```
