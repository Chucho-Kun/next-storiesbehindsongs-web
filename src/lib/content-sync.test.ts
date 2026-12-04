import assert from "node:assert/strict";
import { test } from "node:test";
import {
  contentPayload,
  countWords,
  hashPayload,
  parseStoryBackup,
  parseStoryContent,
  planStoryRestore,
  planStoryUpdate,
  snapshotPayload,
  type StoryContent,
  type StorySnapshot,
} from "./content-sync";

const content: StoryContent = {
  band: "guns-n-roses",
  song: "patience",
  seoTitle: "Patience by Guns N' Roses: Meaning & Real Story",
  seoDescription:
    "What Patience by Guns N' Roses is really about: who wrote it, when, and the story behind the lyrics.",
  bodyHtml: "<p>One two three four five.</p>",
  faqs: {
    author: "Axl Rose and Izzy Stradlin",
    meaning: "The song is about patience in a relationship.",
    facts: "It was released in 1989.",
    lyrics: "Shed a tear 'cause I'm missin' you",
  },
  factSheet: {
    songwriters: ["Axl Rose", "Izzy Stradlin"],
    releaseDate: "1989-04-01",
    sources: [{ label: "Source", url: "https://example.com/source" }],
  },
};

const snapshot: StorySnapshot = {
  seoTitle: content.seoTitle,
  seoDescription: content.seoDescription,
  bodyHtml: content.bodyHtml,
  faqs: content.faqs,
  factSheet: content.factSheet ?? null,
};

test("counts words in html without tags", () => {
  assert.equal(countWords("<p>One two <strong>three</strong></p><p>four five</p>"), 5);
  assert.equal(countWords("   "), 0);
});

test("parses a valid content file", () => {
  const result = parseStoryContent(content);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.band, "guns-n-roses");
    assert.equal(result.value.factSheet?.songwriters.length, 2);
  }
});

test("rejects an invalid slug", () => {
  assert.equal(parseStoryContent({ ...content, band: "Guns N' Roses" }).ok, false);
});

test("rejects missing faqs", () => {
  assert.equal(parseStoryContent({ ...content, faqs: undefined }).ok, false);
});

test("rejects an invalid fact sheet", () => {
  assert.equal(
    parseStoryContent({
      ...content,
      factSheet: { ...content.factSheet, sources: [] },
    }).ok,
    false,
  );
});

test("noop when the next content equals the current snapshot", () => {
  const plan = planStoryUpdate({ current: snapshot, next: content });
  assert.equal(plan.action, "noop");
  assert.deepEqual(plan.diff, []);
});

test("update when a field changes and reports it", () => {
  const plan = planStoryUpdate({
    current: snapshot,
    next: { ...content, seoTitle: "A new title" },
  });

  assert.equal(plan.action, "update");
  assert.ok(plan.diff.includes("seoTitle"));
});

test("conflict when the applied hash does not match the current content", () => {
  const appliedHash = hashPayload({
    ...snapshotPayload(snapshot),
    seoTitle: "Something someone edited by hand",
  });

  const plan = planStoryUpdate({ current: snapshot, next: content, appliedHash });
  assert.equal(plan.action, "conflict");
});

test("no conflict when the applied hash matches the current content", () => {
  const appliedHash = hashPayload(snapshotPayload(snapshot));
  const plan = planStoryUpdate({ current: snapshot, next: content, appliedHash });
  assert.equal(plan.action, "noop");
});

test("parses a backup export and keeps null metadata", () => {
  const result = parseStoryBackup({
    exportedAt: "2026-12-03T23:55:48.820Z",
    stories: [
      {
        band: "guns-n-roses",
        song: "patience",
        seoTitle: null,
        seoDescription: null,
        bodyHtml: "<p>Old body.</p>",
        faqs: null,
        factSheet: null,
      },
    ],
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.stories.length, 1);
    assert.equal(result.value.stories[0].seoTitle, null);
    assert.equal(result.value.stories[0].faqs, null);
  }
});

test("rejects a backup without stories", () => {
  assert.equal(parseStoryBackup({}).ok, false);
  assert.equal(parseStoryBackup({ stories: [{ band: "Guns N' Roses" }] }).ok, false);
});

test("plans a restore when the backup differs from the current content", () => {
  const plan = planStoryRestore({
    current: snapshot,
    backup: { ...snapshot, seoTitle: null, seoDescription: null },
  });

  assert.equal(plan.action, "restore");
  assert.deepEqual(plan.diff.sort(), ["seoDescription", "seoTitle"]);
});

test("noop when the backup equals the current content", () => {
  const plan = planStoryRestore({ current: snapshot, backup: snapshot });
  assert.equal(plan.action, "noop");
  assert.deepEqual(plan.diff, []);
});

test("hashing the same payload twice is stable", () => {
  assert.equal(hashPayload(contentPayload(content)), hashPayload(contentPayload(content)));
});

test("treats reordered object keys as the same content", () => {
  const reorderedFaqs = {
    lyrics: content.faqs.lyrics,
    facts: content.faqs.facts,
    meaning: content.faqs.meaning,
    author: content.faqs.author,
  };
  const plan = planStoryUpdate({
    current: { ...snapshot, faqs: reorderedFaqs },
    next: content,
  });

  assert.equal(plan.action, "noop");
});

test("hashes reordered object keys the same", () => {
  const payload = contentPayload(content);
  const reordered = {
    ...payload,
    faqs: {
      lyrics: content.faqs.lyrics,
      facts: content.faqs.facts,
      meaning: content.faqs.meaning,
      author: content.faqs.author,
    },
  };

  assert.equal(hashPayload(payload), hashPayload(reordered));
});
