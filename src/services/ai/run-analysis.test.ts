import assert from "node:assert/strict";
import { test } from "node:test";
import { AnalysisModelError } from "../../lib/ai/model.ts";
import { AI_LIMITS } from "../../lib/ai/limits.ts";
import { runInquiryAnalysis } from "./run-analysis.ts";

const validOutput = {
  summary: "導入時期と見積の確認を求めている。",
  category: "SALES",
  priority: "HIGH",
  suggestedReply:
    "お問い合わせありがとうございます。導入時期とお見積りについては担当者が確認のうえご案内いたします。",
};

test("returns validated analysis from a mocked model", async () => {
  const result = await runInquiryAnalysis(
    {
      subject: "導入の相談",
      body: "来四半期の導入可否と概算費用を知りたいです。",
    },
    {
      complete: async () => ({
        output: validOutput,
        audit: { model: "mock-model" },
      }),
    },
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.analysis.category, "SALES");
    assert.equal(result.data.audit.model, "mock-model");
  }
});

test("rejects mocked output with an invalid category", async () => {
  const result = await runInquiryAnalysis(
    {
      subject: "導入の相談",
      body: "来四半期の導入可否と概算費用を知りたいです。",
    },
    {
      complete: async () => ({
        output: { ...validOutput, category: "HACKING" },
        audit: { model: "mock-model" },
      }),
    },
  );

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.error.code, "VALIDATION_FAILED");
  }
});

test("maps model timeout errors", async () => {
  const result = await runInquiryAnalysis(
    {
      subject: "導入の相談",
      body: "来四半期の導入可否と概算費用を知りたいです。",
    },
    {
      complete: async () => {
        throw new AnalysisModelError("TIMEOUT", "timed out");
      },
    },
  );

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.error.code, "TIMEOUT");
  }
});

test("does not call the model for empty input", async () => {
  let called = false;
  const result = await runInquiryAnalysis(
    { subject: "", body: "" },
    {
      complete: async () => {
        called = true;
        return { output: validOutput, audit: {} };
      },
    },
  );

  assert.equal(called, false);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.error.code, "INVALID_INPUT");
  }
});

test("does not call the model for oversized input", async () => {
  let called = false;
  const result = await runInquiryAnalysis(
    {
      subject: "長文",
      body: "あ".repeat(AI_LIMITS.maxBodyChars + 1),
    },
    {
      complete: async () => {
        called = true;
        return { output: validOutput, audit: {} };
      },
    },
  );

  assert.equal(called, false);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.error.code, "INVALID_INPUT");
  }
});
