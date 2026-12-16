/**
 * Overrides de metadatos del lote de CTR de la SPEC 33.
 *
 * Módulo separado de `seo-overrides.ts` (SPEC 30) para no mezclar experimentos:
 * solo se aplican a las páginas accionables de álbum y banda con ≥ 100
 * impresiones en GSC (17–14 dic 2026). Las páginas de 20–99 impresiones quedan
 * como grupo de control sin tocar, y `/bands/nirvana/` y
 * `/albums/led-zeppelin/physical-graffiti/` siguen resolviéndose con los
 * overrides de la SPEC 30 antes de llegar aquí.
 */
export type BatchSeoOverride = {
  title: string;
  description?: string;
};

export const BAND_BATCH_SEO_OVERRIDES: Record<string, BatchSeoOverride> = {
  "guns-n-roses": {
    title: "Guns N' Roses: Genre, Origin & Band History",
    description:
      "Guns N' Roses formed in Los Angeles in 1985, blending hard rock, punk and metal. Explore their genre, name origin and band history.",
  },
  "pearl-jam": {
    title: "Pearl Jam: Seattle Grunge Band Origin & Genre",
    description:
      "Pearl Jam formed in Seattle in 1990, with Eddie Vedder turning early demo tapes into songs. Explore their grunge genre, origins and story.",
  },
  queen: {
    title: "Queen: British Rock Band History, Genre & Songs",
    description:
      "Queen formed in London in 1970 around Freddie Mercury, Brian May and Roger Taylor, with John Deacon joining a year later. Explore their rock genre and songs.",
  },
  "michael-jackson": {
    title: "Michael Jackson: King of Pop Story, Songs & Albums",
    description:
      "Michael Jackson was born in Gary, Indiana, and rose from the Jackson 5 to become the King of Pop. His life, songs, albums and story.",
  },
};

export const ALBUM_BATCH_SEO_OVERRIDES: Record<string, BatchSeoOverride> = {
  "guns-n-roses/appetite-for-destruction": {
    title: "Appetite for Destruction (1987): Album Story & Songs",
    description:
      "Guns N' Roses' 1987 debut, produced by Mike Clink, slowly became a rock landmark. Its story, songs and rise to 18× platinum.",
  },
  "the-rolling-stones/beggars-banquet": {
    title: "Beggars Banquet (1968): Rolling Stones Album Story",
    description:
      "The Rolling Stones' 1968 album marked a return to blues rock under producer Jimmy Miller, with Sympathy for the Devil and Street Fighting Man.",
  },
  "michael-jackson/we-are-the-world-u-s-a-for-africa": {
    title: "We Are the World (1985): USA for Africa Story",
    description:
      "How Michael Jackson and Lionel Richie wrote We Are the World in one night, then recorded it with 45 stars for famine relief in Ethiopia.",
  },
  "guns-n-roses/gnr-lies": {
    title: "G N' R Lies (1988): Guns N' Roses Album Story",
    description:
      "Guns N' Roses' second album paired acoustic songs with live tracks and featured Patience. Its story, songs and place in the band's history.",
  },
  "michael-jackson/dangerous": {
    title: "Dangerous (1991): Michael Jackson Album Story & Songs",
    description:
      "Michael Jackson's 1991 album moved into new jack swing with Teddy Riley after parting with Quincy Jones. Its story, songs and Black or White.",
  },
  "michael-jackson/thriller": {
    title: "Thriller (1982): Michael Jackson Album Story & Songs",
    description:
      "Michael Jackson's Thriller, produced by Quincy Jones, became the best-selling album of all time. The story, songs, videos and Grammy wins.",
  },
  "nirvana/nevermind": {
    title: "Nevermind (1991): Nirvana Album Story & Songs",
    description:
      "Nirvana's second album, produced by Butch Vig, brought grunge into the mainstream with Smells Like Teen Spirit. The story, songs and impact.",
  },
  "nirvana/in-utero": {
    title: "In Utero (1993): Nirvana Album Story & Songs",
    description:
      "Nirvana hired Steve Albini to make In Utero rawer than Nevermind. The story behind the album, its songs and why it was their final studio record.",
  },
  "michael-jackson/bad": {
    title: "Bad (1987): Michael Jackson Album Story & Songs",
    description:
      "Michael Jackson's Bad reunited him with Quincy Jones and produced five number-one hits, from Bad to Dirty Diana. The story, songs and tour.",
  },
  "queen/hot-space": {
    title: "Hot Space (1982): Queen's Dance Album Story & Songs",
    description:
      "Queen shifted toward disco, funk and synth-pop on Hot Space, the 1982 album with Under Pressure and Body Language. Its story and songs.",
  },
  "the-rolling-stones/let-it-bleed": {
    title: "Let It Bleed (1969): Rolling Stones Album Story",
    description:
      "The Rolling Stones' Let It Bleed followed Beggars Banquet with Gimme Shelter and You Can't Always Get What You Want. Its story and songs.",
  },
  "guns-n-roses/the-spaghetti-incident": {
    title: "The Spaghetti Incident? (1993): Guns N' Roses Covers",
    description:
      "Guns N' Roses' fifth album was a set of punk and hard rock covers, with Gilby Clarke replacing Izzy Stradlin. Its story, songs and place in the band.",
  },
  "guns-n-roses/use-your-illusion-i": {
    title: "Use Your Illusion I (1991): Guns N' Roses Album Story",
    description:
      "Released alongside Use Your Illusion II, Guns N' Roses' 1991 album added Dizzy Reed and Matt Sorum. Its story, songs and supporting tour.",
  },
  "michael-jackson/off-the-wall": {
    title: "Off the Wall (1979): Michael Jackson Album Story",
    description:
      "Michael Jackson's first album with Quincy Jones, Off the Wall, mixed disco, pop and funk and gave him four Top 10 hits. Its story and songs.",
  },
  "pearl-jam/vs": {
    title: "Vs. (1993): Pearl Jam's Second Album Story & Songs",
    description:
      "Pearl Jam's Vs. followed Ten with a rawer sound, producer Brendan O'Brien and record first-week sales. Its story, songs and chart run.",
  },
  "nirvana/bleach": {
    title: "Bleach (1989): Nirvana's Debut Album Story & Songs",
    description:
      "Nirvana's debut Bleach was recorded on a tiny budget for Sub Pop with Jack Endino. Its story, songs, drummer and the title's origin.",
  },
  "pearl-jam/ten": {
    title: "Ten (1991): Pearl Jam's Debut Album Story & Songs",
    description:
      "Pearl Jam's Ten turned Eddie Vedder's lyrics and the band's demos into grunge hits like Alive, Even Flow and Jeremy. Its story and songs.",
  },
};

export function bandBatchSeoOverride(slug: string): BatchSeoOverride | undefined {
  return BAND_BATCH_SEO_OVERRIDES[slug];
}

export function albumBatchSeoOverride(
  bandSlug: string,
  albumSlug: string,
): BatchSeoOverride | undefined {
  return ALBUM_BATCH_SEO_OVERRIDES[`${bandSlug}/${albumSlug}`];
}
