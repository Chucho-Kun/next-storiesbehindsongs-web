import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_FAVORITES,
  addFavorite,
  albumName,
  albumYear,
  canStoreFavorites,
  decodeFavorites,
  encodeFavorites,
  favoriteKey,
  isFavoriteInList,
  removeFavorite,
  songNameFromTitle,
  type Favorite,
} from "./favorites";

function makeFavorite(index = 0, overrides: Partial<Favorite> = {}): Favorite {
  return {
    bandSlug: "nirvana",
    band: "Nirvana",
    songSlug: `song-${index}`,
    song: `Song ${index}`,
    album: "Nevermind",
    year: "1991",
    youtubeId: "dQw4w9WgXcQ",
    coverPath: `/covers/nirvana-song-${index}.webp`,
    albumSlug: "nevermind",
    ...overrides,
  };
}

test("songNameFromTitle keeps only the song before the pipe", () => {
  assert.equal(
    songNameFromTitle("Misty Mountain Hop | A criticism of the 1971 march"),
    "Misty Mountain Hop",
  );
  assert.equal(songNameFromTitle("Polly"), "Polly");
  assert.equal(songNameFromTitle("  Polly  "), "Polly");
});

test("albumName strips the trailing year parenthesis", () => {
  assert.equal(albumName("Nevermind (1991)"), "Nevermind");
  assert.equal(albumName("Hey Jude (Single 1968)"), "Hey Jude");
  assert.equal(albumName("Vs. (1993)"), "Vs.");
  assert.equal(albumName("Album (Deluxe)"), "Album (Deluxe)");
  assert.equal(albumName("Nevermind"), "Nevermind");
});

test("albumYear extracts the year from the trailing parenthesis", () => {
  assert.equal(albumYear("Nevermind (1991)"), "1991");
  assert.equal(albumYear("Hey Jude (Single 1968)"), "1968");
  assert.equal(albumYear("Album (Deluxe)"), "");
  assert.equal(albumYear("Nevermind"), "");
});

test("favoriteKey combines band and song slugs", () => {
  assert.equal(favoriteKey(makeFavorite()), "nirvana/song-0");
});

test("encode and decode round-trip the full snapshot", () => {
  const favorites = [makeFavorite(0), makeFavorite(1)];
  assert.deepEqual(decodeFavorites(encodeFavorites(favorites)), favorites);
});

test("decodeFavorites rejects unknown versions and malformed JSON", () => {
  assert.deepEqual(decodeFavorites(null), []);
  assert.deepEqual(decodeFavorites("{"), []);
  assert.deepEqual(
    decodeFavorites(JSON.stringify({ v: 2, items: [] })),
    [],
  );
  assert.deepEqual(
    decodeFavorites(JSON.stringify({ v: 1, items: "nope" })),
    [],
  );
});

test("decodeFavorites drops invalid records without throwing", () => {
  const valid = encodeFavorites([makeFavorite(0)]);
  const parsed = JSON.parse(valid) as { v: number; items: unknown[] };
  parsed.items.push([
    "nirvana",
    "Nirvana",
    "song-1",
    "Song 1",
    "Nevermind",
    "1991",
    "dQw4w9WgXcQ",
    "https://evil.example/cover.webp",
    "nevermind",
  ]);
  parsed.items.push([
    "nirvana",
    "Nirvana",
    "song-2",
    "Song 2",
    "Nevermind",
    "1991",
    "too-short",
    "/covers/nirvana-song-2.webp",
    "nevermind",
  ]);
  parsed.items.push(["not", "enough"]);

  const decoded = decodeFavorites(JSON.stringify(parsed));
  assert.equal(decoded.length, 1);
  assert.equal(decoded[0]?.songSlug, "song-0");
});

test("decodeFavorites caps at the maximum", () => {
  const favorites = Array.from({ length: MAX_FAVORITES + 5 }, (_, index) =>
    makeFavorite(index),
  );
  assert.equal(decodeFavorites(encodeFavorites(favorites)).length, MAX_FAVORITES);
});

test("addFavorite prepends new items and does not duplicate", () => {
  const first = makeFavorite(0);
  const second = makeFavorite(1);

  const added = addFavorite([first], second);
  assert.equal(added.ok, true);
  if (!added.ok) return;
  assert.deepEqual(added.items, [second, first]);

  const duplicate = addFavorite(added.items, first);
  assert.equal(duplicate.ok, true);
  if (!duplicate.ok) return;
  assert.deepEqual(duplicate.items, added.items);
  assert.equal(isFavoriteInList(duplicate.items, first), true);
});

test("addFavorite refuses a 21st item", () => {
  const items = Array.from({ length: MAX_FAVORITES }, (_, index) =>
    makeFavorite(index),
  );
  const result = addFavorite(items, makeFavorite(MAX_FAVORITES));
  assert.deepEqual(result, { ok: false, reason: "full" });
});

test("canStoreFavorites enforces the byte budget before 20 long titles", () => {
  const items = Array.from({ length: MAX_FAVORITES }, (_, index) =>
    makeFavorite(index, { song: "L".repeat(250) }),
  );
  assert.equal(canStoreFavorites(items), false);
});

test("removeFavorite removes only the matching key", () => {
  const first = makeFavorite(0);
  const second = makeFavorite(1);
  const remaining = removeFavorite([first, second], favoriteKey(first));
  assert.deepEqual(remaining, [second]);
});
