import type { NextConfig } from "next";
import { legacyRedirectsForNext } from "./src/lib/legacy-redirects";

const nextConfig: NextConfig = {
  agentRules: false,
  trailingSlash: true,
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
    ];
  },
};

export default nextConfig;
