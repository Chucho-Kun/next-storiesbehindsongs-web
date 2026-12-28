import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_ROUTES,
  METRICS_PATH,
  formatReport,
  parseArgs,
  summarizeSamples,
} from "./memory-probe.mjs";

test("parseArgs keeps only GET defaults and accepts route overrides", () => {
  const options = parseArgs([]);
  assert.equal(options.baseUrl, "http://localhost:3000");
  assert.equal(options.requests, 1_000);
  assert.equal(options.warmup, 200);
  assert.equal(options.samples, 10);
  assert.equal(options.concurrency, 4);
  assert.deepEqual(options.routes, DEFAULT_ROUTES);
  assert.equal(METRICS_PATH, "/api/admin/runtime-metrics/");

  const custom = parseArgs([
    "--base-url=https://example.test/",
    "--requests=40",
    "--warmup=0",
    "--samples=4",
    "--concurrency=2",
    "--route=/",
    "--route=/videos/",
    "--json",
  ]);
  assert.equal(custom.baseUrl, "https://example.test");
  assert.equal(custom.requests, 40);
  assert.equal(custom.warmup, 0);
  assert.equal(custom.samples, 4);
  assert.equal(custom.concurrency, 2);
  assert.deepEqual(custom.routes, ["/", "/videos/"]);
  assert.equal(custom.json, true);
});

test("parseArgs rejects invalid values and routes", () => {
  assert.throws(() => parseArgs(["--requests=0"]), /--requests/);
  assert.throws(() => parseArgs(["--requests=10", "--samples=11"]), /--samples/);
  assert.throws(() => parseArgs(["--route=no-slash"]), /--route/);
  assert.throws(() => parseArgs(["--base-url=ftp://x"]), /--base-url/);
  assert.throws(() => parseArgs(["--post=/api/views/"]), /desconocido/);
});

test("summarizeSamples computes deltas, per-1000 requests and slope", () => {
  const hour = 3_600_000;
  const samples = [
    { requests: 0, timestampMs: 0, rss: 100_000_000, heapUsed: 50_000_000, heapTotal: 60_000_000 },
    { requests: 500, timestampMs: hour / 2, rss: 102_000_000, heapUsed: 50_500_000, heapTotal: 60_000_000 },
    { requests: 1_000, timestampMs: hour, rss: 104_000_000, heapUsed: 51_000_000, heapTotal: 60_000_000 },
  ];

  const summary = summarizeSamples(samples);
  assert.equal(summary.samples, 3);
  assert.equal(summary.requests, 1_000);
  assert.equal(summary.rss.first, 100_000_000);
  assert.equal(summary.rss.last, 104_000_000);
  assert.equal(summary.rss.delta, 4_000_000);
  assert.equal(summary.rss.per1000Requests, 4_000_000);
  assert.equal(summary.rss.slopeBytesPerHour, 4_000_000);
  assert.equal(summary.heapUsed.delta, 1_000_000);
  assert.equal(summary.heapUsed.per1000Requests, 1_000_000);
  assert.equal(summary.heapUsed.slopeBytesPerHour, 1_000_000);
  assert.equal(summary.evolution.length, 3);
  assert.equal(summary.evolution[0].timestamp, new Date(0).toISOString());
});

test("summarizeSamples reports a flat plateau as zero slope", () => {
  const samples = [
    { requests: 0, timestampMs: 1_000, rss: 80, heapUsed: 40, heapTotal: 50 },
    { requests: 100, timestampMs: 2_000, rss: 80, heapUsed: 40, heapTotal: 50 },
    { requests: 200, timestampMs: 3_000, rss: 80, heapUsed: 40, heapTotal: 50 },
  ];
  const summary = summarizeSamples(samples);
  assert.equal(summary.rss.slopeBytesPerHour, 0);
  assert.equal(summary.heapUsed.slopeBytesPerHour, 0);
  assert.equal(summary.rss.per1000Requests, 0);
});

test("summarizeSamples requires measured requests and two samples", () => {
  assert.throws(() => summarizeSamples([]), /al menos 2/);
  assert.throws(
    () =>
      summarizeSamples([
        { requests: 5, timestampMs: 1, rss: 1, heapUsed: 1, heapTotal: 1 },
        { requests: 5, timestampMs: 2, rss: 1, heapUsed: 1, heapTotal: 1 },
      ]),
    /no cubren requests/,
  );
});

test("formatReport includes RSS/heap evolution, per-1000 and slope", () => {
  const options = parseArgs(["--requests=10", "--samples=2"]);
  const summary = summarizeSamples([
    { requests: 0, timestampMs: 0, rss: 1_048_576, heapUsed: 524_288, heapTotal: 700_000 },
    { requests: 10, timestampMs: 3_600_000, rss: 2_097_152, heapUsed: 1_048_576, heapTotal: 1_100_000 },
  ]);
  const report = formatReport(
    options,
    { commit: "local", deploymentId: "local", nodeVersion: "v22", pgPool: null },
    summary,
  );

  assert.match(report, /RSS:.*1\.00 MiB.*2\.00 MiB/);
  assert.match(report, /heapUsed:.*512\.0 KiB.*1\.00 MiB/);
  assert.match(report, /1\.000 req/);
  assert.match(report, /pendiente .*\/h/);
  assert.match(report, /commit=local/);
});
