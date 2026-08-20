export const AI_LIMITS = {
  defaultModel: "gpt-4o-mini",
  timeoutMs: 25_000,
  maxOutputTokens: 700,
  maxSubjectChars: 200,
  maxBodyChars: 4_000,
  maxCompanyChars: 200,
  pendingWindowMs: 45_000,
} as const;
