import assert from "node:assert/strict";
import { test } from "node:test";
import { isUniqueViolation } from "./db-errors";

test("detects a unique violation at the top level", () => {
  const error = Object.assign(new Error("duplicate key"), { code: "23505" });
  assert.equal(isUniqueViolation(error), true);
});

test("detects a unique violation wrapped by Drizzle", () => {
  // drizzle-orm wraps driver errors in DrizzleQueryError and only keeps the
  // original error in `cause`, so the top-level `code` is undefined.
  const driverError = Object.assign(new Error("duplicate key"), { code: "23505" });
  const wrapped = Object.assign(new Error("Failed query"), { cause: driverError });
  assert.equal(isUniqueViolation(wrapped), true);
});

test("ignores unrelated errors and invalid values", () => {
  assert.equal(isUniqueViolation(Object.assign(new Error("x"), { code: "23503" })), false);
  assert.equal(isUniqueViolation(new Error("x")), false);
  assert.equal(isUniqueViolation(null), false);
  assert.equal(isUniqueViolation("23505"), false);
});
