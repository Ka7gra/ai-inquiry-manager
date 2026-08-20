import { z } from "zod";
import {
  inquiryCategoryCodeSchema,
  inquiryPrioritySchema,
  inquiryStatusSchema,
} from "@/lib/validations/inquiry";
import type { Inquiry } from "@/types/inquiry";

const categoryJoinSchema = z
  .object({
    code: inquiryCategoryCodeSchema,
    label: z.string().min(1),
  })
  .nullable()
  .optional();

export const inquiryRecordSchema = z.object({
  id: z.string().uuid(),
  customer_name: z.string().min(1),
  customer_email: z.string().min(3),
  company_name: z.string().nullable(),
  subject: z.string().min(1),
  body: z.string().min(1),
  status: inquiryStatusSchema,
  category_id: z.string().uuid().nullable(),
  priority: inquiryPrioritySchema.nullable(),
  ai_summary: z.string().nullable(),
  ai_suggested_reply: z.string().nullable(),
  assigned_to: z.string().uuid().nullable(),
  created_at: z.string().min(1),
  updated_at: z.string().min(1),
  inquiry_categories: categoryJoinSchema,
});

export type InquiryRecord = z.infer<typeof inquiryRecordSchema>;

export function mapInquiryRow(value: unknown): Inquiry {
  const row = inquiryRecordSchema.parse(value);

  return {
    id: row.id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    companyName: row.company_name,
    subject: row.subject,
    body: row.body,
    status: row.status,
    category: row.inquiry_categories?.code ?? null,
    priority: row.priority,
    aiSummary: row.ai_summary,
    aiSuggestedReply: row.ai_suggested_reply,
    assignedTo: row.assigned_to,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
