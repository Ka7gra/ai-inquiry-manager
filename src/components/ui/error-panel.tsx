import Link from "next/link";
import { FOCUS_RING, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "@/components/ui/styles";

export function ErrorPanel({
  title,
  description,
  actionLabel = "再試行",
  onRetry,
  href,
  hrefLabel,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onRetry?: () => void;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <section className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
      <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{description}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {onRetry ? (
          <button type="button" onClick={onRetry} className={PRIMARY_BUTTON_CLASS}>
            {actionLabel}
          </button>
        ) : null}
        {href && hrefLabel ? (
          <Link href={href} className={`${SECONDARY_BUTTON_CLASS} ${FOCUS_RING}`}>
            {hrefLabel}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
