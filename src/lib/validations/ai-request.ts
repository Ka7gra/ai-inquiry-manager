import { z } from "zod";
import { AI_LIMITS } from "../ai/limits.ts";

export const analyzeInquiryContentSchema = z.object({
  subject: z.string().trim().min(1).max(AI_LIMITS.maxSubjectChars),
  body: z.string().trim().min(1).max(AI_LIMITS.maxBodyChars),
  companyName: z
    .string()
    .trim()
    .max(AI_LIMITS.maxCompanyChars)
    .nullable()
    .optional(),
});

export const analyzeInquiryActionSchema = z.object({
  inquiryId: z.string().uuid(),
});

export type AnalyzeInquiryContent = z.infer<typeof analyzeInquiryContentSchema>;
