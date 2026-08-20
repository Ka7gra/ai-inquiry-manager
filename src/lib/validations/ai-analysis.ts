import { z } from "zod";
import {
  INQUIRY_CATEGORY_CODES,
  inquiryPrioritySchema,
  type InquiryCategoryCode,
} from "@/lib/validations/inquiry";

export const AI_SUMMARY_MIN_LENGTH = 8;
export const AI_SUMMARY_MAX_LENGTH = 400;
export const AI_REPLY_MIN_LENGTH = 20;
export const AI_REPLY_MAX_LENGTH = 4_000;

export function createAIAnalysisSchema(
  allowedCategories: readonly InquiryCategoryCode[] = INQUIRY_CATEGORY_CODES,
) {
  const firstCategory = allowedCategories[0];

  if (!firstCategory) {
    throw new Error("AI analysis requires at least one allowed category.");
  }

  const categorySchema = z.enum([firstCategory, ...allowedCategories.slice(1)]);

  return z.object({
    summary: z
      .string()
      .trim()
      .min(AI_SUMMARY_MIN_LENGTH)
      .max(AI_SUMMARY_MAX_LENGTH),
    category: categorySchema,
    priority: inquiryPrioritySchema,
    suggestedReply: z
      .string()
      .trim()
      .min(AI_REPLY_MIN_LENGTH)
      .max(AI_REPLY_MAX_LENGTH),
  });
}

export const aiAnalysisSchema = createAIAnalysisSchema();

export type AIAnalysis = z.infer<typeof aiAnalysisSchema>;
