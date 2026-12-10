import assert from "node:assert/strict";
import { test } from "node:test";
import type { AlbumDetail, BandDetail } from "@/db/queries";
import { buildAlbumMetadata } from "./album-seo";
import { buildBandMetadata } from "./band-seo";

function band(overrides: Partial<BandDetail> = {}): BandDetail {
  return {
    id: 1,
    slug: "queen",
    name: "Queen",
    logoPath: "/bands/queen.webp",
    location: "London, UK",
    countryCode: "gb",
    founded: "1970",
    genre: "Rock",
    description: "Queen were a British rock band. Their songs are still everywhere.",
    ...overrides,
  };
}

function album(overrides: Partial<AlbumDetail> = {}): AlbumDetail {
  return {
    id: 1,
    slug: "nevermind",
    name: "Nevermind",
    releaseDate: "1991-09-24",
    context: "Nevermind changed alternative rock. It sold millions.",
    coverUrl: null,
    sources: null,
    url: "https://example.com",
    band: { id: 1, slug: "nirvana", name: "Nirvana", logoPath: "/bands/nirvana.webp" },
    ...overrides,
  };
}

test("Nirvana alone receives the band SEO override", () => {
  const nirvana = buildBandMetadata(
    band({ slug: "nirvana", name: "Nirvana", description: "Nirvana were an American rock band." }),
  );
  const queen = buildBandMetadata(band());

  assert.deepEqual(nirvana.title, { absolute: "Nirvana Songs, Stories & Genre" });
  assert.match(String(nirvana.description), /^Grunge\. /);
  assert.equal(queen.title, "Queen Song Stories");
});

test("Physical Graffiti alone receives the album SEO override", () => {
  const graffiti = buildAlbumMetadata(
    album({
      slug: "physical-graffiti",
      name: "Physical Graffiti",
      releaseDate: "1975-02-24",
      band: {
        id: 2,
        slug: "led-zeppelin",
        name: "Led Zeppelin",
        logoPath: "/bands/led-zeppelin.webp",
      },
    }),
  );
  const nevermind = buildAlbumMetadata(album());

  assert.deepEqual(graffiti.title, {
    absolute: "Physical Graffiti (1975): Songs, Story & Full Album",
  });
  assert.equal(nevermind.title, "Nevermind by Nirvana (1991) — Full Album");
});
