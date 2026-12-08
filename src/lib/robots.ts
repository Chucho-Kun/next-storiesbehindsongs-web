import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/analytics";

// Recuperación y citación: pueden citar el sitio y traer visitas (SPEC 27).
export const RETRIEVAL_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Bingbot",
  "DuckDuckBot",
  "DuckAssistBot",
  "meta-webindexer",
  "meta-externalfetcher",
];

// Entrenamiento: no genera visitas citadas; se bloquea explícitamente.
export const TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export function buildRobots(): MetadataRoute.Robots {
  const base = SITE_URL.replace(/\/$/, "");
  const privatePaths = ["/api/", "/search/", "/admin/", "/offline/", "/serwist/"];

  return {
    rules: [
      // Solo recuperación: estos agentes pueden citar el sitio y traer visitas.
      { userAgent: RETRIEVAL_BOTS, allow: "/", disallow: privatePaths },
      // Entrenamiento: no genera visitas citadas; se bloquea explícitamente.
      { userAgent: TRAINING_BOTS, disallow: "/" },
      { userAgent: "*", allow: "/", disallow: privatePaths },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
