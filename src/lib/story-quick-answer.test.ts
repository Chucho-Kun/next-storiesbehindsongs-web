import assert from "node:assert/strict";
import { test } from "node:test";
import {
  firstSentences,
  isQuickAnswerStory,
  quickAnswerText,
} from "./story-quick-answer";

test("keeps at most three sentences and drops the rest", () => {
  const text = "One. Two! Three? Four. Five.";

  assert.equal(firstSentences(text, 3), "One. Two! Three?");
});

test("keeps every sentence when the text is shorter than the limit", () => {
  assert.equal(firstSentences("Only one. And two.", 3), "Only one. And two.");
});

test("normalizes whitespace and returns an empty string for empty input", () => {
  assert.equal(firstSentences("  One.\n\n  Two.  ", 2), "One. Two.");
  assert.equal(firstSentences(null), "");
  assert.equal(firstSentences("   "), "");
});

test("drops HTML tags before splitting sentences", () => {
  assert.equal(firstSentences("<p>One.</p><p>Two.</p>", 2), "One. Two.");
});

test("quick answer targets the sprint stories and the four phase-one pages", () => {
  assert.equal(isQuickAnswerStory("michael-jackson", "smooth-criminal"), true);
  assert.equal(isQuickAnswerStory("nirvana", "polly"), true);
  assert.equal(isQuickAnswerStory("michael-jackson", "we-are-the-world"), true);
  assert.equal(isQuickAnswerStory("guns-n-roses", "patience"), true);
  assert.equal(isQuickAnswerStory("queen", "killer-queen"), true);
  assert.equal(isQuickAnswerStory("led-zeppelin", "black-dog"), true);
  assert.equal(isQuickAnswerStory("nirvana", "territorial-pissings"), true);
  assert.equal(isQuickAnswerStory("michael-jackson", "thriller"), true);
  assert.equal(isQuickAnswerStory("the-beatles", "love-me-do"), true);

  assert.equal(isQuickAnswerStory("queen", "another-one-bites-the-dust"), false);
  assert.equal(isQuickAnswerStory("nirvana", "breed"), false);
  assert.equal(isQuickAnswerStory("pearl-jam", "better-man"), false);
});

test("quick answer uses the subtitle and the first sentences of the meaning", () => {
  assert.deepEqual(
    quickAnswerText({
      subtitle: "A newspaper report became a song.",
      faqs: {
        author: "Kurt Cobain",
        meaning: "First. Second. Third. Fourth.",
        facts: "Facts.",
        lyrics: "Lyrics.",
      },
    }),
    {
      subtitle: "A newspaper report became a song.",
      answer: "First. Second. Third.",
    },
  );
});

test("quick answer falls back to the subtitle when there are no FAQs", () => {
  assert.deepEqual(quickAnswerText({ subtitle: "Only the subtitle.", faqs: null }), {
    subtitle: "Only the subtitle.",
    answer: null,
  });
});

test("quick answer uses the override answer when the story has one", () => {
  const result = quickAnswerText(
    { subtitle: "A hook.", faqs: null },
    "led-zeppelin/black-dog",
  );

  assert.equal(result.subtitle, "A hook.");
  assert.match(result.answer ?? "", /black Labrador/);
});
