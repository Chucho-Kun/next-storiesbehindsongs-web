import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  trailingSlash: true,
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
    ];
  },
};

export default nextConfig;
