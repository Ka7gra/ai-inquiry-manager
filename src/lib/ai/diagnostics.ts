import "server-only";

import { APIError } from "openai";
import type { AIAnalysisErrorCode } from "@/types/ai";

type AiDiagnostic = {
  source: "ai-analysis";
  stage: string;
  code?: AIAnalysisErrorCode | string;
  httpStatus?: number | null;
  openaiType?: string | null;
  openaiCode?: string | null;
  requestId?: string | null;
  errorName?: string;
};

export function logAiDiagnostic(event: Omit<AiDiagnostic, "source">): void {
  const diagnostic: AiDiagnostic = {
    source: "ai-analysis",
    ...event,
  };

  console.error(`[ai-analysis] ${JSON.stringify(diagnostic)}`);
}

export function logOpenAIFailure(stage: string, error: unknown): void {
  if (error instanceof APIError) {
    logAiDiagnostic({
      stage,
      httpStatus: error.status ?? null,
      openaiType: error.type ?? null,
      openaiCode: error.code ?? null,
      requestId: error.requestID ?? null,
      errorName: error.name,
    });
    return;
  }

  if (error instanceof Error) {
    logAiDiagnostic({
      stage,
      errorName: error.name,
    });
    return;
  }

  logAiDiagnostic({ stage, errorName: "unknown" });
}
