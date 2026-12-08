import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLlmsTxt, formatLlmsDate } from "./llms";

const input = {
  base: "https://storiesbehindsongs.com",
  lastUpdated: new Date("2026-12-08T23:30:00.000Z"),
  bands: [
    {
      slug: "guns-n-roses",
      name: "Guns N' Roses",
      genre: "Hard Rock",
      location: "Los Angeles, California, U.S.",
      founded: "1985",
      storyCount: 6,
    },
    {
      slug: "nirvana",
      name: "Nirvana",
      genre: null,
      location: null,
      founded: "1987",
      storyCount: 1,
    },
  ],
  albums: [
    {
      bandSlug: "guns-n-roses",
      bandName: "Guns N' Roses",
      slug: "appetite-for-destruction",
      name: "Appetite for Destruction",
      releaseDate: "1987-07-21",
    },
  ],
  stories: [
    {
      bandSlug: "guns-n-roses",
      bandName: "Guns N' Roses",
      song: "patience",
      title: "Patience",
      subtitle: "A whistle that started as a joke.",
      album: "GNR Lies",
    },
    {
      bandSlug: "nirvana",
      bandName: "Nirvana",
      song: "polly",
      title: "Polly",
      subtitle: null,
      album: "Nevermind",
    },
  ],
};

test("formatLlmsDate uses the UTC calendar date", () => {
  assert.equal(formatLlmsDate(new Date("2026-12-08T23:30:00.000Z")), "2026-12-08");
  assert.equal(formatLlmsDate("2026-01-02"), "2026-01-02");
});

test("llms.txt declares its scope and last update date", () => {
  const text = buildLlmsTxt(input);

  assert.match(text, /^- Scope: .+$/m);
  assert.match(text, /^- Last updated: 2026-12-08$/m);
  assert.ok(text.startsWith("# Stories Behind Songs\n"));
});

test("llms.txt lists bands, albums and stories as absolute canonical URLs", () => {
  const text = buildLlmsTxt(input);

  assert.match(text, /^## Bands \(2\)$/m);
  assert.match(
    text,
    /^- \[Guns N' Roses\]\(https:\/\/storiesbehindsongs\.com\/bands\/guns-n-roses\/\): hard rock; from Los Angeles, California, U\.S\.; founded 1985; 6 stories\.$/m,
  );
  assert.match(text, /^## Albums \(1\)$/m);
  assert.match(text, /^## Stories \(2\)$/m);
  assert.match(
    text,
    /^- \[Patience\]\(https:\/\/storiesbehindsongs\.com\/read\/guns-n-roses\/patience\/\): Guns N' Roses — GNR Lies\. A whistle that started as a joke\.$/m,
  );
  assert.match(text, /The story behind Polly\./);
});

test("llms.txt tolerates a trailing slash in the base URL", () => {
  const text = buildLlmsTxt({ ...input, base: "https://storiesbehindsongs.com/" });

  assert.ok(
    text.includes("(https://storiesbehindsongs.com/read/nirvana/polly/)"),
  );
  assert.ok(!text.includes("storiesbehindsongs.com//read"));
});
