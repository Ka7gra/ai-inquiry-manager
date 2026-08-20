import Link from "next/link";
import { FOCUS_RING, SECONDARY_BUTTON_CLASS } from "@/components/ui/styles";

export default function InquiryNotFound() {
  return (
    <section className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
      <h1 className="text-lg font-semibold tracking-tight">
        問い合わせが見つかりません
      </h1>
      <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
        指定された問い合わせは存在しないか、閲覧する権限がありません。
      </p>
      <Link
        href="/inquiries"
        className={`mt-5 ${SECONDARY_BUTTON_CLASS} ${FOCUS_RING}`}
      >
        一覧へ戻る
      </Link>
    </section>
  );
}
