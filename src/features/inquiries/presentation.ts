import {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_STATUS_LABELS,
} from "@/types/inquiry";

export const INQUIRY_TABLE_COLUMNS = [
  { key: "createdAt", label: "受付日時" },
  { key: "customerName", label: "氏名" },
  { key: "companyName", label: "会社名" },
  { key: "subject", label: "件名" },
  { key: "status", label: "ステータス" },
  { key: "category", label: "カテゴリ" },
  { key: "priority", label: "優先度" },
] as const;

export {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_STATUS_LABELS,
};
