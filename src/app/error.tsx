"use client";

import { ErrorPanel } from "@/components/ui/error-panel";

export default function RootError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="flex min-h-full items-center justify-center bg-[var(--background)] px-6">
      <ErrorPanel
        title="画面を表示できません"
        description="一時的なエラーが発生しました。時間をおいて再試行してください。"
        onRetry={() => retry()}
        href="/"
        hrefLabel="トップへ戻る"
      />
    </div>
  );
}
