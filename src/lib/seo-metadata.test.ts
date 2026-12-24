import assert from "node:assert/strict";
import { test } from "node:test";
import type { AlbumDetail, BandDetail } from "@/db/queries";
import { buildAlbumMetadata } from "./album-seo";
import { buildBandMetadata } from "./band-seo";

function band(overrides: Partial<BandDetail> = {}): BandDetail {
  return {
    id: 1,
    slug: "the-beatles",
    name: "The Beatles",
    logoPath: "/bands/the-beatles.webp",
    location: "Liverpool, UK",
    countryCode: "gb",
    founded: "1960",
    genre: "Rock",
    description: "The Beatles were an English rock band. Their songs are still everywhere.",
    ...overrides,
  };
}

function album(overrides: Partial<AlbumDetail> = {}): AlbumDetail {
  return {
    id: 1,
    slug: "let-it-be",
    name: "Let It Be",
    releaseDate: "1970-05-08",
    context: "Let It Be was the Beatles' final studio album. It was released in 1970.",
    coverUrl: null,
    sources: null,
    url: "https://example.com",
    youtubeThumbnailId: null,
    views: 0,
    band: {
      id: 1,
      slug: "the-beatles",
      name: "The Beatles",
      logoPath: "/bands/the-beatles.webp",
    },
    ...overrides,
  };
}

test("Nirvana alone receives the SPEC 30 band SEO override", () => {
  const nirvana = buildBandMetadata(
    band({ slug: "nirvana", name: "Nirvana", description: "Nirvana were an American rock band." }),
  );

  assert.deepEqual(nirvana.title, { absolute: "Nirvana Songs, Stories & Genre" });
  assert.match(String(nirvana.description), /^Grunge\. /);
});

test("Physical Graffiti alone receives the SPEC 30 album SEO override", () => {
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

  assert.deepEqual(graffiti.title, {
    absolute: "Physical Graffiti (1975): Songs, Story & Full Album",
  });
});

test("SPEC 33 batch overrides apply to actionable band and album URLs", () => {
  const queen = buildBandMetadata(
    band({ slug: "queen", name: "Queen", description: "Queen were a British rock band." }),
  );
  const nevermind = buildAlbumMetadata(
    album({
      slug: "nevermind",
      name: "Nevermind",
      releaseDate: "1991-09-24",
      band: { id: 4, slug: "nirvana", name: "Nirvana", logoPath: "/bands/nirvana.webp" },
    }),
  );

  assert.deepEqual(queen.title, { absolute: "Queen: British Rock Band History, Genre & Songs" });
  assert.match(String(queen.description), /^Queen formed in London in 1970/);
  assert.deepEqual(nevermind.title, { absolute: "Nevermind (1991): Nirvana Album Story & Songs" });
  assert.match(String(nevermind.description), /^Nirvana's second album, produced by Butch Vig/);
});

test("control band and album URLs keep the unchanged template metadata", () => {
  const beatles = buildBandMetadata(band());
  const letItBe = buildAlbumMetadata(album());

  assert.equal(beatles.title, "The Beatles Song Stories");
  assert.equal(
    beatles.description,
    "The Beatles were an English rock band. Their songs are still everywhere.",
  );
  assert.equal(letItBe.title, "Let It Be by The Beatles (1970) — Full Album");
  assert.equal(
    letItBe.description,
    "Let It Be was the Beatles' final studio album. It was released in 1970.",
  );
});
