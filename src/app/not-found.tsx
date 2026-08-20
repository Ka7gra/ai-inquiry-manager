import Link from "next/link";
import { FOCUS_RING } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-[var(--background)] px-6">
      <h1 className="text-lg font-semibold tracking-tight">
        ページが見つかりません
      </h1>
      <p className="mt-2 max-w-md text-center text-sm leading-6 text-[var(--text-muted)]">
        指定されたURLは存在しないか、移動した可能性があります。
      </p>
      <Link
        href="/"
        className={`mt-6 text-sm text-[var(--accent)] hover:underline ${FOCUS_RING} rounded`}
      >
        トップへ戻る
      </Link>
    </div>
  );
}
