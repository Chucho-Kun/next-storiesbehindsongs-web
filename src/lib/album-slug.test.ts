import assert from "node:assert/strict";
import { test } from "node:test";
import { albumSlugify } from "./album-slug";

test("lowercases and hyphenates", () => {
  assert.equal(albumSlugify("Nevermind"), "nevermind");
  assert.equal(albumSlugify("The Wall"), "the-wall");
});

test("removes apostrophes and normalizes accents", () => {
  assert.equal(albumSlugify("Guns N' Roses"), "guns-n-roses");
  assert.equal(albumSlugify("Björk Guðmundsdóttir"), "bjork-gudmundsdottir");
});

test("collapses separators and trims", () => {
  assert.equal(albumSlugify("  ...OK Computer!!! "), "ok-computer");
});

test("falls back to album and caps at 80 chars", () => {
  assert.equal(albumSlugify("   "), "album");
  assert.equal(albumSlugify("!"), "album");
  assert.equal(albumSlugify("a".repeat(100)).length, 80);
});
