import {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_STATUS_LABELS,
} from "@/types/inquiry";

export const INQUIRY_TABLE_COLUMNS = [
  { key: "customerName", label: "顧客" },
  { key: "companyName", label: "会社" },
  { key: "subject", label: "件名" },
  { key: "status", label: "ステータス" },
  { key: "category", label: "カテゴリ" },
  { key: "priority", label: "優先度" },
  { key: "createdAt", label: "受付日時" },
] as const;

export {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_STATUS_LABELS,
};
