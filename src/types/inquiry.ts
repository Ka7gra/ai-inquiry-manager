import type {
  InquiryCategoryCode,
  InquiryCreateInput,
  InquiryPriority,
  InquiryStatus,
} from "@/lib/validations/inquiry";
import type { AIAnalysis } from "@/lib/validations/ai-analysis";

export {
  INQUIRY_CATEGORY_CODES,
  INQUIRY_PRIORITIES,
  INQUIRY_STATUSES,
} from "@/lib/validations/inquiry";

export type {
  InquiryCategoryCode,
  InquiryCreateInput,
  InquiryPriority,
  InquiryStatus,
};

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "未対応",
  IN_PROGRESS: "対応中",
  COMPLETED: "完了",
};

export const INQUIRY_CATEGORY_LABELS: Record<InquiryCategoryCode, string> = {
  SALES: "営業",
  SUPPORT: "サポート",
  BILLING: "請求",
  PARTNERSHIP: "提携",
  OTHER: "その他",
};

export const INQUIRY_PRIORITY_LABELS: Record<InquiryPriority, string> = {
  LOW: "低",
  MEDIUM: "中",
  HIGH: "高",
  URGENT: "緊急",
};

export type Inquiry = {
  id: string;
  customerName: string;
  customerEmail: string;
  companyName: string | null;
  subject: string;
  body: string;
  status: InquiryStatus;
  category: InquiryCategoryCode | null;
  priority: InquiryPriority | null;
  aiSummary: string | null;
  aiSuggestedReply: string | null;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InquiryWithAnalysis = Inquiry & {
  latestAnalysis: AIAnalysis | null;
};
