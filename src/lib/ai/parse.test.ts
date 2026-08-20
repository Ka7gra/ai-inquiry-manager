import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAIAnalysisJson, parseAIAnalysisOutput } from "./parse.ts";

const validOutput = {
  summary: "請求書の再発行を希望している。",
  category: "BILLING",
  priority: "MEDIUM",
  suggestedReply:
    "お問い合わせありがとうございます。請求書の再発行可否については担当者が確認のうえご案内します。",
};

test("accepts valid AI output", () => {
  const parsed = parseAIAnalysisOutput(validOutput);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.category, "BILLING");
    assert.equal(parsed.data.priority, "MEDIUM");
  }
});

test("rejects an unknown category", () => {
  const parsed = parseAIAnalysisOutput({
    ...validOutput,
    category: "HACKING",
  });
  assert.equal(parsed.ok, false);
  if (!parsed.ok) {
    assert.equal(parsed.error.code, "VALIDATION_FAILED");
  }
});

test("rejects an unknown priority", () => {
  const parsed = parseAIAnalysisOutput({
    ...validOutput,
    priority: "CRITICAL",
  });
  assert.equal(parsed.ok, false);
  if (!parsed.ok) {
    assert.equal(parsed.error.code, "VALIDATION_FAILED");
  }
});

test("rejects malformed JSON", () => {
  const parsed = parseAIAnalysisJson("{not json");
  assert.equal(parsed.ok, false);
  if (!parsed.ok) {
    assert.equal(parsed.error.code, "INVALID_JSON");
  }
});
