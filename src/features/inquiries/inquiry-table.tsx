"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryLabel, PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FOCUS_RING } from "@/components/ui/styles";
import { formatDateTime } from "@/lib/format/datetime";
import { INQUIRY_TABLE_COLUMNS } from "@/features/inquiries/presentation";
import {
  INQUIRY_PRIORITIES,
  INQUIRY_PRIORITY_LABELS,
  INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
  type Inquiry,
  type InquiryPriority,
  type InquiryStatus,
} from "@/types/inquiry";

const inputClass = `w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm ${FOCUS_RING}`;

export function InquiryTable({ inquiries }: { inquiries: Inquiry[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"ALL" | InquiryStatus>("ALL");
  const [priority, setPriority] = useState<"ALL" | InquiryPriority>("ALL");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return inquiries.filter((inquiry) => {
      const matchesQuery =
        normalized.length === 0 ||
        [
          inquiry.customerName,
          inquiry.companyName ?? "",
          inquiry.subject,
          inquiry.customerEmail,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      const matchesStatus = status === "ALL" || inquiry.status === status;
      const matchesPriority =
        priority === "ALL" || inquiry.priority === priority;

      return matchesQuery && matchesStatus && matchesPriority;
    });
  }, [inquiries, query, status, priority]);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-end gap-3 border-b border-[var(--border)] px-4 py-4">
        <label className="min-w-56 flex-1 text-sm">
          <span className="mb-1 block text-[var(--text-muted)]">検索</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="顧客・会社・件名"
            className={inputClass}
          />
        </label>
        <label className="w-40 text-sm">
          <span className="mb-1 block text-[var(--text-muted)]">ステータス</span>
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "ALL" | InquiryStatus)
            }
            className={inputClass}
          >
            <option value="ALL">すべて</option>
            {INQUIRY_STATUSES.map((value) => (
              <option key={value} value={value}>
                {INQUIRY_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <label className="w-40 text-sm">
          <span className="mb-1 block text-[var(--text-muted)]">優先度</span>
          <select
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as "ALL" | InquiryPriority)
            }
            className={inputClass}
          >
            <option value="ALL">すべて</option>
            {INQUIRY_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {INQUIRY_PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <p className="ml-auto text-sm text-[var(--text-muted)]">
          {filtered.length} / {inquiries.length}件
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="px-4">
          <EmptyState
            title="条件に一致する問い合わせはありません"
            description="検索語や絞り込みを変更すると、該当する案件が表示されます。"
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-[64rem] w-full text-left text-sm">
            <caption className="sr-only">問い合わせ一覧</caption>
            <thead className="border-b border-[var(--border)] bg-[var(--background)]">
              <tr>
                {INQUIRY_TABLE_COLUMNS.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-medium text-[var(--text-muted)]"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((inquiry) => (
                <tr
                  key={inquiry.id}
                  className="border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--background)]"
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    <Link
                      href={`/inquiries/${inquiry.id}`}
                      className={`font-medium hover:underline ${FOCUS_RING} rounded`}
                    >
                      {inquiry.customerName}
                    </Link>
                  </td>
                  <td className="max-w-[10rem] truncate px-4 py-3 text-[var(--text-muted)]">
                    {inquiry.companyName ?? "—"}
                  </td>
                  <td className="max-w-sm px-4 py-3">
                    <Link
                      href={`/inquiries/${inquiry.id}`}
                      title={inquiry.subject}
                      className={`block truncate hover:underline ${FOCUS_RING} rounded`}
                    >
                      {inquiry.subject}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <StatusBadge status={inquiry.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <CategoryLabel category={inquiry.category} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <PriorityBadge priority={inquiry.priority} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[var(--text-muted)]">
                    {formatDateTime(inquiry.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
