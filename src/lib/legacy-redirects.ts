export type LegacyRedirect = {
  source: string;
  destination: string;
  statusCode: 301;
};

/**
 * Rutas clásicas del sitio PHP que el sitio nuevo no sirve.
 * Se redirigen por patrón para conservar la señal en un solo salto.
 * `/read/` y `/videos/` no aparecen: ya comparten estructura con el legacy.
 */
export const LEGACY_REDIRECTS: LegacyRedirect[] = [
  { source: "/index.php", destination: "/", statusCode: 301 },
  { source: "/en/", destination: "/", statusCode: 301 },
  { source: "/en/:path*", destination: "/:path*/", statusCode: 301 },
  { source: "/es/", destination: "/", statusCode: 301 },
  { source: "/es/:path*", destination: "/", statusCode: 301 },
  { source: "/bandas/", destination: "/bands/", statusCode: 301 },
  { source: "/bandas/:band/", destination: "/bands/:band/", statusCode: 301 },
  { source: "/banda/:band.php", destination: "/bands/:band/", statusCode: 301 },
  { source: "/leer/:band/:song/", destination: "/read/:band/:song/", statusCode: 301 },
  { source: "/videoclip/:band/:song/", destination: "/videos/:band/:song/", statusCode: 301 },
  { source: "/quienes-somos/", destination: "/about/", statusCode: 301 },
  { source: "/aviso-privacidad/", destination: "/notice-of-privacy/", statusCode: 301 },
  { source: "/contacto/", destination: "/contact/", statusCode: 301 },
  { source: "/sitemaps/:file", destination: "/sitemap.xml", statusCode: 301 },
  { source: "/feed/rss.xml", destination: "/feed.xml", statusCode: 301 },
  { source: "/plataforma/:path*", destination: "/", statusCode: 301 },
];

export function legacyRedirectsForNext() {
  return LEGACY_REDIRECTS.map(({ source, destination, statusCode }) => ({
    source,
    destination,
    statusCode,
  }));
}
