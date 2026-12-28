import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildRuntimeMetrics,
  createRuntimeMetricsHandler,
} from "./runtime-metrics";

const originalUser = process.env.ALBUM_ADMIN_USER;
const originalPassword = process.env.ALBUM_ADMIN_PASSWORD;
const originalCommit = process.env.RAILWAY_GIT_COMMIT_SHA;
const originalDeployment = process.env.RAILWAY_DEPLOYMENT_ID;

function restoreEnv() {
  for (const [key, value] of [
    ["ALBUM_ADMIN_USER", originalUser],
    ["ALBUM_ADMIN_PASSWORD", originalPassword],
    ["RAILWAY_GIT_COMMIT_SHA", originalCommit],
    ["RAILWAY_DEPLOYMENT_ID", originalDeployment],
  ] as const) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

function credentialsHeader(user = "admin", password = "secret") {
  return `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}`;
}

test("runtime metrics handler returns 503 when admin credentials are missing", async () => {
  restoreEnv();
  delete process.env.ALBUM_ADMIN_USER;
  delete process.env.ALBUM_ADMIN_PASSWORD;

  try {
    const handler = createRuntimeMetricsHandler({ getPoolStats: () => null });
    const response = handler(new Request("http://localhost/api/admin/runtime-metrics/"));

    assert.equal(response.status, 503);
    assert.equal(response.headers.get("cache-control"), "no-store");
  } finally {
    restoreEnv();
  }
});

test("runtime metrics handler returns 401 without valid credentials", async () => {
  restoreEnv();
  process.env.ALBUM_ADMIN_USER = "admin";
  process.env.ALBUM_ADMIN_PASSWORD = "secret";

  try {
    const handler = createRuntimeMetricsHandler({ getPoolStats: () => null });

    for (const header of [null, credentialsHeader("admin", "wrong"), "Bearer nope"]) {
      const headers = header ? { authorization: header } : undefined;
      const response = handler(
        new Request("http://localhost/api/admin/runtime-metrics/", { headers }),
      );

      assert.equal(response.status, 401);
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
  } finally {
    restoreEnv();
  }
});

test("runtime metrics handler returns 200 with memory, pgPool and no-store", async () => {
  restoreEnv();
  process.env.ALBUM_ADMIN_USER = "admin";
  process.env.ALBUM_ADMIN_PASSWORD = "secret";
  process.env.RAILWAY_GIT_COMMIT_SHA = "abc123";
  delete process.env.RAILWAY_DEPLOYMENT_ID;

  try {
    const handler = createRuntimeMetricsHandler({
      getPoolStats: () => ({ totalCount: 2, idleCount: 1, waitingCount: 0 }),
      now: () => new Date("2026-12-28T20:00:00.000Z"),
      uptime: () => 123.4567,
      memoryUsage: () =>
        ({
          rss: 500,
          heapTotal: 200,
          heapUsed: 100,
          external: 10,
          arrayBuffers: 4,
        }) as NodeJS.MemoryUsage,
      nodeVersion: "v22.0.0",
    });

    const response = handler(
      new Request("http://localhost/api/admin/runtime-metrics/", {
        headers: { authorization: credentialsHeader() },
      }),
    );

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();

    assert.deepEqual(body, {
      timestamp: "2026-12-28T20:00:00.000Z",
      uptimeSeconds: 123.457,
      nodeVersion: "v22.0.0",
      commit: "abc123",
      deploymentId: "local",
      memory: {
        rss: 500,
        heapTotal: 200,
        heapUsed: 100,
        external: 10,
        arrayBuffers: 4,
        heapUsedRatio: 0.5,
      },
      pgPool: { totalCount: 2, idleCount: 1, waitingCount: 0 },
    });
    assert.equal(JSON.stringify(body).includes("secret"), false);
    assert.equal(JSON.stringify(body).includes("ALBUM_ADMIN"), false);
  } finally {
    restoreEnv();
  }
});

test("buildRuntimeMetrics tolerates a broken pool stats getter", () => {
  const metrics = buildRuntimeMetrics({
    getPoolStats: () => {
      throw new Error("boom");
    },
    env: {},
    memoryUsage: () =>
      ({
        rss: 1,
        heapTotal: 0,
        heapUsed: 0,
        external: 0,
        arrayBuffers: 0,
      }) as NodeJS.MemoryUsage,
  });

  assert.equal(metrics.pgPool, null);
  assert.equal(metrics.memory.heapUsedRatio, 0);
  assert.equal(metrics.commit, "local");
  assert.equal(metrics.deploymentId, "local");
});
