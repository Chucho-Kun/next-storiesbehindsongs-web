import assert from "node:assert/strict";
import { test } from "node:test";
import { parseStoryMeta, planStoryMetaUpdate, storyMetaKey } from "./story-meta";

const valid = {
  band: "michael-jackson",
  song: "smooth-criminal",
  seoTitle: "Who Is Annie in Smooth Criminal? The Real Story",
  seoDescription:
    "The “Annie, are you OK?” line comes from a CPR mannequin. The real story behind Michael Jackson's Smooth Criminal.",
};

test("parses a valid metadata file and trims its text", () => {
  const parsed = parseStoryMeta({ ...valid, seoTitle: `  ${valid.seoTitle}  ` });

  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(parsed.value, valid);
});

test("rejects slugs that are not kebab-case", () => {
  const parsed = parseStoryMeta({ ...valid, band: "Michael Jackson" });

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.errors.join(" "), /band/);
});

test("rejects a title longer than 60 characters", () => {
  const parsed = parseStoryMeta({ ...valid, seoTitle: "x".repeat(61) });

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.errors.join(" "), /seoTitle/);
});

test("rejects a description longer than 160 characters", () => {
  const parsed = parseStoryMeta({ ...valid, seoDescription: "x".repeat(161) });

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.errors.join(" "), /seoDescription/);
});

test("reports every changed field and is a noop when nothing changed", () => {
  const current = { seoTitle: null, seoDescription: "Old description" };

  assert.deepEqual(planStoryMetaUpdate(current, valid), {
    action: "update",
    diff: ["seoTitle", "seoDescription"],
  });
  assert.deepEqual(planStoryMetaUpdate(valid, valid), { action: "noop", diff: [] });
});

test("rejects a non-object or an incomplete file", () => {
  const notObject = parseStoryMeta([]);
  assert.equal(notObject.ok, false);

  const incomplete = { ...valid, seoDescription: undefined };
  const missing = parseStoryMeta(incomplete);
  assert.equal(missing.ok, false);
  if (missing.ok) return;
  assert.match(missing.errors.join(" "), /seoDescription/);
});

test("keys a story by band and song", () => {
  assert.equal(storyMetaKey(valid), "michael-jackson/smooth-criminal");
});
