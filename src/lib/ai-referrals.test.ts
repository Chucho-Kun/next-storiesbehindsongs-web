import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyAiReferrer, referrerHost } from "./ai-referrals";

test("clasifica cada familia del mapa", () => {
  assert.equal(classifyAiReferrer("https://chatgpt.com/c/abc"), "chatgpt");
  assert.equal(classifyAiReferrer("https://www.perplexity.ai/search?q=x"), "perplexity");
  assert.equal(classifyAiReferrer("https://gemini.google.com/app"), "gemini");
  assert.equal(classifyAiReferrer("https://copilot.microsoft.com/chats"), "copilot");
  assert.equal(classifyAiReferrer("https://claude.ai/chat/1"), "claude");
});

test("acepta subdominios de la familia", () => {
  assert.equal(classifyAiReferrer("https://chat.openai.com/"), "chatgpt");
  assert.equal(classifyAiReferrer("https://foo.perplexity.ai/"), "perplexity");
  assert.equal(classifyAiReferrer("https://bard.google.com/"), "gemini");
});

test("marca otros asistentes como other", () => {
  assert.equal(classifyAiReferrer("https://poe.com/chat"), "other");
  assert.equal(classifyAiReferrer("https://chat.deepseek.com/"), "other");
  assert.equal(classifyAiReferrer("https://www.you.com/search"), "other");
});

test("no clasifica búsquedas normales ni referrers vacíos", () => {
  assert.equal(classifyAiReferrer("https://www.google.com/search?q=patience"), null);
  assert.equal(classifyAiReferrer("https://www.bing.com/search?q=patience"), null);
  assert.equal(classifyAiReferrer("https://example.com/"), null);
  assert.equal(classifyAiReferrer(""), null);
  assert.equal(classifyAiReferrer(null), null);
  assert.equal(classifyAiReferrer("not a url"), null);
});

test("referrerHost normaliza el hostname", () => {
  assert.equal(referrerHost("https://WWW.Perplexity.AI./x"), "www.perplexity.ai");
  assert.equal(referrerHost("mailto:someone@example.com"), null);
  assert.equal(referrerHost("javascript:alert(1)"), null);
});
