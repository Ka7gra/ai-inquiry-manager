import {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_STATUS_LABELS,
  type InquiryCategoryCode,
  type InquiryPriority,
  type InquiryStatus,
} from "@/types/inquiry";

const statusClassName: Record<InquiryStatus, string> = {
  NEW: "bg-slate-100 text-slate-800",
  IN_PROGRESS: "bg-sky-50 text-sky-900",
  COMPLETED: "bg-emerald-50 text-emerald-900",
};

const priorityClassName: Record<InquiryPriority, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-amber-50 text-amber-950",
  HIGH: "bg-orange-50 text-orange-950",
  URGENT: "bg-red-50 text-red-900",
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${statusClassName[status]}`}
    >
      <span>{INQUIRY_STATUS_LABELS[status]}</span>
      <span className="font-normal text-[0.7rem] opacity-70">{status}</span>
    </span>
  );
}

export function PriorityBadge({
  priority,
}: {
  priority: InquiryPriority | null;
}) {
  if (!priority) {
    return <span className="text-sm text-[var(--text-muted)]">未設定</span>;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${priorityClassName[priority]}`}
    >
      <span>{INQUIRY_PRIORITY_LABELS[priority]}</span>
      <span className="font-normal text-[0.7rem] opacity-70">{priority}</span>
    </span>
  );
}

export function CategoryLabel({
  category,
}: {
  category: InquiryCategoryCode | null;
}) {
  if (!category) {
    return <span className="text-sm text-[var(--text-muted)]">未分類</span>;
  }

  return (
    <span className="text-sm">
      {INQUIRY_CATEGORY_LABELS[category]}
      <span className="ml-1 text-xs text-[var(--text-muted)]">{category}</span>
    </span>
  );
}
