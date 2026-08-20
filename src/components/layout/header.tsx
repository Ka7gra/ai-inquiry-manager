"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getConsolePageMeta } from "@/components/layout/nav";
import { FOCUS_RING } from "@/components/ui/styles";

export function Header() {
  const pathname = usePathname();
  const meta = getConsolePageMeta(pathname);

  return (
    <header className="flex h-[var(--header-height)] shrink-0 items-center border-b border-[var(--border)] bg-[var(--surface)] px-6 xl:px-8">
      <div className="min-w-0">
        <nav aria-label="パンくず" className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
          {meta.crumbs.map((crumb, index) => {
            const isLast = index === meta.crumbs.length - 1;

            return (
              <span key={`${crumb.href}-${crumb.label}`} className="flex items-center gap-1">
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {isLast ? (
                  <span className="text-[var(--text)]">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className={`hover:text-[var(--text)] ${FOCUS_RING} rounded`}>
                    {crumb.label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
        <p className="truncate text-sm font-semibold tracking-tight">{meta.title}</p>
      </div>
    </header>
  );
}
