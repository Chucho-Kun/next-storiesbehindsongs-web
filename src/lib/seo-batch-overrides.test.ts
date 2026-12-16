import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ALBUM_BATCH_SEO_OVERRIDES,
  BAND_BATCH_SEO_OVERRIDES,
  albumBatchSeoOverride,
  bandBatchSeoOverride,
} from "./seo-batch-overrides";
import { ALBUM_SEO_OVERRIDES, BAND_SEO_OVERRIDES } from "./seo-overrides";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

test("batch override keys are kebab-case slugs", () => {
  for (const key of Object.keys(BAND_BATCH_SEO_OVERRIDES)) {
    assert.match(key, SLUG);
  }

  for (const key of Object.keys(ALBUM_BATCH_SEO_OVERRIDES)) {
    const parts = key.split("/");
    assert.equal(parts.length, 2);
    for (const part of parts) assert.match(part, SLUG);
  }
});

test("batch overrides never overlap the SPEC 30 URLs", () => {
  assert.equal(Object.keys(BAND_SEO_OVERRIDES).includes("nirvana"), true);
  assert.equal(Object.keys(BAND_BATCH_SEO_OVERRIDES).includes("nirvana"), false);

  const spec30Album = "led-zeppelin/physical-graffiti";
  assert.equal(Object.keys(ALBUM_SEO_OVERRIDES).includes(spec30Album), true);
  assert.equal(Object.keys(ALBUM_BATCH_SEO_OVERRIDES).includes(spec30Album), false);
});

test("batch override titles stay within the 60 character recommendation and are unique", () => {
  const titles = [
    ...Object.values(BAND_BATCH_SEO_OVERRIDES).map((override) => override.title),
    ...Object.values(ALBUM_BATCH_SEO_OVERRIDES).map((override) => override.title),
  ];

  for (const title of titles) {
    assert.ok(title.length > 0 && title.length <= 60, title);
  }
  assert.equal(new Set(titles).size, titles.length);
});

test("batch override descriptions stay within 120-160 characters", () => {
  const descriptions = [
    ...Object.values(BAND_BATCH_SEO_OVERRIDES).map((override) => override.description),
    ...Object.values(ALBUM_BATCH_SEO_OVERRIDES).map((override) => override.description),
  ];

  for (const description of descriptions) {
    assert.equal(typeof description, "string");
    assert.ok(
      typeof description === "string" && description.length >= 120 && description.length <= 160,
      `${description?.length ?? 0}: ${description}`,
    );
  }
});

test("batch override lookups return the override or undefined", () => {
  assert.equal(
    bandBatchSeoOverride("guns-n-roses")?.title,
    "Guns N' Roses: Genre, Origin & Band History",
  );
  assert.equal(bandBatchSeoOverride("nirvana"), undefined);
  assert.equal(bandBatchSeoOverride("the-beatles"), undefined);
  assert.equal(
    albumBatchSeoOverride("guns-n-roses", "appetite-for-destruction")?.title,
    "Appetite for Destruction (1987): Album Story & Songs",
  );
  assert.equal(albumBatchSeoOverride("led-zeppelin", "physical-graffiti"), undefined);
  assert.equal(albumBatchSeoOverride("the-beatles", "let-it-be"), undefined);
});
