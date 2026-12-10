import assert from "node:assert/strict";
import { test } from "node:test";
import { listTopSongs, loadTopSongs, parseTopSongs, unknownStoryLinks, type TopSong } from "./top-songs";

const NIRVANA_STORY_SLUGS = new Set([
  "about-a-girl",
  "aneurysm",
  "breed",
  "come-as-you-are",
  "drain-you",
  "heart-shaped-box",
  "in-bloom",
  "lithium",
  "on-a-plain",
  "polly",
  "rape-me",
  "serve-the-servants",
  "sliver",
  "smells-like-teen-spirit",
  "something-in-the-way",
  "territorial-pissings",
  "the-man-who-sold-the-world",
]);

function song(rank: number, overrides: Partial<TopSong> = {}): TopSong {
  return {
    rank,
    song: `Song ${rank}`,
    album: "Nevermind (1991)",
    year: 1991,
    note: "A verifiable fact about the song.",
    ...overrides,
  };
}

function validList(): Record<string, unknown> {
  return {
    version: 1,
    band: "nirvana",
    title: "The 20 Best Nirvana Songs, Ranked",
    intro: "Twenty songs that define the band. Ordered editorially, not by streams.",
    updatedAt: "2026-12-10",
    songs: Array.from({ length: 20 }, (_, index) => song(index + 1)),
  };
}

test("parses a list with exactly 20 unique ranks", () => {
  const parsed = parseTopSongs(validList());

  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.value.songs.length, 20);
  assert.deepEqual(
    parsed.value.songs.map((entry) => entry.rank),
    Array.from({ length: 20 }, (_, index) => index + 1),
  );
});

test("rejects a list without exactly 20 songs", () => {
  const value = validList();
  value.songs = Array.from({ length: 19 }, (_, index) => song(index + 1));

  const parsed = parseTopSongs(value);
  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.errors.join(" "), /20/);
});

test("rejects a non-object list", () => {
  assert.equal(parseTopSongs(null).ok, false);
  assert.equal(parseTopSongs([]).ok, false);
});

test("rejects duplicate ranks and missing ranks", () => {
  const duplicate = validList();
  (duplicate.songs as TopSong[])[19] = song(19);

  const parsed = parseTopSongs(duplicate);
  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.errors.join(" "), /rank/);
});

test("rejects duplicate songs and unknown story slugs", () => {
  const duplicate = validList();
  (duplicate.songs as TopSong[])[1] = song(2, { song: "Song 1" });

  const parsed = parseTopSongs(duplicate);
  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.errors.join(" "), /duplicated/);

  const unknown = validList();
  (unknown.songs as TopSong[])[0] = song(1, { story: "not-a-real-story" });
  const unknownParsed = parseTopSongs(unknown, NIRVANA_STORY_SLUGS);
  assert.equal(unknownParsed.ok, false);
  if (unknownParsed.ok) return;
  assert.match(unknownParsed.errors.join(" "), /unknown story/);
});

test("rejects an invalid updatedAt date", () => {
  const value = { ...validList(), updatedAt: "10 December 2026" };

  const parsed = parseTopSongs(value);
  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.errors.join(" "), /updatedAt/);
});

test("the Nirvana file has 20 entries and 17 existing stories", async () => {
  const data = await loadTopSongs("nirvana");

  assert.ok(data);
  assert.equal(data.songs.length, 20);
  assert.equal(new Set(data.songs.map((entry) => entry.rank)).size, 20);

  const withStory = data.songs.filter((entry) => entry.story);
  assert.equal(withStory.length, 17);
  for (const entry of withStory) {
    assert.ok(
      NIRVANA_STORY_SLUGS.has(entry.story!),
      `${entry.song} points to ${entry.story}`,
    );
  }

  const withoutStory = data.songs.filter((entry) => !entry.story).map((entry) => entry.song);
  assert.deepEqual(withoutStory.sort(), ["All Apologies", "Pennyroyal Tea", "You Know You're Right"]);
});

test("a band without a file has no list", async () => {
  assert.equal(await loadTopSongs("queen"), null);
  const lists = await listTopSongs();
  assert.deepEqual(lists.map((list) => list.band), ["nirvana"]);
});

test("reports story links that are missing from the catalog", () => {
  const value = validList();
  (value.songs as TopSong[])[0] = song(1, { story: "story-1" });
  (value.songs as TopSong[])[1] = song(2, { story: "story-2" });

  const parsed = parseTopSongs(value);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.deepEqual(unknownStoryLinks(parsed.value, new Set(["story-1"])), [
    "Song 2 → story-2",
  ]);
  assert.deepEqual(unknownStoryLinks(parsed.value, new Set(["story-1", "story-2"])), []);
});
