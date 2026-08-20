import type { Metadata } from "next";
import { InquiryTable } from "@/features/inquiries/inquiry-table";
import { listInquiries } from "@/services/inquiries/inquiry-service";

export const metadata: Metadata = {
  title: "問い合わせ",
};

export default async function InquiriesPage() {
  const inquiries = await listInquiries();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">問い合わせ</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            受付済みの問い合わせを確認し、詳細からステータスを更新します。
          </p>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          {inquiries.length}件
        </p>
      </div>

      {inquiries.length === 0 ? (
        <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8">
          <h2 className="text-sm font-semibold">問い合わせはまだありません</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
            Supabase で `supabase/seed.sql` を実行すると、架空のデモデータが表示されます。
          </p>
        </section>
      ) : (
        <InquiryTable inquiries={inquiries} />
      )}
    </div>
  );
}
