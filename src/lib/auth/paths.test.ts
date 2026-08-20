import assert from "node:assert/strict";
import { test } from "node:test";
import { sanitizeNextPath } from "./paths.ts";

test("allows an internal inquiry path", () => {
  assert.equal(
    sanitizeNextPath("/inquiries/11111111-1111-4111-8111-111111111111"),
    "/inquiries/11111111-1111-4111-8111-111111111111",
  );
});

test("rejects protocol-relative URLs", () => {
  assert.equal(sanitizeNextPath("//example.com"), "/dashboard");
});

test("rejects absolute URLs", () => {
  assert.equal(sanitizeNextPath("https://example.com"), "/dashboard");
});

test("rejects login as a next path", () => {
  assert.equal(sanitizeNextPath("/login"), "/dashboard");
});
