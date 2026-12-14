import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BEATLES_PLAYLIST_ID,
  loadBeatlesOverrides,
  loadBeatlesPlaylist,
  matchStorySlug,
  normalizeSongTitle,
  parseBeatlesOverrides,
  parseBeatlesPlaylist,
  parseSongFromDescription,
  unknownStoryOverrides,
  type BeatlesOverrides,
  type BeatlesPlaylist,
} from "./top-beatles-songs";

const BEATLES_STORIES = [
  { slug: "all-you-need-is-love", title: "All You Need Is Love" },
  { slug: "come-together", title: "Come Together" },
  { slug: "help", title: "Help" },
  { slug: "here-comes-the-sun", title: "Here Comes the Sun" },
  { slug: "hey-jude", title: "Hey Jude" },
  { slug: "i-want-to-hold-your-hand", title: "I Want to Hold Your Hand" },
  { slug: "let-it-be", title: "Let It Be" },
  { slug: "love-me-do", title: "Love Me Do" },
  { slug: "yesterday", title: "Yesterday" },
];

function video(youtubeId = "xFRQiPkt0hg") {
  return {
    youtubeId,
    song: "Here Comes The Sun",
    songRaw: "Here Comes The Sun",
    title: "The genius behind The Beatles’ most iconic track",
    publishedAt: "2026-10-15T00:47:20Z",
  };
}

function playlist(): Record<string, unknown> {
  return {
    version: 1,
    playlistId: BEATLES_PLAYLIST_ID,
    band: "the-beatles",
    updatedAt: "2026-12-14",
    videos: [video()],
  };
}

test("parses the song name from the first description line", () => {
  assert.equal(
    parseSongFromDescription("Here Comes The Sun by #thebeatles \nVisit storiesbehindsongs.com"),
    "Here Comes The Sun",
  );
  assert.equal(
    parseSongFromDescription("  Let it be by #TheBeatles  "),
    "Let it be",
  );
  assert.equal(
    parseSongFromDescription("A Hard Day’s Nightn by #thebeatles "),
    "A Hard Day’s Nightn",
  );
  assert.equal(parseSongFromDescription("A song without hashtag"), null);
  assert.equal(parseSongFromDescription(" by #thebeatles "), null);
});

test("normalizes case, accents, apostrophes and punctuation", () => {
  assert.equal(normalizeSongTitle("Don’t"), normalizeSongTitle("Don't"));
  assert.equal(normalizeSongTitle("Help!"), normalizeSongTitle("Help"));
  assert.equal(normalizeSongTitle("  Let   It Be "), "let it be");
  assert.equal(normalizeSongTitle("Café"), "cafe");
});

test("matches a story by normalized title and honors the override", () => {
  assert.equal(
    matchStorySlug("Help!", BEATLES_STORIES),
    "help",
  );
  assert.equal(
    matchStorySlug("Here Comes The Sun", BEATLES_STORIES),
    "here-comes-the-sun",
  );
  assert.equal(
    matchStorySlug("I Want to Hold you Hand", BEATLES_STORIES),
    null,
  );
  assert.equal(
    matchStorySlug("I Want to Hold you Hand", BEATLES_STORIES, "i-want-to-hold-your-hand"),
    "i-want-to-hold-your-hand",
  );
  assert.equal(matchStorySlug("Blackbird", BEATLES_STORIES), null);
  assert.equal(
    matchStorySlug("Blackbird", BEATLES_STORIES, "missing-story"),
    null,
  );
});

test("reports override stories that do not exist", () => {
  const overrides: BeatlesOverrides = {
    xFRQiPkt0hg: { story: "here-comes-the-sun" },
    PCL3_y2rEfk: { story: "not-a-story" },
  };
  assert.deepEqual(unknownStoryOverrides(overrides, BEATLES_STORIES), [
    "PCL3_y2rEfk → not-a-story",
  ]);
});

test("validates the playlist shape and duplicates", () => {
  assert.equal(parseBeatlesPlaylist(playlist()).ok, true);
  assert.equal(parseBeatlesPlaylist(null).ok, false);

  const wrongPlaylist = { ...playlist(), playlistId: "PLother" };
  assert.equal(parseBeatlesPlaylist(wrongPlaylist).ok, false);

  const empty = { ...playlist(), videos: [] };
  assert.equal(parseBeatlesPlaylist(empty).ok, false);

  const duplicate = { ...playlist(), videos: [video(), video()] };
  const parsed = parseBeatlesPlaylist(duplicate);
  assert.equal(parsed.ok, false);
  if (!parsed.ok) assert.match(parsed.errors.join(" "), /duplicated/);

  const badDate = { ...playlist(), updatedAt: "14 December 2026" };
  assert.equal(parseBeatlesPlaylist(badDate).ok, false);
});

