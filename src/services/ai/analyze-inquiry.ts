import "server-only";

import { createOpenAIInquiryModel } from "@/lib/ai/openai-provider";
import {
  parseAIAnalysisJson,
  parseAIAnalysisOutput,
} from "@/lib/ai/parse";
import { buildAnalyzeInquiryPrompt } from "@/lib/ai/prompt";
import { runInquiryAnalysis } from "@/services/ai/run-analysis";
import type { AnalyzeInquiryInput } from "@/types/ai";
import type { AnalyzeInquiryResult } from "@/services/ai/run-analysis";

export type { AnalyzeInquiryResult };

/**
 * Server-side AI analysis entry point.
 *
 * 1. Validate subject / body / optional company name
 * 2. Build a prompt that treats the inquiry as untrusted content
 * 3. Call OpenAI Structured Outputs from the server only
 * 4. Re-validate with application Zod before returning
 *
 * Persistence and UI stay outside this function.
 */
export async function analyzeInquiry(
  input: AnalyzeInquiryInput,
): Promise<AnalyzeInquiryResult> {
  return runInquiryAnalysis(input, createOpenAIInquiryModel());
}

export { buildAnalyzeInquiryPrompt, parseAIAnalysisJson, parseAIAnalysisOutput };
