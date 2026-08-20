"use client";

import { useActionState, useEffect, useState } from "react";
import { CategoryLabel, PriorityBadge } from "@/components/ui/badges";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "@/components/ui/styles";
import {
  analyzeInquiryAction,
  type AnalyzeInquiryState,
} from "@/services/ai/actions";
import type { InquiryCategoryCode, InquiryPriority } from "@/types/inquiry";

const initialState: AnalyzeInquiryState = {
  error: null,
  success: null,
};

function CopyReplyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={copyReply}
        className={SECONDARY_BUTTON_CLASS}
      >
        {copied ? "コピー済み" : "返信案をコピー"}
      </button>
      {copied ? (
        <p className="text-sm text-[var(--success)]" role="status">
          コピーしました
        </p>
      ) : null}
    </div>
  );
}

export function AiAnalysisPanel({
  inquiryId,
  aiSummary,
  aiSuggestedReply,
  category,
  priority,
}: {
  inquiryId: string;
  aiSummary: string | null;
  aiSuggestedReply: string | null;
  category: InquiryCategoryCode | null;
  priority: InquiryPriority | null;
}) {
  const [state, action, pending] = useActionState(
    analyzeInquiryAction,
    initialState,
  );
  const hasResult = Boolean(aiSummary || aiSuggestedReply);

  return (
    <Card className="p-5">
      <CardHeader
        title="AIアシスタント"
        description="担当者の判断を支援します。顧客への送信は行いません。"
        action={
          hasResult ? (
            <span className="rounded border border-[var(--border)] px-2 py-0.5 text-xs text-[var(--text-muted)]">
              AI generated
            </span>
          ) : null
        }
      />

      {hasResult ? (
        <dl className="mt-5 space-y-4 text-sm">
          <div>
            <dt className="text-[var(--text-muted)]">要約</dt>
            <dd className="mt-1 whitespace-pre-wrap leading-7">
              {aiSummary ?? "—"}
            </dd>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[var(--text-muted)]">カテゴリ</dt>
              <dd className="mt-2">
                <CategoryLabel category={category} />
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">優先度</dt>
              <dd className="mt-2">
                <PriorityBadge priority={priority} />
              </dd>
            </div>
          </div>
          <div>
            <dt className="text-[var(--text-muted)]">返信案</dt>
            <dd className="mt-1 whitespace-pre-wrap leading-7">
              {aiSuggestedReply ?? "—"}
            </dd>
          </div>
        </dl>
      ) : (
        <EmptyState
          title="まだAI分析は実行されていません"
          description="問い合わせ内容をもとに、要約・カテゴリ・優先度・返信案を生成します。生成結果は担当者が確認してから使います。"
        />
      )}

      <form action={action} className="mt-5 space-y-3">
        <input type="hidden" name="inquiryId" value={inquiryId} />
        <div className="flex flex-wrap items-center gap-3">
          {hasResult && aiSuggestedReply ? (
            <CopyReplyButton text={aiSuggestedReply} />
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className={PRIMARY_BUTTON_CLASS}
          >
            {pending
              ? "AI分析を実行中..."
              : hasResult
                ? "AI分析を再実行"
                : "AI分析を実行"}
          </button>
        </div>
        {state.success ? (
          <p className="text-sm text-[var(--success)]" role="status">
            {state.success}
          </p>
        ) : null}
        {state.error ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {state.error}
          </p>
        ) : null}
      </form>
    </Card>
  );
}
