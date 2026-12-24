import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeLegacyYouTubeUrl,
  normalizeYouTubeSourceUrl,
  normalizeYouTubeUrl,
  parseYouTubeId,
  parseYouTubePlaylistId,
  parseYouTubeSource,
  thumbnailVideoIdFromUrl,
} from "./youtube";

const ID = "7NXz2sy6h40";
const PLAYLIST_ID = "OLAK5uy_kRnD72BBpcEmACe9F77nZMXmaZykiTa7s";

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

test("parses official playlist URLs and keeps watch?v=&list= as a video", () => {
  for (const url of [
    `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`,
    `https://youtube.com/playlist?list=${PLAYLIST_ID}&si=abc`,
    `https://music.youtube.com/playlist?list=${PLAYLIST_ID}`,
    `https://www.youtube.com/embed/videoseries?list=${PLAYLIST_ID}`,
  ]) {
    assert.equal(parseYouTubePlaylistId(url), PLAYLIST_ID, url);
    assert.deepEqual(parseYouTubeSource(url), { kind: "playlist", id: PLAYLIST_ID }, url);
    assert.equal(
      normalizeYouTubeSourceUrl(url),
      `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`,
    );
  }

  assert.deepEqual(
    parseYouTubeSource(`https://www.youtube.com/watch?v=${ID}&list=${PLAYLIST_ID}`),
    { kind: "video", id: ID },
  );
  assert.equal(normalizeYouTubeSourceUrl(`https://youtu.be/${ID}`), `https://www.youtube.com/watch?v=${ID}`);
});

test("rejects malformed playlist URLs", () => {
  assert.equal(parseYouTubePlaylistId("https://www.youtube.com/playlist?list=short"), null);
  assert.equal(parseYouTubePlaylistId("https://example.com/playlist?list=" + PLAYLIST_ID), null);
  assert.equal(parseYouTubePlaylistId(`https://www.youtube.com/watch?v=${ID}`), null);
  assert.equal(parseYouTubeSource("https://www.youtube.com/playlist?list=bad id"), null);
  assert.equal(normalizeYouTubeSourceUrl(""), null);
});

test("extracts the thumbnail video id returned by oEmbed", () => {
  assert.equal(
    thumbnailVideoIdFromUrl("https://i.ytimg.com/vi/mmB0URLdwpE/hqdefault.jpg"),
    "mmB0URLdwpE",
  );
  assert.equal(thumbnailVideoIdFromUrl("https://i.ytimg.com/vi/short/hqdefault.jpg"), null);
  assert.equal(thumbnailVideoIdFromUrl(null), null);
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
