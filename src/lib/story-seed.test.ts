import assert from "node:assert/strict";
import { test } from "node:test";
import { buildStoryUpdate } from "./story-seed";

test("buildStoryUpdate drops shortId and keeps the rest", () => {
  const update = buildStoryUpdate({
    shortId: null,
    shortRange: "00:49-605",
    title: "Billie Jean",
    views: 10,
  });

  assert.equal("shortId" in update, false);
  assert.deepEqual(update, { shortRange: "00:49-605", title: "Billie Jean", views: 10 });
});

test("buildStoryUpdate does not mutate the source object", () => {
  const values = { shortId: "cXX6VJj07SQ", shortRange: null, title: "Billie Jean" };
  buildStoryUpdate(values);

  assert.equal(values.shortId, "cXX6VJj07SQ");
});
