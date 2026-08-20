import "server-only";

import {
  parseAIAnalysisJson,
  parseAIAnalysisOutput,
} from "@/lib/ai/parse";
import { buildAnalyzeInquiryPrompt } from "@/lib/ai/prompt";
import type { AIAnalysis } from "@/lib/validations/ai-analysis";
import type {
  AIAnalysisError,
  AnalyzeInquiryInput,
} from "@/types/ai";
import type { Result } from "@/types/result";

export type AnalyzeInquiryResult = Result<AIAnalysis, AIAnalysisError>;

/**
 * Server-side AI analysis entry point.
 *
 * Phase 1 will:
 * 1. Validate `input`
 * 2. Build the prompt with `buildAnalyzeInquiryPrompt`
 * 3. Call OpenAI from this module only (never from the browser)
 * 4. Parse JSON and validate with Zod before persisting
 */
export async function analyzeInquiry(
  input: AnalyzeInquiryInput,
): Promise<AnalyzeInquiryResult> {
  void input;
  return {
    ok: false,
    error: {
      code: "NOT_IMPLEMENTED",
      message: "OpenAI analysis is scheduled for Phase 1.",
    },
  };
}

export { buildAnalyzeInquiryPrompt, parseAIAnalysisJson, parseAIAnalysisOutput };
