import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";
import { legacyRedirectsForNext } from "./src/lib/legacy-redirects";

const nextConfig: NextConfig = {
  agentRules: false,
  trailingSlash: true,
  images: {
    // Las portadas de álbum llegan desde /media/ con URL versionada; 30 días
    // evitan revalidar el optimizador en cada visita (SPEC 22).
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Next 16 exige declarar los patrones locales. `/media/albums/**` admite el
    // `?v=` de cache busting; el resto se sirve sin query.
    localPatterns: [
      { pathname: "/media/albums/**" },
      { pathname: "/stories/**", search: "" },
      { pathname: "/bands/**", search: "" },
      { pathname: "/flags/**", search: "" },
      { pathname: "/brand/**", search: "" },
    ],
  },
  experimental: {
    proxyClientMaxBodySize: "20mb",
  },
  async redirects() {
    return legacyRedirectsForNext();
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Requerido por los mensajes de consentimiento de AdSense: el
          // encabezado Referer debe compartirse en solicitudes cross-origin.
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/serwist/:path*",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
};

export default withSerwist(nextConfig);
