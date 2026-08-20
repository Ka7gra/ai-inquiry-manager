import Link from "next/link";
import { CategoryLabel, PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { formatDateTime } from "@/lib/format/datetime";
import { INQUIRY_TABLE_COLUMNS } from "@/features/inquiries/presentation";
import type { Inquiry } from "@/types/inquiry";

export function InquiryTable({ inquiries }: { inquiries: Inquiry[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)]">
      <table className="min-w-full text-left text-sm">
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
          {inquiries.map((inquiry) => (
            <tr
              key={inquiry.id}
              className="border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--background)]"
            >
              <td className="whitespace-nowrap px-4 py-3 text-[var(--text-muted)]">
                {formatDateTime(inquiry.createdAt)}
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/inquiries/${inquiry.id}`}
                  className="font-medium text-[var(--accent)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {inquiry.customerName}
                </Link>
              </td>
              <td className="px-4 py-3 text-[var(--text-muted)]">
                {inquiry.companyName ?? "—"}
              </td>
              <td className="max-w-xs truncate px-4 py-3">
                <Link
                  href={`/inquiries/${inquiry.id}`}
                  className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {inquiry.subject}
                </Link>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={inquiry.status} />
              </td>
              <td className="px-4 py-3">
                <CategoryLabel category={inquiry.category} />
              </td>
              <td className="px-4 py-3">
                <PriorityBadge priority={inquiry.priority} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
