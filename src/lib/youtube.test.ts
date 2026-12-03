import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeLegacyYouTubeUrl,
  normalizeYouTubeUrl,
  parseYouTubeId,
} from "./youtube";

const ID = "7NXz2sy6h40";

test("parses every supported YouTube URL shape", () => {
  for (const url of [
    `https://www.youtube.com/watch?v=${ID}&t=10`,
    `https://youtube.com/watch?v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}`,
  ]) {
    assert.equal(parseYouTubeId(url), ID, url);
  }
});

test("rejects playlists, foreign hosts and short ids", () => {
  assert.equal(parseYouTubeId("https://www.youtube.com/playlist?list=PL123"), null);
  assert.equal(parseYouTubeId(`https://vimeo.com/${ID}`), null);
  assert.equal(parseYouTubeId("https://www.youtube.com/watch?v=abc"), null);
  assert.equal(parseYouTubeId("not a url"), null);
  assert.equal(parseYouTubeId(""), null);
});

test("normalizes to watch?v=", () => {
  assert.equal(
    normalizeYouTubeUrl(`https://youtu.be/${ID}`),
    `https://www.youtube.com/watch?v=${ID}`,
  );
  assert.equal(normalizeYouTubeUrl("https://example.com/x"), null);
});

test("extracts the last 11-char path segment from legacy URLs", () => {
  assert.equal(
    normalizeLegacyYouTubeUrl("https://youtubevideo.blog/read/gal-godonut/VdPdFNptSU0/"),
    "https://www.youtube.com/watch?v=VdPdFNptSU0",
  );
  assert.equal(
    normalizeLegacyYouTubeUrl("https://youtubevideo.blog/read/@thebeatles/Xw8XzYYBp1Y/"),
    "https://www.youtube.com/watch?v=Xw8XzYYBp1Y",
  );
  assert.equal(normalizeLegacyYouTubeUrl("https://youtubevideo.blog/read/index.php"), null);
  assert.equal(
    normalizeLegacyYouTubeUrl(`https://www.youtube.com/watch?v=${ID}`),
    `https://www.youtube.com/watch?v=${ID}`,
  );
});
