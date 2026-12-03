import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAlbumSources } from "./album-sources";

test("accepts a list of https sources and trims labels", () => {
  const result = parseAlbumSources([
    { label: "  Label page  ", url: "https://example.com/album" },
    { label: "Review", url: "https://example.com/review" },
  ]);

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value[0].label, "Label page");
    assert.equal(result.value.length, 2);
  }
});

test("rejects an empty list", () => {
  assert.equal(parseAlbumSources([]).ok, false);
});

test("rejects a non-https url", () => {
  assert.equal(
    parseAlbumSources([{ label: "Source", url: "http://example.com" }]).ok,
    false,
  );
});

test("rejects more than six sources", () => {
  const list = Array.from({ length: 7 }, (_, index) => ({
    label: `Source ${index}`,
    url: `https://example.com/${index}`,
  }));
  assert.equal(parseAlbumSources(list).ok, false);
});
