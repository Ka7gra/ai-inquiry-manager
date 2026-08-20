"use client";

export default function ConsoleError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <section className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
      <h1 className="text-lg font-semibold">データを表示できません</h1>
      <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
        問い合わせデータの取得に失敗しました。接続を確認のうえ、再試行してください。
      </p>
      {error.digest ? (
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          エラーID: {error.digest}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => retry()}
        className="mt-4 rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:bg-[#173a5a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        再試行
      </button>
    </section>
  );
}
