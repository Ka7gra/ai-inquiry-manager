import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CategoryLabel, PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { Card, CardHeader } from "@/components/ui/card";
import { AiAnalysisPanel } from "@/features/inquiries/ai-analysis-panel";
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

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight">
              {inquiry.subject}
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              受付 {formatDateTime(inquiry.createdAt)}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              更新 {formatDateTime(inquiry.updatedAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={inquiry.status} />
            <PriorityBadge priority={inquiry.priority} />
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <div className="space-y-6">
          <Card className="p-5">
            <CardHeader title="顧客" />
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[var(--text-muted)]">氏名</dt>
                <dd className="mt-1">{inquiry.customerName}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">会社</dt>
                <dd className="mt-1">{inquiry.companyName ?? "—"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[var(--text-muted)]">メールアドレス</dt>
                <dd className="mt-1 break-all">{inquiry.customerEmail}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <CardHeader title="問い合わせ内容" />
            <div className="mt-4 text-sm leading-7 whitespace-pre-wrap">
              {inquiry.body}
            </div>
          </Card>

          <AiAnalysisPanel
            inquiryId={inquiry.id}
            aiSummary={inquiry.aiSummary}
            aiSuggestedReply={inquiry.aiSuggestedReply}
            category={inquiry.category}
            priority={inquiry.priority}
          />
        </div>

        <aside className="space-y-6">
          <Card className="p-5">
            <CardHeader title="分類" />
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-[var(--text-muted)]">カテゴリ</dt>
                <dd className="mt-2">
                  <CategoryLabel category={inquiry.category} />
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">ステータス</dt>
                <dd className="mt-2">
                  <StatusBadge status={inquiry.status} />
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">優先度</dt>
                <dd className="mt-2">
                  <PriorityBadge priority={inquiry.priority} />
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <CardHeader
              title="ステータス変更"
              description="変更はサーバ側で検証してから保存します。"
            />
            <div className="mt-4">
              <StatusUpdateForm
                inquiryId={inquiry.id}
                currentStatus={inquiry.status}
              />
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
