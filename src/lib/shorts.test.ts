import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  hasCompleteShort,
  parseShortsInventory,
  SHORTS_SCOPE_BAND,
} from "./shorts";

function entry(overrides: Record<string, unknown> = {}) {
  return {
    band: "michael-jackson",
    song: "billie-jean",
    youtubeId: "cXX6VJj07SQ",
    title: "Billie Jean: the story behind the lyrics",
    description:
      "The lyrics follow a woman who claims the narrator is the father of her child, inspired by the fans who followed the Jackson 5.",
    youtubeTitle: "Critics claim that this song can affect you physically",
    publishedAt: "2025-09-05T01:06:23Z",
    durationSeconds: 59,
    ...overrides,
  };
}

function inventory(shorts: unknown[] = [entry()]) {
  return { version: 1, channel: "UCn2pVT9umoWZ8pZxUcsbwXA", shorts };
}

test("accepts a complete inventory and trims text fields", () => {
  const parsed = parseShortsInventory(inventory([entry({ title: "  Billie Jean  " })]));

  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.value.shorts[0].title, "Billie Jean");
  assert.equal(parsed.value.shorts[0].durationSeconds, 59);
});

test("reports the row and field for an invalid youtube id", () => {
  const parsed = parseShortsInventory(inventory([entry({ youtubeId: "too-short" })]));

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.ok(parsed.errors.some((error) => error.startsWith("shorts[0].youtubeId")));
});

test("rejects dates without a timezone", () => {
  const parsed = parseShortsInventory(inventory([entry({ publishedAt: "2025-09-05T01:06:23" })]));

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.ok(parsed.errors.some((error) => error.startsWith("shorts[0].publishedAt")));
});

test("rejects durations outside 1-180 seconds", () => {
  for (const durationSeconds of [0, 181, 59.5]) {
    const parsed = parseShortsInventory(inventory([entry({ durationSeconds })]));
    assert.equal(parsed.ok, false, `duration ${durationSeconds} should fail`);
  }
});

test("rejects descriptions outside 40-300 characters", () => {
  for (const description of ["Too short.", "x".repeat(301)]) {
    const parsed = parseShortsInventory(inventory([entry({ description })]));
    assert.equal(parsed.ok, false, "description length should fail");
  }
});

test("rejects two rows for the same song", () => {
  const parsed = parseShortsInventory(
    inventory([entry(), entry({ youtubeId: "abcdefghijk", title: "Another title" })]),
  );

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.ok(parsed.errors.some((error) => error.includes("duplicates michael-jackson/billie-jean")));
});

test("rejects duplicate titles and descriptions", () => {
  const parsed = parseShortsInventory(
    inventory([entry(), entry({ song: "thriller", youtubeId: "abcdefghijk" })]),
  );

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.ok(parsed.errors.some((error) => error.includes(".title duplicates")));
  assert.ok(parsed.errors.some((error) => error.includes(".description duplicates")));
});

test("an empty inventory is invalid", () => {
  assert.equal(parseShortsInventory(inventory([])).ok, false);
});

test("rejects a band outside the current scope", () => {
  const parsed = parseShortsInventory(inventory([entry({ band: "nirvana" })]));

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.ok(
    parsed.errors.some((error) =>
      error.includes(`band must be ${SHORTS_SCOPE_BAND} in this phase`),
    ),
  );
});

test("isShortEligible needs all five fields", () => {
  const complete = {
    shortId: "cXX6VJj07SQ",
    shortTitle: "Title",
    shortDescription: "Description",
    shortPublishedAt: new Date("2025-09-05T01:06:23Z"),
    shortDurationSeconds: 59,
  };

  assert.equal(hasCompleteShort(complete), true);
  for (const field of Object.keys(complete) as (keyof typeof complete)[]) {
    assert.equal(
      hasCompleteShort({ ...complete, [field]: null }),
      false,
      `missing ${field} should not be eligible`,
    );
  }
});

test("content/shorts/en.json is valid and covers the eight Michael Jackson songs", async () => {
  const raw = JSON.parse(await readFile("content/shorts/en.json", "utf8"));
  const parsed = parseShortsInventory(raw);

  assert.deepEqual(parsed.ok, true, parsed.ok ? "" : parsed.errors.join("; "));
  if (!parsed.ok) return;

  const { channel, shorts } = parsed.value;
  assert.equal(channel, "UCn2pVT9umoWZ8pZxUcsbwXA");
  assert.equal(shorts.length, 8);
  assert.equal(new Set(shorts.map((row) => row.song)).size, 8);

  for (const row of shorts) {
    assert.equal(row.band, "michael-jackson");
    assert.match(row.youtubeId, /^[A-Za-z0-9_-]{11}$/);
    assert.ok(row.title.length <= 100);
    assert.ok(row.description.length >= 40 && row.description.length <= 300);
    assert.ok(row.durationSeconds >= 1 && row.durationSeconds <= 180);
  }
});
