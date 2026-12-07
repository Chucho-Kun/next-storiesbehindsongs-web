import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PERF_BUDGET,
  evaluateBudget,
  median,
  medianOfRuns,
  summarize,
  unwrapLighthouseReport,
} from "./perf-audit.mjs";

const storyBudget = PERF_BUDGET.find((budget) => budget.route.includes("/read/"));

test("the budget covers the story and the home with the SPEC 22 limits", () => {
  assert.deepEqual(
    PERF_BUDGET.map((budget) => budget.route),
    ["/read/guns-n-roses/patience/", "/"],
  );
  assert.equal(storyBudget.performance, 75);
  assert.equal(storyBudget.lcp, 2500);
  assert.equal(storyBudget.tbt, 300);
  assert.equal(storyBudget.cls, 0.05);
  assert.equal(storyBudget.weight, 1_228_800);
  assert.equal(storyBudget.requests, 45);
});

test("unwrapLighthouseReport accepts CLI files and PageSpeed responses", () => {
  const lhr = { lighthouseVersion: "12.0.0", categories: {} };
  assert.equal(unwrapLighthouseReport(lhr), lhr);
  assert.equal(unwrapLighthouseReport({ lighthouseResult: lhr }), lhr);
});

test("median takes the middle run", () => {
  assert.equal(median([30, 10, 20]), 20);
});

test("median averages the two middle runs on even input", () => {
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test("summarize reads the Lighthouse metrics and the request count", () => {
  const lighthouseResult = {
    categories: { performance: { score: 0.84 } },
    audits: {
      "largest-contentful-paint": { numericValue: 2100 },
      "total-blocking-time": { numericValue: 250 },
      "cumulative-layout-shift": { numericValue: 0.03 },
      "total-byte-weight": { numericValue: 900_000 },
      "network-requests": { details: { items: [{}, {}, {}] } },
    },
  };

  assert.deepEqual(summarize(lighthouseResult), {
    performance: 84,
    lcp: 2100,
    tbt: 250,
    cls: 0.03,
    weight: 900_000,
    requests: 3,
  });
});

test("summarize keeps missing audits as null instead of zero", () => {
  const summary = summarize({ categories: { performance: { score: null } }, audits: {} });

  assert.deepEqual(summary, {
    performance: null,
    lcp: null,
    tbt: null,
    cls: null,
    weight: null,
    requests: null,
  });
});

test("medianOfRuns is null when any run lacks the metric", () => {
  const runs = [{ lcp: 2000 }, { lcp: null }, { lcp: 2100 }];

  assert.equal(medianOfRuns(runs, "lcp"), null);
  assert.equal(medianOfRuns([{ lcp: 2000 }, { lcp: 2100 }], "lcp"), 2050);
});

test("budget fails when a metric is missing instead of treating it as zero", () => {
  const result = evaluateBudget(
    { performance: 80, lcp: 2000, tbt: 200, cls: null, weight: null, requests: null },
    storyBudget,
  );

  assert.equal(result.ok, false);
  assert.deepEqual(
    result.failures.map((failure) => failure.metric),
    ["cls", "weight", "requests"],
  );
  assert.equal(result.failures.every((failure) => failure.missing === true), true);
});

test("budget passes when every metric is at or inside the limit", () => {
  const result = evaluateBudget(
    { performance: 75, lcp: 2500, tbt: 300, cls: 0.05, weight: 1_228_800, requests: 45 },
    storyBudget,
  );

  assert.deepEqual(result, { ok: true, failures: [] });
});

test("budget reports each exceeded metric by name", () => {
  const result = evaluateBudget(
    { performance: 26, lcp: 14_200, tbt: 2_700, cls: 0.08, weight: 2_400_000, requests: 76 },
    storyBudget,
  );

  assert.equal(result.ok, false);
  assert.deepEqual(
    result.failures.map((failure) => failure.metric),
    ["performance", "lcp", "tbt", "cls", "weight", "requests"],
  );
});
