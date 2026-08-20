import type { AIAnalysis } from "@/lib/validations/ai-analysis";
import type { InquiryCategoryCode } from "@/lib/validations/inquiry";

export type { AIAnalysis };

export type AnalyzeInquiryInput = {
  subject: string;
  body: string;
  customerName?: string;
  companyName?: string | null;
  allowedCategories?: readonly InquiryCategoryCode[];
};

export type AIAnalysisErrorCode =
  | "INVALID_JSON"
  | "VALIDATION_FAILED"
  | "MODEL_ERROR"
  | "TIMEOUT"
  | "NOT_IMPLEMENTED";

export type AIAnalysisError = {
  code: AIAnalysisErrorCode;
  message: string;
  issues?: string[];
};

export const AI_PROMPT_VERSION = "v1";
