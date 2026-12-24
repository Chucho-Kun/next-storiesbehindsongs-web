import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatDuration,
  getAlbumPlaylist,
  parseAlbumPlaylists,
  parseIsoDurationSeconds,
  secondsToIsoDuration,
  type AlbumPlaylistsSnapshot,
} from "./album-playlists";

const PLAYLIST_ID = "OLAK5uy_kRnD72BBpcEmACe9F77nZMXmaZykiTa7s";
const VIDEO_ID = "IYOYlqOitDA";

function snapshot(): Record<string, unknown> {
  return {
    version: 1,
    generatedAt: "2026-12-24T00:00:00.000Z",
    playlists: {
      [PLAYLIST_ID]: {
        playlistId: PLAYLIST_ID,
        title: "The Spaghetti Incident?",
        items: [
          {
            videoId: VIDEO_ID,
            position: 0,
            title: "Guns N' Roses - Since I Don't Have You",
            durationSeconds: 263,
          },
          {
            videoId: "tD9EbDd7wag",
            position: 1,
            title: "New Rose",
            durationSeconds: null,
          },
        ],
      },
    },
  };
}

test("parses ISO 8601 durations from YouTube", () => {
  assert.equal(parseIsoDurationSeconds("PT7M8S"), 428);
  assert.equal(parseIsoDurationSeconds("PT4M13S"), 253);
  assert.equal(parseIsoDurationSeconds("PT1H2M3S"), 3723);
  assert.equal(parseIsoDurationSeconds("PT0S"), 0);
  assert.equal(parseIsoDurationSeconds("P1DT2H"), 93600);
  assert.equal(parseIsoDurationSeconds("PT"), null);
  assert.equal(parseIsoDurationSeconds("4:13"), null);
  assert.equal(parseIsoDurationSeconds(null), null);
});

test("builds ISO 8601 durations for JSON-LD", () => {
  assert.equal(secondsToIsoDuration(0), "PT0S");
  assert.equal(secondsToIsoDuration(263), "PT4M23S");
  assert.equal(secondsToIsoDuration(3723), "PT1H2M3S");
  assert.equal(secondsToIsoDuration(3600), "PT1H");
  assert.equal(secondsToIsoDuration(-1), null);
  assert.equal(secondsToIsoDuration(null), null);
});

test("formats durations as m:ss or h:mm:ss", () => {
  assert.equal(formatDuration(0), "0:00");
  assert.equal(formatDuration(263), "4:23");
  assert.equal(formatDuration(428), "7:08");
  assert.equal(formatDuration(3723), "1:02:03");
  assert.equal(formatDuration(null), "—");
  assert.equal(formatDuration(undefined), "—");
});

test("parses a valid snapshot and retrieves the playlist", () => {
  const parsed = parseAlbumPlaylists(snapshot());
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const playlist = getAlbumPlaylist(parsed.value, PLAYLIST_ID);
  assert.ok(playlist);
  assert.equal(playlist.items.length, 2);
  assert.equal(playlist.items[0].title, "Guns N' Roses - Since I Don't Have You");
  assert.equal(playlist.items[1].durationSeconds, null);
  assert.equal(getAlbumPlaylist(parsed.value, "OLAK5uy_missing_playlist_id"), null);
  assert.equal(getAlbumPlaylist(null, PLAYLIST_ID), null);
});

test("rejects malformed snapshots", () => {
  const base = snapshot();
  assert.equal(parseAlbumPlaylists(null).ok, false);
  assert.equal(parseAlbumPlaylists({ ...base, version: 2 }).ok, false);

  const badVideo = snapshot() as {
    playlists: Record<string, { items: Array<Record<string, unknown>> }>;
  };
  badVideo.playlists[PLAYLIST_ID].items[0].videoId = "bad";
  assert.equal(parseAlbumPlaylists(badVideo).ok, false);

  const emptyItems = snapshot() as {
    playlists: Record<string, { items: Array<Record<string, unknown>> }>;
  };
  emptyItems.playlists[PLAYLIST_ID].items = [];
  assert.equal(parseAlbumPlaylists(emptyItems).ok, false);

  const duplicate = snapshot() as {
    playlists: Record<string, { items: Array<Record<string, unknown>> }>;
  };
  duplicate.playlists[PLAYLIST_ID].items[1].videoId = VIDEO_ID;
  assert.equal(parseAlbumPlaylists(duplicate).ok, false);
});

test("types the snapshot shape", () => {
  const parsed = parseAlbumPlaylists(snapshot());
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    const typed: AlbumPlaylistsSnapshot = parsed.value;
    assert.equal(typed.version, 1);
  }
});
