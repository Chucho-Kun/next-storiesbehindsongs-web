import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_CONNECTION_TIMEOUT_MS,
  DEFAULT_IDLE_TIMEOUT_MS,
  DEFAULT_POOL_MAX,
  buildPoolConfig,
} from "./pool-config";

const url = "postgresql://user:pass@localhost:5432/test";

test("buildPoolConfig applies the SPEC 38 defaults", () => {
  assert.deepEqual(buildPoolConfig(url, {}), {
    connectionString: url,
    max: DEFAULT_POOL_MAX,
    idleTimeoutMillis: DEFAULT_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: DEFAULT_CONNECTION_TIMEOUT_MS,
  });
  assert.equal(DEFAULT_POOL_MAX, 5);
  assert.equal(DEFAULT_IDLE_TIMEOUT_MS, 10_000);
  assert.equal(DEFAULT_CONNECTION_TIMEOUT_MS, 10_000);
});

test("buildPoolConfig accepts validated env overrides", () => {
  assert.deepEqual(
    buildPoolConfig(url, {
      DB_POOL_MAX: "8",
      DB_POOL_IDLE_TIMEOUT_MS: "30000",
      DB_POOL_CONNECTION_TIMEOUT_MS: "15000",
    }),
    {
      connectionString: url,
      max: 8,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    },
  );
});

test("buildPoolConfig ignores invalid or out-of-range overrides", () => {
  const invalid = [
    { DB_POOL_MAX: "0" },
    { DB_POOL_MAX: "51" },
    { DB_POOL_MAX: "abc" },
    { DB_POOL_MAX: "2.5" },
    { DB_POOL_IDLE_TIMEOUT_MS: "999" },
    { DB_POOL_IDLE_TIMEOUT_MS: "-5" },
    { DB_POOL_CONNECTION_TIMEOUT_MS: "9999999" },
    { DB_POOL_CONNECTION_TIMEOUT_MS: "10s" },
  ];

  for (const env of invalid) {
    const config = buildPoolConfig(url, env);
    assert.equal(config.max, DEFAULT_POOL_MAX, JSON.stringify(env));
    assert.equal(config.idleTimeoutMillis, DEFAULT_IDLE_TIMEOUT_MS, JSON.stringify(env));
    assert.equal(
      config.connectionTimeoutMillis,
      DEFAULT_CONNECTION_TIMEOUT_MS,
      JSON.stringify(env),
    );
  }
});
