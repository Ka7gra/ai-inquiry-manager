import "server-only";

import {
  INQUIRY_CATEGORY_CODES,
  INQUIRY_CATEGORY_LABELS,
  type Inquiry,
  type InquiryCategoryCode,
} from "@/types/inquiry";
import type { DashboardMetricKey } from "@/features/dashboard/metrics";
import { listInquiries } from "@/services/inquiries/inquiry-service";

export type CategoryBreakdownItem = {
  code: InquiryCategoryCode | "UNASSIGNED";
  label: string;
  count: number;
};

export type DashboardData = {
  metrics: Record<DashboardMetricKey, number>;
  recent: Inquiry[];
  categories: CategoryBreakdownItem[];
};

export async function getDashboardData(): Promise<DashboardData> {
  const inquiries = await listInquiries();

  const metrics: Record<DashboardMetricKey, number> = {
    total: inquiries.length,
    new: inquiries.filter((inquiry) => inquiry.status === "NEW").length,
    inProgress: inquiries.filter((inquiry) => inquiry.status === "IN_PROGRESS")
      .length,
    completed: inquiries.filter((inquiry) => inquiry.status === "COMPLETED")
      .length,
    highPriority: inquiries.filter(
      (inquiry) => inquiry.priority === "HIGH" || inquiry.priority === "URGENT",
    ).length,
  };

  const counts = new Map<InquiryCategoryCode | "UNASSIGNED", number>();

  for (const code of INQUIRY_CATEGORY_CODES) {
    counts.set(code, 0);
  }

  counts.set("UNASSIGNED", 0);

  for (const inquiry of inquiries) {
    const key = inquiry.category ?? "UNASSIGNED";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const categories: CategoryBreakdownItem[] = [
    ...INQUIRY_CATEGORY_CODES.map((code) => ({
      code,
      label: INQUIRY_CATEGORY_LABELS[code],
      count: counts.get(code) ?? 0,
    })),
    {
      code: "UNASSIGNED" as const,
      label: "未分類",
      count: counts.get("UNASSIGNED") ?? 0,
    },
  ].filter((item) => item.code !== "UNASSIGNED" || item.count > 0);

  return {
    metrics,
    recent: inquiries.slice(0, 5),
    categories,
  };
}
