import assert from "node:assert/strict";
import { test } from "node:test";
import {
  playlistPlayParams,
  videoPlayParams,
  youtubeEmbedUrl,
  youtubePlaylistEmbedUrl,
  youtubePlaylistUrl,
  youtubeShortThumbnail,
  youtubeThumbnails,
  youtubeVerticalThumbnails,
  youtubeWatchUrl,
} from "./video-facade";

const ID = "7NXz2sy6h40";
const PLAYLIST_ID = "OLAK5uy_kRnD72BBpcEmACe9F77nZMXmaZykiTa7s";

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

test("portrait thumbnails prefer oar2 and fall back to hqdefault", () => {
  assert.deepEqual(youtubeVerticalThumbnails(ID), [
    `https://i.ytimg.com/vi/${ID}/oar2.jpg`,
    `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`,
  ]);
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

test("builds the playlist watch link and no-cookie embed", () => {
  assert.equal(
    youtubePlaylistUrl(PLAYLIST_ID),
    `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`,
  );
  assert.equal(
    youtubePlaylistEmbedUrl(PLAYLIST_ID),
    `https://www.youtube-nocookie.com/embed/videoseries?list=${PLAYLIST_ID}&autoplay=1`,
  );
});

test("video_play carries the youtube playlist id for playlists", () => {
  assert.deepEqual(playlistPlayParams(PLAYLIST_ID, "album_video"), {
    youtube_playlist_id: PLAYLIST_ID,
    location: "album_video",
  });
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
  assert.deepEqual(videoPlayParams(ID, "top_beatles_songs"), {
    youtube_id: ID,
    location: "top_beatles_songs",
  });
});
