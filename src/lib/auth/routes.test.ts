import assert from "node:assert/strict";
import { test } from "node:test";
import { isAuthenticatedRoute, isLoginRoute } from "./routes.ts";

test("protects console routes and nested inquiry pages", () => {
  assert.equal(isAuthenticatedRoute("/dashboard"), true);
  assert.equal(isAuthenticatedRoute("/inquiries"), true);
  assert.equal(isAuthenticatedRoute("/inquiries/abc"), true);
  assert.equal(isAuthenticatedRoute("/settings"), true);
});

test("does not protect public routes", () => {
  assert.equal(isAuthenticatedRoute("/"), false);
  assert.equal(isAuthenticatedRoute("/login"), false);
  assert.equal(isLoginRoute("/login"), true);
});

test("does not treat similar prefixes as protected", () => {
  assert.equal(isAuthenticatedRoute("/dashboarding"), false);
});
