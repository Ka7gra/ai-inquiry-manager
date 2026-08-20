import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CategoryLabel, PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { StatusUpdateForm } from "@/features/inquiries/status-update-form";
import { formatDateTime } from "@/lib/format/datetime";
import { getInquiryById } from "@/services/inquiries/inquiry-service";

export const metadata: Metadata = {
  title: "問い合わせ詳細",
};

type InquiryDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InquiryDetailPage({
  params,
}: InquiryDetailPageProps) {
  const { id } = await params;
  const parsedId = z.string().uuid().safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const inquiry = await getInquiryById(parsedId.data);

  if (!inquiry) {
    notFound();
  }

  const hasAiResult = Boolean(inquiry.aiSummary || inquiry.aiSuggestedReply);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[var(--text-muted)]">問い合わせ詳細</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">
          {inquiry.subject}
        </h1>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <div className="space-y-6">
          <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold">顧客情報</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[var(--text-muted)]">氏名</dt>
                <dd className="mt-1">{inquiry.customerName}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">メールアドレス</dt>
                <dd className="mt-1 break-all">{inquiry.customerEmail}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">会社名</dt>
                <dd className="mt-1">{inquiry.companyName ?? "—"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold">問い合わせ内容</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-[var(--text-muted)]">件名</dt>
                <dd className="mt-1">{inquiry.subject}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">本文</dt>
                <dd className="mt-1 whitespace-pre-wrap leading-7">
                  {inquiry.body}
                </dd>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--text-muted)]">受付日時</dt>
                  <dd className="mt-1">{formatDateTime(inquiry.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">更新日時</dt>
                  <dd className="mt-1">{formatDateTime(inquiry.updatedAt)}</dd>
                </div>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold">AI分析</h2>
            {hasAiResult ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-[var(--text-muted)]">要約</dt>
                  <dd className="mt-1 whitespace-pre-wrap">
                    {inquiry.aiSummary ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">返信案</dt>
                  <dd className="mt-1 whitespace-pre-wrap">
                    {inquiry.aiSuggestedReply ?? "—"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-6 text-[var(--text-muted)]">
                AI analysis has not been run yet.
                この問い合わせはまだAI分析されていません。分析機能は Phase 2 で接続します。
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold">分類</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-[var(--text-muted)]">現在のステータス</dt>
                <dd className="mt-2">
                  <StatusBadge status={inquiry.status} />
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">カテゴリ</dt>
                <dd className="mt-2">
                  <CategoryLabel category={inquiry.category} />
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">優先度</dt>
                <dd className="mt-2">
                  <PriorityBadge priority={inquiry.priority} />
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold">ステータス変更</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              変更はサーバ側で検証したうえで保存されます。
            </p>
            <div className="mt-4">
              <StatusUpdateForm
                inquiryId={inquiry.id}
                currentStatus={inquiry.status}
              />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
