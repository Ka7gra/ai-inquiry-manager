import Link from "next/link";

export default function InquiryNotFound() {
  return (
    <section className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
      <h1 className="text-lg font-semibold">問い合わせが見つかりません</h1>
      <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
        指定された問い合わせは存在しないか、閲覧できません。
      </p>
      <Link
        href="/inquiries"
        className="mt-4 inline-block text-sm text-[var(--accent)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        一覧へ戻る
      </Link>
    </section>
  );
}
