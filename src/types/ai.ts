import type { AIAnalysis } from "@/lib/validations/ai-analysis";
import type { InquiryCategoryCode } from "@/lib/validations/inquiry";

export type { AIAnalysis };

export type AnalyzeInquiryInput = {
  subject: string;
  body: string;
  companyName?: string | null;
  allowedCategories?: readonly InquiryCategoryCode[];
};

export type AIAnalysisErrorCode =
  | "INVALID_INPUT"
  | "INVALID_JSON"
  | "VALIDATION_FAILED"
  | "MODEL_ERROR"
  | "TIMEOUT"
  | "RATE_LIMIT"
  | "QUOTA"
  | "CONFIGURATION_ERROR"
  | "DATABASE_ERROR"
  | "IN_PROGRESS";

export type AIAnalysisError = {
  code: AIAnalysisErrorCode;
  message: string;
  issues?: string[];
};

export const AI_PROMPT_VERSION = "v2";

export const AI_USER_ERROR_MESSAGE =
  "AI分析に失敗しました。時間をおいて再度お試しください。";

export const AI_IN_PROGRESS_MESSAGE =
  "AI分析を実行中です。完了するまでお待ちください。";
