"use client";

import { ErrorPanel } from "@/components/ui/error-panel";

export default function ConsoleError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorPanel
      title="データを表示できません"
      description="問い合わせデータの取得に失敗しました。時間をおいて再試行してください。"
      onRetry={() => retry()}
    />
  );
}
