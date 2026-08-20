"use client";

import { useActionState, useEffect, useState } from "react";
import { CategoryLabel, PriorityBadge } from "@/components/ui/badges";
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
        className="rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        返信案をコピー
      </button>
      {copied ? (
        <p className="text-sm text-emerald-800" role="status">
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
    <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold">AI分析</h2>
        {hasResult ? (
          <span className="rounded border border-[var(--border)] px-2 py-0.5 text-xs text-[var(--text-muted)]">
            AI generated
          </span>
        ) : null}
      </div>

      {hasResult ? (
        <dl className="mt-4 space-y-4 text-sm">
          <div>
            <dt className="text-[var(--text-muted)]">要約</dt>
            <dd className="mt-1 whitespace-pre-wrap leading-7">
              {aiSummary ?? "—"}
            </dd>
          </div>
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
          <div>
            <dt className="text-[var(--text-muted)]">返信案</dt>
            <dd className="mt-1 whitespace-pre-wrap leading-7">
              {aiSuggestedReply ?? "—"}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-4 text-sm leading-6 text-[var(--text-muted)]">
          AI分析はまだ実行されていません。
        </p>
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
            className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:bg-[#173a5a] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {pending
              ? "AI分析を実行中..."
              : hasResult
                ? "AI分析を再実行"
                : "AI分析を実行"}
          </button>
        </div>
        <p className="text-xs leading-5 text-[var(--text-muted)]">
          返信案は担当者が確認・編集してから使います。この画面から顧客へ自動送信することはありません。
        </p>
        {state.success ? (
          <p className="text-sm text-emerald-800" role="status">
            {state.success}
          </p>
        ) : null}
        {state.error ? (
          <p className="text-sm text-red-800" role="alert">
            {state.error}
          </p>
        ) : null}
      </form>
    </section>
  );
}
