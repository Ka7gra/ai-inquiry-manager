import type { Metadata } from "next";
import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { DASHBOARD_METRIC_DEFINITIONS } from "@/features/dashboard/metrics";
import { formatDateTime } from "@/lib/format/datetime";
import { getDashboardData } from "@/services/dashboard/get-dashboard-data";

export const metadata: Metadata = {
  title: "ダッシュボード",
};

export default async function DashboardPage() {
  const dashboard = await getDashboardData();
  const maxCategoryCount = Math.max(
    1,
    ...dashboard.categories.map((item) => item.count),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">ダッシュボード</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          問い合わせ対応の滞留と優先度を確認します。
        </p>
      </div>

      <section aria-label="主要指標">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {DASHBOARD_METRIC_DEFINITIONS.map((metric) => (
            <article
              key={metric.key}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <h2 className="text-sm text-[var(--text-muted)]">{metric.label}</h2>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {dashboard.metrics[metric.key]}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold">最近の問い合わせ</h2>
          {dashboard.recent.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              表示できる問い合わせがありません。
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {dashboard.recent.map((inquiry) => (
                <li key={inquiry.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/inquiries/${inquiry.id}`}
                    className="block hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <p className="text-sm font-medium">{inquiry.subject}</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {inquiry.customerName}
                      {inquiry.companyName ? ` / ${inquiry.companyName}` : ""}
                      {" · "}
                      {formatDateTime(inquiry.createdAt)}
                    </p>
                  </Link>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <StatusBadge status={inquiry.status} />
                    <PriorityBadge priority={inquiry.priority} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold">カテゴリ別件数</h2>
          <ul className="mt-4 space-y-3">
            {dashboard.categories.map((item) => {
              const width = `${Math.round((item.count / maxCategoryCount) * 100)}%`;

              return (
                <li key={item.code}>
                  <div className="flex items-center justify-between text-sm">
                    <span>
                      {item.label}
                      {item.code !== "UNASSIGNED" ? (
                        <span className="ml-1 text-xs text-[var(--text-muted)]">
                          {item.code}
                        </span>
                      ) : null}
                    </span>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {item.count}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2 rounded bg-[var(--background)]"
                    aria-hidden="true"
                  >
                    <div
                      className="h-2 rounded bg-[var(--accent)]"
                      style={{ width }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
