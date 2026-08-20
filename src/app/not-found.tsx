import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-[var(--background)] px-6">
      <h1 className="text-lg font-semibold">ページが見つかりません</h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">
        URLをご確認のうえ、もう一度お試しください。
      </p>
      <Link
        href="/"
        className="mt-6 text-sm text-[var(--accent)] hover:underline"
      >
        トップへ戻る
      </Link>
    </div>
  );
}
