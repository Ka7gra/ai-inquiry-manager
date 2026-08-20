import { z } from "zod";

export const INQUIRY_STATUSES = ["NEW", "IN_PROGRESS", "COMPLETED"] as const;
export const INQUIRY_CATEGORY_CODES = [
  "SALES",
  "SUPPORT",
  "BILLING",
  "PARTNERSHIP",
  "OTHER",
] as const;
export const INQUIRY_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export const inquiryStatusSchema = z.enum(INQUIRY_STATUSES);
export const inquiryCategoryCodeSchema = z.enum(INQUIRY_CATEGORY_CODES);
export const inquiryPrioritySchema = z.enum(INQUIRY_PRIORITIES);

export const emailSchema = z.string().trim().email().max(320);

export const inquiryCreateSchema = z.object({
  customerName: z.string().trim().min(1).max(100),
  customerEmail: emailSchema,
  companyName: z.string().trim().max(200).nullable().optional(),
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(10_000),
});

export const inquiryStatusUpdateSchema = z.object({
  inquiryId: z.string().uuid(),
  status: inquiryStatusSchema,
});

export type InquiryStatus = z.infer<typeof inquiryStatusSchema>;
export type InquiryCategoryCode = z.infer<typeof inquiryCategoryCodeSchema>;
export type InquiryPriority = z.infer<typeof inquiryPrioritySchema>;
export type InquiryCreateInput = z.infer<typeof inquiryCreateSchema>;
export type InquiryStatusUpdateInput = z.infer<typeof inquiryStatusUpdateSchema>;
