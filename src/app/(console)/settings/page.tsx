import type { Metadata } from "next";
import { INQUIRY_CATEGORY_LABELS } from "@/features/inquiries/presentation";
import { requireUser } from "@/services/auth/session";

export const metadata: Metadata = {
  title: "設定",
};

export default async function SettingsPage() {
  const { user } = await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">設定</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          アカウント情報と、問い合わせ分類の初期マスタです。ユーザー管理は後続Phaseです。
        </p>
      </div>

      <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold">ログイン中のアカウント</h2>
        <p className="mt-3 text-sm">{user.email ?? "—"}</p>
      </section>

      <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold">カテゴリマスタ</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          コードは固定し、表示名はデータベース側で変更できる前提です。
        </p>
        <ul className="mt-4 divide-y divide-[var(--border)] text-sm">
          {Object.entries(INQUIRY_CATEGORY_LABELS).map(([code, label]) => (
            <li key={code} className="flex justify-between py-2">
              <span>{label}</span>
              <span className="text-[var(--text-muted)]">{code}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
