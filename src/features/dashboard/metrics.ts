import type { InquiryStatus } from "@/lib/validations/inquiry";

export type DashboardMetricKey =
  | "total"
  | "new"
  | "inProgress"
  | "completed"
  | "highPriority";

export type DashboardMetricDefinition = {
  key: DashboardMetricKey;
  label: string;
  status?: InquiryStatus;
};

export const DASHBOARD_METRIC_DEFINITIONS: DashboardMetricDefinition[] = [
  { key: "total", label: "総問い合わせ数" },
  { key: "new", label: "未対応", status: "NEW" },
  { key: "inProgress", label: "対応中", status: "IN_PROGRESS" },
  { key: "completed", label: "完了", status: "COMPLETED" },
  { key: "highPriority", label: "高 / 緊急" },
];
