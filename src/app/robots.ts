import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/analytics";

const base = SITE_URL.replace(/\/$/, "");

const RETRIEVAL_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Bingbot",
  "DuckDuckBot",
];

const TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Solo recuperación: estos agentes pueden citar el sitio y traer visitas.
      {
        userAgent: RETRIEVAL_BOTS,
        allow: "/",
        disallow: ["/api/", "/search/", "/admin/", "/offline/", "/serwist/"],
      },
      // Entrenamiento: no genera visitas citadas; se bloquea explícitamente.
      { userAgent: TRAINING_BOTS, disallow: "/" },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/search/", "/admin/", "/offline/", "/serwist/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
