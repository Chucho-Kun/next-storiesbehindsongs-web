import assert from "node:assert/strict";
import { test } from "node:test";
import type { TopSongs } from "./top-songs";
import {
  buildTopSongsJsonLd,
  buildTopSongsMetadata,
  topSongsPath,
} from "./top-songs-seo";

function data(): TopSongs {
  return {
    version: 1,
    band: "nirvana",
    title: "The 20 Best Nirvana Songs, Ranked",
    intro: "Twenty songs.",
    updatedAt: "2026-12-10",
    songs: Array.from({ length: 20 }, (_, index) => ({
      rank: index + 1,
      song: `Song ${index + 1}`,
      album: "Nevermind (1991)",
      year: 1991,
      ...(index < 17 ? { story: `story-${index + 1}` } : {}),
      note: "A fact.",
    })),
  };
}

test("top songs metadata keeps a self-referencing canonical", () => {
  const metadata = buildTopSongsMetadata(data(), "Nirvana");

  assert.deepEqual(metadata.title, { absolute: "The 20 Best Nirvana Songs, Ranked" });
  assert.deepEqual(metadata.alternates, { canonical: "/bands/nirvana/top-20/" });
  assert.equal(metadata.openGraph?.url, "/bands/nirvana/top-20/");
  assert.match(String(metadata.description), /stories behind/);
  assert.equal(topSongsPath("nirvana"), "/bands/nirvana/top-20/");
});

test("ItemList carries 20 positions and only links stories that exist", () => {
  const jsonLd = buildTopSongsJsonLd(data(), "Nirvana");
  const itemList = jsonLd.find(
    (entry): entry is Extract<(typeof jsonLd)[number], { "@type": "ItemList" }> =>
      entry["@type"] === "ItemList",
  );

  assert.ok(itemList);
  assert.equal(itemList.itemListElement.length, 20);
  assert.equal(itemList.itemListElement[0].position, 1);
  assert.equal(itemList.itemListElement[0].url, "https://storiesbehindsongs.com/read/nirvana/story-1/");
  assert.equal(itemList.itemListElement[19].url, undefined);
});

test("BreadcrumbList goes Home > Bands > Nirvana > Top 20", () => {
  const jsonLd = buildTopSongsJsonLd(data(), "Nirvana");
  const breadcrumb = jsonLd.find(
    (entry): entry is Extract<(typeof jsonLd)[number], { "@type": "BreadcrumbList" }> =>
      entry["@type"] === "BreadcrumbList",
  );

  assert.ok(breadcrumb);
  assert.deepEqual(
    breadcrumb.itemListElement.map((item) => item.name),
    ["Home", "Bands", "Nirvana", "Top 20"],
  );
});
