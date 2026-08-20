import "server-only";

import { AI_LIMITS } from "@/lib/ai/limits";

export const AI_CONFIG = AI_LIMITS;

export function getConfiguredAnalysisModel(): string {
  const configured = process.env.OPENAI_MODEL?.trim();
  return configured && configured.length > 0
    ? configured
    : AI_CONFIG.defaultModel;
}

export function isOpenAIConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}
