/// <reference lib="esnext" />
/// <reference lib="webworker" />
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  NetworkOnly,
  Serwist,
  StaleWhileRevalidate,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;
declare const __SW_REVISION__: string;

const REVISION = __SW_REVISION__;
const PAGES_CACHE = `sbs-pages-${REVISION}`;
const RSC_CACHE = `sbs-rsc-${REVISION}`;
const RSC_PREFETCH_CACHE = `sbs-rsc-prefetch-${REVISION}`;
const STATIC_CACHE = "sbs-static";
const FONTS_CACHE = "sbs-fonts";
const IMAGES_CACHE = "sbs-images";
const MISC_CACHE = "sbs-misc";

const DAY = 24 * 60 * 60;
const YEAR = 365 * DAY;

const skipHtmlCache = {
  cacheWillUpdate: async ({ response }: { response: Response }) =>
    response.headers.get("content-type")?.includes("text/html")
      ? null
      : response,
};

const staleWhileRevalidateImages = new StaleWhileRevalidate({
  cacheName: IMAGES_CACHE,
  plugins: [
    new ExpirationPlugin({
      maxEntries: 80,
      maxAgeSeconds: 30 * DAY,
      maxAgeFrom: "last-used",
    }),
  ],
});

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    // Never cache third-party scripts, ads, consent, analytics or embeds.
    {
      matcher: ({ sameOrigin }) => !sameOrigin,
      handler: new NetworkOnly(),
    },
    // Admin, API and search are always network-only.
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin &&
        ["/api/", "/admin/", "/search/"].some((prefix) =>
          url.pathname.startsWith(prefix),
        ),
      handler: new NetworkOnly(),
    },
    // RSC prefetches get their own short-lived cache so they do not evict
    // pages the user actually opened.
    {
      matcher: ({ request, sameOrigin }) =>
        sameOrigin &&
        request.headers.get("RSC") === "1" &&
        request.headers.get("Next-Router-Prefetch") === "1",
      handler: new NetworkFirst({
        cacheName: RSC_PREFETCH_CACHE,
        networkTimeoutSeconds: 3,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 60,
            maxAgeSeconds: DAY,
            maxAgeFrom: "last-used",
          }),
        ],
      }),
    },
    // RSC payloads make client-side navigation work offline.
    {
      matcher: ({ request, sameOrigin }) =>
        sameOrigin && request.headers.get("RSC") === "1",
      handler: new NetworkFirst({
        cacheName: RSC_CACHE,
        networkTimeoutSeconds: 3,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 40,
            maxAgeSeconds: 7 * DAY,
            maxAgeFrom: "last-used",
          }),
        ],
      }),
    },
    // Documents are fresh when online, cached when offline.
    {
      matcher: ({ request, sameOrigin }) =>
        sameOrigin && request.mode === "navigate",
      handler: new NetworkFirst({
        cacheName: PAGES_CACHE,
        networkTimeoutSeconds: 3,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 40,
            maxAgeSeconds: 7 * DAY,
            maxAgeFrom: "last-used",
          }),
        ],
      }),
    },
    // Hashed JS and CSS are immutable.
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && /^\/_next\/static\/.*\.(?:js|css)$/.test(url.pathname),
      handler: new CacheFirst({
        cacheName: STATIC_CACHE,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 80,
            maxAgeSeconds: 30 * DAY,
            maxAgeFrom: "last-used",
          }),
        ],
      }),
    },
    // Self-hosted next/font files.
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && /^\/_next\/static\/.*\.woff2$/.test(url.pathname),
      handler: new CacheFirst({
        cacheName: FONTS_CACHE,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 10,
            maxAgeSeconds: YEAR,
            maxAgeFrom: "last-used",
          }),
        ],
      }),
    },
    // Covers, story images and optimized images.
    {
      matcher: ({ request, sameOrigin, url }) =>
        sameOrigin &&
        (request.destination === "image" ||
          url.pathname.startsWith("/_next/image") ||
          url.pathname.startsWith("/covers/") ||
          url.pathname.startsWith("/stories/") ||
          url.pathname.startsWith("/bands/") ||
          url.pathname.startsWith("/media/")),
      handler: staleWhileRevalidateImages,
    },
    // Feed, ads.txt, robots and other same-origin GETs.
    {
      matcher: ({ sameOrigin }) => sameOrigin,
      handler: new NetworkFirst({
        cacheName: MISC_CACHE,
        networkTimeoutSeconds: 3,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 20,
            maxAgeSeconds: 7 * DAY,
            maxAgeFrom: "last-used",
          }),
          skipHtmlCache,
        ],
      }),
    },
    {
      matcher: () => true,
      handler: new NetworkOnly(),
    },
  ],
  fallbacks: {
    entries: [
      {
        url: "/offline/",
        matcher: ({ request }) => request.mode === "navigate",
      },
    ],
  },
});

serwist.addEventListeners();

// Warm the home page in the runtime cache. It is intentionally not part of
// the Serwist precache: the precache route would serve it cache-first and the
// home would stay frozen until the next deploy.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(PAGES_CACHE);
        const response = await fetch(new Request("/", { cache: "no-store" }));
        if (response.ok) {
          await cache.put(new Request("/"), response);
        }
      } catch {
        // A failed warm-up must not block installation.
      }
    })(),
  );
});

// Drop only the versioned page/RSC caches from previous builds.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PAGES_CACHE, RSC_CACHE, RSC_PREFETCH_CACHE]);
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            (key) =>
              (key.startsWith("sbs-pages-") ||
                key.startsWith("sbs-rsc-") ||
                key.startsWith("sbs-rsc-prefetch-")) &&
              !keep.has(key),
          )
          .map((key) => caches.delete(key)),
      );
    })(),
  );
});