test("validates overrides", () => {
  const parsed = parseBeatlesOverrides({
    "OLi8rPfLS-k": { song: "Blackbird" },
    "mFkQcEMo6RU": { song: "I Want to Hold Your Hand", story: "i-want-to-hold-your-hand" },
  });
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(parsed.value, {
    "OLi8rPfLS-k": { song: "Blackbird" },
    "mFkQcEMo6RU": { song: "I Want to Hold Your Hand", story: "i-want-to-hold-your-hand" },
  });

  assert.equal(
    parseBeatlesOverrides({ bad: { song: "x" } }).ok,
    false,
  );
  assert.equal(
    parseBeatlesOverrides({ "OLi8rPfLS-k": { story: "Not A Slug" } }).ok,
    false,
  );
});

test("the committed playlist has 30 videos with the first five in order", async () => {
  const data = await loadBeatlesPlaylist();
  assert.equal(data.videos.length, 30);
  assert.deepEqual(
    data.videos.slice(0, 5).map((entry) => entry.song),
    ["Here Comes The Sun", "Come Together", "Let it be", "Yesterday", "Hey Jude"],
  );

  const duplicateIds = data.videos.filter(
    (entry) => entry.song === "Don’t Let Me Down",
  );
  assert.equal(duplicateIds.length, 2);

  const malformed = parseBeatlesPlaylist(data as unknown);
  assert.equal(malformed.ok, true);
});

test("the committed playlist applies the three known overrides", async () => {
  const [data, overrides] = await Promise.all([
    loadBeatlesPlaylist(),
    loadBeatlesOverrides(),
  ]);
  const byId = new Map(data.videos.map((entry) => [entry.youtubeId, entry]));

  assert.equal(byId.get("OLi8rPfLS-k")?.song, "Blackbird");
  assert.equal(byId.get("OLi8rPfLS-k")?.songRaw, "Black Birld");
  assert.equal(byId.get("mFkQcEMo6RU")?.song, "I Want to Hold Your Hand");
  assert.equal(byId.get("mFkQcEMo6RU")?.songRaw, "I Want to Hold you Hand");
  assert.equal(byId.get("SZSy4GcjyEE")?.song, "A Hard Day's Night");
  assert.equal(byId.get("SZSy4GcjyEE")?.songRaw, "A Hard Day’s Nightn");
  assert.deepEqual(Object.keys(overrides).sort(), [
    "OLi8rPfLS-k",
    "SZSy4GcjyEE",
    "mFkQcEMo6RU",
  ]);
});

test("the committed playlist links all nine existing Beatles stories", async () => {
  const [data, overrides] = await Promise.all([
    loadBeatlesPlaylist(),
    loadBeatlesOverrides(),
  ]);

  const matched = data.videos
    .map((entry) => ({
      song: entry.song,
      story: matchStorySlug(
        entry.song,
        BEATLES_STORIES,
        overrides[entry.youtubeId]?.story,
      ),
    }))
    .filter((entry) => entry.story);

  assert.equal(matched.length, 9);
  assert.deepEqual(
    new Set(matched.map((entry) => entry.story)),
    new Set(BEATLES_STORIES.map((story) => story.slug)),
  );

  const withoutStory = matchStorySlug("Blackbird", BEATLES_STORIES);
  assert.equal(withoutStory, null);

  // Todos los videos de la playlist son Shorts verticales con miniatura `oar2`.
  assert.equal(data.videos.every((entry) => /^[A-Za-z0-9_-]{11}$/.test(entry.youtubeId)), true);
});

test("the playlist parser preserves metadata and optional fields", () => {
  const input = playlist();
  const parsed = parseBeatlesPlaylist(input);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const value: BeatlesPlaylist = parsed.value;
  assert.equal(value.updatedAt, "2026-12-14");
  assert.equal(value.videos[0].publishedAt, "2026-10-15T00:47:20Z");
});
