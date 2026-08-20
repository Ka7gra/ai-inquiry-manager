import type {
  InquiryCategoryCode,
  InquiryPriority,
  InquiryStatus,
} from "@/lib/validations/inquiry";

export type ProfileRole = "agent" | "admin";

export type ProfileRow = {
  id: string;
  display_name: string | null;
  role: ProfileRole;
  created_at: string;
  updated_at: string;
};

export type InquiryCategoryRow = {
  id: string;
  code: InquiryCategoryCode;
  label: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type InquiryRow = {
  id: string;
  customer_name: string;
  customer_email: string;
  company_name: string | null;
  subject: string;
  body: string;
  status: InquiryStatus;
  category_id: string | null;
  priority: InquiryPriority | null;
  ai_summary: string | null;
  ai_suggested_reply: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
};

export type AIAnalysisRunStatus =
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "INVALID";

export type AIAnalysisRunRow = {
  id: string;
  inquiry_id: string;
  model: string;
  prompt_version: string;
  status: AIAnalysisRunStatus;
  raw_response: unknown | null;
  parsed_result: unknown | null;
  error_message: string | null;
  created_by: string | null;
  created_at: string;
};
