import assert from "node:assert/strict";
import { test } from "node:test";
import type { StoryDetail } from "@/db/queries";
import { buildBlogPostingJsonLd, buildStoryMetadata } from "./story-seo";

function story(overrides: Partial<StoryDetail> = {}): StoryDetail {
  return {
    id: 1,
    slug: "patience",
    title: "Patience by Guns N' Roses",
    subtitle: "The story of a song written on a single chord.",
    album: "G N' R Lies (1988)",
    youtubeId: "7NXz2sy6h40",
    shortId: null,
    shortTitle: null,
    shortDescription: null,
    shortPublishedAt: null,
    shortDurationSeconds: null,
    bodyHtml: "<p>Body</p>",
    lyrics: null,
    seoTitle: "Patience by Guns N' Roses: the story",
    seoDescription: "Why Guns N' Roses wrote Patience and what the lyrics mean.",
    factSheet: null,
    contentUpdatedAt: null,
    faqs: null,
    coverPath: "/covers/guns-n-roses-patience.webp",
    views: 10,
    publishedAt: new Date("2026-09-18T00:00:00.000Z"),
    band: { slug: "guns-n-roses", name: "Guns N' Roses", logoPath: "/bands/guns-n-roses.webp" },
    tags: [],
    ...overrides,
  };
}

test("BlogPosting includes every field Rich Results requires", () => {
  const jsonLd = buildBlogPostingJsonLd(story());

  assert.equal(jsonLd["@context"], "https://schema.org");
  assert.equal(jsonLd["@type"], "BlogPosting");
  assert.equal(jsonLd.headline, "Patience by Guns N' Roses");
  assert.match(jsonLd.image, /^https:\/\/storiesbehindsongs\.com\//);
  assert.equal(jsonLd.datePublished, "2026-09-18T00:00:00.000Z");
  assert.equal(jsonLd.dateModified, "2026-09-18T00:00:00.000Z");
  assert.equal(jsonLd.author["@type"], "Person");
  assert.ok(jsonLd.author.name);
  assert.equal(jsonLd.publisher["@id"].endsWith("#organization"), true);
  assert.equal(
    jsonLd.mainEntityOfPage,
    "https://storiesbehindsongs.com/read/guns-n-roses/patience/",
  );
});

test("dateModified follows contentUpdatedAt when the story was edited", () => {
  const jsonLd = buildBlogPostingJsonLd(
    story({ contentUpdatedAt: new Date("2026-12-07T00:00:00.000Z") }),
  );

  assert.equal(jsonLd.dateModified, "2026-12-07T00:00:00.000Z");
});

test("story metadata keeps the canonical on the read path", () => {
  const metadata = buildStoryMetadata(story());

  assert.deepEqual(metadata.alternates, { canonical: "/read/guns-n-roses/patience/" });
  assert.equal(metadata.openGraph?.url, "/read/guns-n-roses/patience/");
});
