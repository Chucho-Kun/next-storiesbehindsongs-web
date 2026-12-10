/**
 * Overrides puntuales de la SPEC 30. Las plantillas globales de banda y álbum
 * no cambian: solo estas dos URLs leen el override. Se retiran o generalizan a
 * 28 días según el CTR de las dos páginas.
 */
export type BandSeoOverride = {
  title: string;
  descriptionPrefix?: string;
};

export type AlbumSeoOverride = {
  title: string;
};

export const BAND_SEO_OVERRIDES: Record<string, BandSeoOverride> = {
  nirvana: {
    title: "Nirvana Songs, Stories & Genre",
    descriptionPrefix: "Grunge.",
  },
};

export const ALBUM_SEO_OVERRIDES: Record<string, AlbumSeoOverride> = {
  "led-zeppelin/physical-graffiti": {
    title: "Physical Graffiti (1975): Songs, Story & Full Album",
  },
};

export function bandSeoOverride(slug: string): BandSeoOverride | undefined {
  return BAND_SEO_OVERRIDES[slug];
}

export function albumSeoOverride(
  bandSlug: string,
  albumSlug: string,
): AlbumSeoOverride | undefined {
  return ALBUM_SEO_OVERRIDES[`${bandSlug}/${albumSlug}`];
}
