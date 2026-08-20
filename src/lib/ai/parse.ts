import "server-only";

import { ZodError } from "zod";
import {
  createAIAnalysisSchema,
  type AIAnalysis,
} from "@/lib/validations/ai-analysis";
import type { InquiryCategoryCode } from "@/lib/validations/inquiry";
import type { Result } from "@/types/result";
import type { AIAnalysisError } from "@/types/ai";

function issueMessages(error: ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "root";
    return `${path}: ${issue.message}`;
  });
}

export function parseAIAnalysisOutput(
  value: unknown,
  allowedCategories?: readonly InquiryCategoryCode[],
): Result<AIAnalysis, AIAnalysisError> {
  const schema = createAIAnalysisSchema(allowedCategories);
  const parsed = schema.safeParse(value);

  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "AI output did not match the expected schema.",
        issues: issueMessages(parsed.error),
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export function parseAIAnalysisJson(
  raw: string,
  allowedCategories?: readonly InquiryCategoryCode[],
): Result<AIAnalysis, AIAnalysisError> {
  let value: unknown;

  try {
    value = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: {
        code: "INVALID_JSON",
        message: "AI response was not valid JSON.",
      },
    };
  }

  return parseAIAnalysisOutput(value, allowedCategories);
}
