import assert from "node:assert/strict";
import { test } from "node:test";
import { parseStoryFactSheet } from "./story-facts";

const valid = {
  songwriters: ["Axl Rose", "Izzy Stradlin"],
  producers: ["Mike Clink"],
  releaseDate: "1989-04-01",
  label: "Geffen Records",
  chartPeak: "No. 4 (US Billboard Hot 100)",
  recordedAt: "1988",
  sources: [
    { label: "Primary source", url: "https://example.com/primary" },
    { label: "Secondary source", url: "https://example.com/secondary" },
  ],
};

test("accepts a complete fact sheet and trims strings", () => {
  const result = parseStoryFactSheet({
    ...valid,
    label: "  Geffen Records  ",
    songwriters: ["  Axl Rose  "],
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.label, "Geffen Records");
    assert.deepEqual(result.value.songwriters, ["Axl Rose"]);
    assert.equal(result.value.sources.length, 2);
  }
});

test("requires at least one songwriter", () => {
  const result = parseStoryFactSheet({ ...valid, songwriters: [] });
  assert.equal(result.ok, false);
});

test("rejects a non-https source", () => {
  const result = parseStoryFactSheet({
    ...valid,
    sources: [{ label: "Source", url: "http://example.com" }],
  });
  assert.equal(result.ok, false);
});

test("rejects an empty sources list", () => {
  const result = parseStoryFactSheet({ ...valid, sources: [] });
  assert.equal(result.ok, false);
});

test("rejects more than six sources", () => {
  const result = parseStoryFactSheet({
    ...valid,
    sources: Array.from({ length: 7 }, (_, index) => ({
      label: `Source ${index}`,
      url: `https://example.com/${index}`,
    })),
  });
  assert.equal(result.ok, false);
});

test("rejects an invalid release date", () => {
  const result = parseStoryFactSheet({ ...valid, releaseDate: "01/04/1989" });
  assert.equal(result.ok, false);
});

test("omits optional fields that are empty", () => {
  const result = parseStoryFactSheet({
    ...valid,
    producers: [],
    chartPeak: "",
    recordedAt: "   ",
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal("producers" in result.value, false);
    assert.equal("chartPeak" in result.value, false);
    assert.equal("recordedAt" in result.value, false);
  }
});
