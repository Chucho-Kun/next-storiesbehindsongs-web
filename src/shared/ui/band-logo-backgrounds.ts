const BAND_LOGO_BACKGROUNDS: Record<string, string> = {
  queen: "#000000",
  "the-rolling-stones": "#000000",
  "led-zeppelin": "#f8f8f8",
};

export function bandLogoBackground(slug: string): string {
  return BAND_LOGO_BACKGROUNDS[slug] ?? "#ffffff";
}
