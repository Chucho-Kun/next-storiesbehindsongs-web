import assert from "node:assert/strict";
import { test } from "node:test";
import {
  videoPlayParams,
  youtubeEmbedUrl,
  youtubeShortThumbnail,
  youtubeThumbnails,
  youtubeWatchUrl,
} from "./video-facade";

const ID = "7NXz2sy6h40";

test("uses maxres first and hq as the fallback thumbnail", () => {
  assert.deepEqual(youtubeThumbnails(ID), [
    `https://i.ytimg.com/vi/${ID}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`,
  ]);
});

test("shorts always use hqdefault as the only thumbnail", () => {
  assert.equal(
    youtubeShortThumbnail(ID),
    `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`,
  );
});

test("builds the watch link used when JavaScript is unavailable", () => {
  assert.equal(youtubeWatchUrl(ID), `https://www.youtube.com/watch?v=${ID}`);
});

test("builds a no-cookie embed that autoplays after the click", () => {
  assert.equal(
    youtubeEmbedUrl(ID),
    `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1`,
  );
});

test("video_play carries the youtube id and the placement", () => {
  assert.deepEqual(videoPlayParams(ID, "story_video"), {
    youtube_id: ID,
    location: "story_video",
  });
  assert.deepEqual(videoPlayParams(ID, "short_page"), {
    youtube_id: ID,
    location: "short_page",
  });
});
