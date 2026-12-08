import assert from "node:assert/strict";
import { test } from "node:test";
import { RETRIEVAL_BOTS, TRAINING_BOTS, buildRobots } from "./robots";

const retrieval = (userAgent: string) => {
  const { rules } = buildRobots();
  const list = Array.isArray(rules) ? rules : [rules];
  const rule = list.find((entry) => {
    const agents = Array.isArray(entry.userAgent)
      ? entry.userAgent
      : [entry.userAgent];
    return agents.includes(userAgent);
  });
  assert.ok(rule, `missing robots.txt group for ${userAgent}`);
  return rule;
};

test("retrieval bots include the user-triggered and AI-search fetchers", () => {
  for (const bot of [
    "OAI-SearchBot",
    "ChatGPT-User",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
    "Perplexity-User",
    "Bingbot",
    "DuckDuckBot",
    "DuckAssistBot",
    "meta-webindexer",
    "meta-externalfetcher",
  ]) {
    assert.ok(RETRIEVAL_BOTS.includes(bot), `${bot} is not allowed`);
  }
});

test("retrieval bots can cite the site but not private routes", () => {
  const rule = retrieval("Perplexity-User");

  assert.equal(rule.allow, "/");
  assert.deepEqual(rule.disallow, [
    "/api/",
    "/search/",
    "/admin/",
    "/offline/",
    "/serwist/",
  ]);
});

test("training bots stay blocked and other crawlers keep the public site", () => {
  assert.deepEqual(TRAINING_BOTS, [
    "GPTBot",
    "ClaudeBot",
    "Google-Extended",
    "Applebot-Extended",
    "CCBot",
  ]);

  const generic = retrieval("*");
  assert.equal(generic.allow, "/");
  assert.ok(Array.isArray(generic.disallow));
});

test("robots.txt advertises the sitemap and host", () => {
  const robots = buildRobots();

  assert.equal(robots.sitemap, "https://storiesbehindsongs.com/sitemap.xml");
  assert.equal(robots.host, "https://storiesbehindsongs.com");
});
