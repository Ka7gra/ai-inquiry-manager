import type { AIAnalysisErrorCode } from "../../types/ai.ts";

export type InquiryAnalysisModelResult = {
  output: unknown;
  audit: {
    responseId?: string;
    model?: string;
    finishReason?: string | null;
  };
};

export type InquiryAnalysisModel = {
  complete: (input: {
    system: string;
    user: string;
  }) => Promise<InquiryAnalysisModelResult>;
};

export class AnalysisModelError extends Error {
  readonly code: AIAnalysisErrorCode;

  constructor(code: AIAnalysisErrorCode, message: string) {
    super(message);
    this.name = "AnalysisModelError";
    this.code = code;
  }
}
