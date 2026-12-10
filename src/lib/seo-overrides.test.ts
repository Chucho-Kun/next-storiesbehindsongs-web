import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ALBUM_SEO_OVERRIDES,
  BAND_SEO_OVERRIDES,
  albumSeoOverride,
  bandSeoOverride,
} from "./seo-overrides";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

test("only Nirvana and Physical Graffiti have overrides", () => {
  assert.deepEqual(Object.keys(BAND_SEO_OVERRIDES), ["nirvana"]);
  assert.deepEqual(Object.keys(ALBUM_SEO_OVERRIDES), ["led-zeppelin/physical-graffiti"]);
});

test("override keys are kebab-case slugs", () => {
  for (const key of Object.keys(BAND_SEO_OVERRIDES)) {
    assert.match(key, SLUG);
  }

  for (const key of Object.keys(ALBUM_SEO_OVERRIDES)) {
    const parts = key.split("/");
    assert.equal(parts.length, 2);
    for (const part of parts) assert.match(part, SLUG);
  }
});

test("override titles stay within the 60 character recommendation", () => {
  const titles = [
    ...Object.values(BAND_SEO_OVERRIDES).map((override) => override.title),
    ...Object.values(ALBUM_SEO_OVERRIDES).map((override) => override.title),
  ];

  for (const title of titles) {
    assert.ok(title.length > 0 && title.length <= 60, title);
  }
  assert.equal(new Set(titles).size, titles.length);
});

test("lookups return the override or undefined", () => {
  assert.equal(bandSeoOverride("nirvana")?.title, "Nirvana Songs, Stories & Genre");
  assert.equal(bandSeoOverride("queen"), undefined);
  assert.equal(
    albumSeoOverride("led-zeppelin", "physical-graffiti")?.title,
    "Physical Graffiti (1975): Songs, Story & Full Album",
  );
  assert.equal(albumSeoOverride("nirvana", "nevermind"), undefined);
});
