import assert from "node:assert/strict";
import { test } from "node:test";
import { AI_LIMITS } from "../ai/limits.ts";
import {
  analyzeInquiryActionSchema,
  analyzeInquiryContentSchema,
} from "./ai-request.ts";

test("accepts valid inquiry content for AI analysis", () => {
  const parsed = analyzeInquiryContentSchema.safeParse({
    subject: "ログインできません",
    body: "管理画面に入れないため確認してほしいです。",
    companyName: "Example株式会社",
  });

  assert.equal(parsed.success, true);
});

test("rejects empty inquiry content", () => {
  const parsed = analyzeInquiryContentSchema.safeParse({
    subject: "   ",
    body: "",
  });

  assert.equal(parsed.success, false);
});

test("rejects oversized inquiry bodies", () => {
  const parsed = analyzeInquiryContentSchema.safeParse({
    subject: "長文",
    body: "あ".repeat(AI_LIMITS.maxBodyChars + 1),
  });

  assert.equal(parsed.success, false);
});

test("accepts a valid analysis action inquiry id", () => {
  const parsed = analyzeInquiryActionSchema.safeParse({
    inquiryId: "11111111-1111-4111-8111-111111111111",
  });

  assert.equal(parsed.success, true);
});

test("rejects a non-uuid inquiry id for the server action", () => {
  const parsed = analyzeInquiryActionSchema.safeParse({
    inquiryId: "not-a-uuid",
  });

  assert.equal(parsed.success, false);
});
