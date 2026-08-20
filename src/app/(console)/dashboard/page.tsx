import type { Metadata } from "next";
import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FOCUS_RING } from "@/components/ui/styles";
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
  const hasCategoryCounts = dashboard.categories.some((item) => item.count > 0);

  return (
    <div className="space-y-6">
      <section aria-label="主要指標">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {DASHBOARD_METRIC_DEFINITIONS.map((metric, index) => (
            <article
              key={metric.key}
              className={`rounded-lg border border-[var(--border)] bg-[var(--surface)] px-5 py-4 ${
                index === 0 ? "sm:col-span-2 xl:col-span-1" : ""
              }`}
            >
              <h2 className="text-xs font-medium tracking-wide text-[var(--text-muted)]">
                {metric.label}
              </h2>
              <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight">
                {dashboard.metrics[metric.key]}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <CardHeader
            title="最近の問い合わせ"
            description="新しい順に5件まで表示します。"
          />
          {dashboard.recent.length === 0 ? (
            <EmptyState
              title="最近の問い合わせはありません"
              description="受付データが追加されると、ここに新しい案件が表示されます。"
            />
          ) : (
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {dashboard.recent.map((inquiry) => (
                <li key={inquiry.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/inquiries/${inquiry.id}`}
                    className={`block rounded-md hover:bg-[var(--background)] ${FOCUS_RING}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {inquiry.subject}
                        </p>
                        <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                          {inquiry.customerName}
                          {inquiry.companyName ? ` / ${inquiry.companyName}` : ""}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs tabular-nums text-[var(--text-muted)]">
                        {formatDateTime(inquiry.createdAt)}
                      </p>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={inquiry.status} />
                      <PriorityBadge priority={inquiry.priority} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <CardHeader
            title="カテゴリ別件数"
            description="分類済みの件数です。未分類は該当がある場合のみ表示します。"
          />
          {hasCategoryCounts ? (
            <ul className="mt-5 space-y-3">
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
                      className="mt-1.5 h-2 overflow-hidden rounded bg-[var(--background)]"
                      aria-hidden="true"
                    >
                      <div
                        className="h-2 rounded bg-[var(--accent)]"
                        style={{ width: item.count === 0 ? "0%" : width }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              title="カテゴリ別の件数はまだありません"
              description="問い合わせが登録されると、営業・サポートなどの内訳がここに表示されます。"
            />
          )}
        </Card>
      </div>
    </div>
  );
}
