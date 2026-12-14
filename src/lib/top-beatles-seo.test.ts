import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BEATLES_TOP_SONGS_PATH,
  BEATLES_TOP_SONGS_TITLE,
  beatlesVideoAnchor,
  buildBeatlesTopSongsJsonLd,
  buildBeatlesTopSongsMetadata,
} from "./top-beatles-seo";
import type { BeatlesPlaylist, BeatlesVideoWithStory } from "./top-beatles-songs";

function playlist(): BeatlesPlaylist {
  return {
    version: 1,
    playlistId: "PLK3tj8T5ktko",
    band: "the-beatles",
    updatedAt: "2026-12-14",
    videos: Array.from({ length: 30 }, (_, index) => ({
      youtubeId: `video0000${String(index).padStart(2, "0")}`.slice(0, 11),
      song: `Song ${index + 1}`,
      songRaw: `Song ${index + 1}`,
      title: `Video ${index + 1}`,
    })),
  };
}

function videos(): BeatlesVideoWithStory[] {
  return playlist().videos.map((video, index) => ({
    ...video,
    ...(index < 9 ? { story: `story-${index + 1}` } : {}),
  }));
}

test("Beatles top songs metadata keeps a self-referencing canonical", () => {
  const metadata = buildBeatlesTopSongsMetadata(playlist());

  assert.deepEqual(metadata.title, { absolute: BEATLES_TOP_SONGS_TITLE });
  assert.deepEqual(metadata.alternates, { canonical: BEATLES_TOP_SONGS_PATH });
  assert.equal(metadata.openGraph?.url, BEATLES_TOP_SONGS_PATH);
  assert.match(String(metadata.description), /30 vertical The Beatles videos/);
  assert.equal(BEATLES_TOP_SONGS_PATH, "/top-the-beatles-songs/");
  assert.equal(beatlesVideoAnchor("xFRQiPkt0hg"), "#video-xFRQiPkt0hg");
});

test("Beatles ItemList carries 30 positions with story or YouTube URLs", () => {
  const jsonLd = buildBeatlesTopSongsJsonLd(videos());
  const itemList = jsonLd.find(
    (entry): entry is Extract<(typeof jsonLd)[number], { "@type": "ItemList" }> =>
      entry["@type"] === "ItemList",
  );

  assert.ok(itemList);
  assert.equal(itemList.numberOfItems, 30);
  assert.equal(itemList.itemListElement.length, 30);
  assert.equal(itemList.itemListElement[0].position, 1);
  assert.equal(
    itemList.itemListElement[0].url,
    "https://storiesbehindsongs.com/read/the-beatles/story-1/",
  );
  assert.equal(itemList.itemListElement[9].url, "https://www.youtube.com/watch?v=video000009");
});

test("Beatles BreadcrumbList goes Home > Bands > The Beatles > TOP The Beatles Songs", () => {
  const jsonLd = buildBeatlesTopSongsJsonLd(videos());
  const breadcrumb = jsonLd.find(
    (entry): entry is Extract<(typeof jsonLd)[number], { "@type": "BreadcrumbList" }> =>
      entry["@type"] === "BreadcrumbList",
  );

  assert.ok(breadcrumb);
  assert.deepEqual(
    breadcrumb.itemListElement.map((item) => item.name),
    ["Home", "Bands", "The Beatles", "TOP The Beatles Songs"],
  );
  assert.equal(
    breadcrumb.itemListElement[3].item,
    "https://storiesbehindsongs.com/top-the-beatles-songs/",
  );
});
