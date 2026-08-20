"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "@/components/layout/nav-icon";
import { CONSOLE_NAV_ITEMS } from "@/components/layout/nav";
import { FOCUS_RING } from "@/components/ui/styles";
import { logoutAction } from "@/services/auth/actions";

export function Sidebar({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-[var(--sidebar-width)] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="flex h-[var(--header-height)] items-center border-b border-[var(--border)] px-5">
        <Link
          href="/dashboard"
          className={`block min-w-0 ${FOCUS_RING} rounded-md`}
        >
          <p className="truncate text-sm font-semibold tracking-tight">
            AI Inquiry Manager
          </p>
          <p className="truncate text-xs text-[var(--text-muted)]">問い合わせ管理</p>
        </Link>
      </div>

      <nav aria-label="コンソール" className="flex flex-1 flex-col gap-1 p-3">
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
                  ? `flex items-center gap-2.5 rounded-md bg-[var(--accent-muted)] px-3 py-2 text-sm font-medium text-[var(--accent)] ${FOCUS_RING}`
                  : `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-[var(--text-muted)] hover:bg-[var(--background)] hover:text-[var(--text)] ${FOCUS_RING}`
              }
            >
              <NavIcon name={item.icon} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border)] p-4">
        <p className="text-xs text-[var(--text-muted)]">ログイン中</p>
        <p className="mt-1 truncate text-sm" title={email}>
          {email}
        </p>
        <form action={logoutAction} className="mt-3">
          <button
            type="submit"
            className={`w-full rounded-md border border-[var(--border)] px-3 py-1.5 text-sm hover:bg-[var(--background)] ${FOCUS_RING}`}
          >
            ログアウト
          </button>
        </form>
      </div>
    </aside>
  );
}
