"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONSOLE_NAV_ITEMS } from "@/components/layout/nav";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="border-b border-[var(--border)] px-5 py-5">
        <p className="text-sm font-semibold tracking-tight text-[var(--text)]">
          AI Inquiry Manager
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">問い合わせ管理</p>
      </div>
      <nav className="flex flex-col gap-1 p-3">
        {CONSOLE_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "rounded-md bg-[var(--accent-muted)] px-3 py-2 text-sm font-medium text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  : "rounded-md px-3 py-2 text-sm text-[var(--text-muted)] hover:bg-[var(--background)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
