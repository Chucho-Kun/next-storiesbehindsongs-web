import assert from "node:assert/strict";
import { test } from "node:test";
import type { AlbumDetail } from "@/db/queries";
import { buildAlbumJsonLd } from "./album-seo";

const album: AlbumDetail = {
  id: 1,
  slug: "in-utero",
  name: "In Utero",
  releaseDate: "1993-09-21",
  context: "Album context.",
  coverUrl: "/media/albums/1/cover",
  sources: null,
  url: "https://www.youtube.com/playlist?list=OLAK5uy_nswo1jp2sgcPk7n2cCRlEiEMfA6xLEqHE",
  youtubeThumbnailId: "GrLUUVfKeUw",
  views: 0,
  band: { id: 1, slug: "nirvana", name: "Nirvana", logoPath: "" },
};

test("MusicAlbum omits tracks when there is no playlist snapshot", () => {
  const jsonLd = buildAlbumJsonLd(album);
  assert.equal("numTracks" in jsonLd, false);
  assert.equal("track" in jsonLd, false);
});

test("MusicAlbum adds numTracks and MusicRecording entries for playlists", () => {
  const jsonLd = buildAlbumJsonLd(album, [
    { videoId: "GrLUUVfKeUw", position: 0, title: "Serve The Servants", durationSeconds: 216 },
    { videoId: "1ppZcWfmKCc", position: 1, title: "Scentless Apprentice", durationSeconds: null },
  ]);
  assert.equal(jsonLd.numTracks, 2);
  assert.deepEqual(jsonLd.track, [
    { "@type": "MusicRecording", position: 1, name: "Serve The Servants", duration: "PT3M36S" },
    { "@type": "MusicRecording", position: 2, name: "Scentless Apprentice" },
  ]);
});
