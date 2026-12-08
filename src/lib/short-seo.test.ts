import assert from "node:assert/strict";
import { test } from "node:test";
import type { ShortStory } from "./short-seo";
import {
  buildShortBreadcrumbJsonLd,
  buildShortMetadata,
  buildShortVideoObjectJsonLd,
  isShortEligible,
  isoDuration,
  shortPath,
} from "./short-seo";

function short(overrides: Partial<ShortStory> = {}): ShortStory {
  return {
    id: 1,
    slug: "billie-jean",
    title: "Billie Jean",
    subtitle: "A subtitle that must not leak into the short.",
    album: "Thriller (1982)",
    youtubeId: "7NXz2sy6h40",
    shortId: "cXX6VJj07SQ",
    shortTitle: "Billie Jean: the story behind the lyrics",
    shortDescription:
      "The lyrics follow a woman who claims the narrator is the father of her child, inspired by the fans who followed the Jackson 5.",
    shortPublishedAt: new Date("2025-09-05T01:06:23.000Z"),
    shortDurationSeconds: 59,
    bodyHtml: "<p>Body</p>",
    lyrics: null,
    seoTitle: null,
    seoDescription: null,
    factSheet: null,
    contentUpdatedAt: null,
    faqs: null,
    coverPath: "/covers/michael-jackson-billie-jean.webp",
    views: 10,
    publishedAt: new Date("2026-09-18T00:00:00.000Z"),
    band: { slug: "michael-jackson", name: "Michael Jackson", logoPath: "/bands/mj.webp" },
    tags: [],
    ...overrides,
  };
}

test("isoDuration emits ISO 8601 for seconds, minutes and mixed values", () => {
  assert.equal(isoDuration(49), "PT49S");
  assert.equal(isoDuration(59), "PT59S");
  assert.equal(isoDuration(60), "PT1M");
  assert.equal(isoDuration(65), "PT1M5S");
  assert.equal(isoDuration(180), "PT3M");
});

test("shortPath points at the videoclip route", () => {
  assert.equal(shortPath(short()), "/videoclip/michael-jackson/billie-jean/");
});

test("short metadata uses the curated title, description and canonical", () => {
  const metadata = buildShortMetadata(short());
  const openGraph = metadata.openGraph as {
    type?: string;
    url?: string;
    videos?: unknown;
    images?: unknown;
  };

  assert.equal(metadata.title, "Billie Jean: the story behind the lyrics");
  assert.equal(metadata.description, short().shortDescription);
  assert.deepEqual(metadata.alternates, { canonical: "/videoclip/michael-jackson/billie-jean/" });
  assert.equal(openGraph.type, "video.other");
  assert.equal(openGraph.url, "/videoclip/michael-jackson/billie-jean/");
  assert.deepEqual(openGraph.videos, [{ url: "https://www.youtube.com/embed/cXX6VJj07SQ" }]);
  assert.deepEqual(openGraph.images, [
    {
      url: "/covers/michael-jackson-billie-jean.webp",
      alt: "Billie Jean",
    },
  ]);
});

test("isShortEligible needs all five fields", () => {
  assert.equal(isShortEligible(short()), true);
  for (const field of [
    "shortId",
    "shortTitle",
    "shortDescription",
    "shortPublishedAt",
    "shortDurationSeconds",
  ] as const) {
    assert.equal(
      isShortEligible({ ...short(), [field]: null }),
      false,
      `missing ${field} should not be eligible`,
    );
  }
});

test("short metadata truncates the description at 160 characters", () => {
  const metadata = buildShortMetadata(short({ shortDescription: "x".repeat(200) }));

  assert.equal(typeof metadata.description, "string");
  assert.ok((metadata.description as string).length <= 160);
});

test("VideoObject carries every field Google needs and no contentUrl", () => {
  const jsonLd = buildShortVideoObjectJsonLd(short());

  assert.equal(jsonLd["@context"], "https://schema.org");
  assert.equal(jsonLd["@type"], "VideoObject");
  assert.equal(jsonLd.name, "Billie Jean: the story behind the lyrics");
  assert.equal(jsonLd.description, short().shortDescription);
  assert.equal(jsonLd.thumbnailUrl, "https://i.ytimg.com/vi/cXX6VJj07SQ/hqdefault.jpg");
  assert.equal(jsonLd.uploadDate, "2025-09-05T01:06:23.000Z");
  assert.equal(jsonLd.duration, "PT59S");
  assert.equal(jsonLd.embedUrl, "https://www.youtube.com/embed/cXX6VJj07SQ");
  assert.equal("contentUrl" in jsonLd, false);
});

test("breadcrumb ends on the videoclip URL", () => {
  const jsonLd = buildShortBreadcrumbJsonLd(short());
  const last = jsonLd.itemListElement.at(-1);

  assert.equal(last?.position, 3);
  assert.equal(last?.name, "Billie Jean (Short)");
  assert.equal(
    last?.item,
    "https://storiesbehindsongs.com/videoclip/michael-jackson/billie-jean/",
  );
});
