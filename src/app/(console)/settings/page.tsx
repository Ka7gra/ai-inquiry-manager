import type { Metadata } from "next";
import { Card, CardHeader } from "@/components/ui/card";
import { INQUIRY_CATEGORY_LABELS } from "@/features/inquiries/presentation";

export const metadata: Metadata = {
  title: "設定",
};

export default async function SettingsPage() {
  return (
    <div className="space-y-6">
      <Card className="p-5">
        <CardHeader title="アカウント" />
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[var(--text-muted)]">表示名</dt>
            <dd className="mt-1">Demo Operator</dd>
          </div>
          <div>
            <dt className="text-[var(--text-muted)]">アカウント</dt>
            <dd className="mt-1">デモオペレーター</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-5">
        <CardHeader
          title="カテゴリ"
          description="問い合わせ分類の初期マスタです。コードは固定し、表示名はデータベース側で変更できます。"
        />
        <ul className="mt-4 divide-y divide-[var(--border)] text-sm">
          {Object.entries(INQUIRY_CATEGORY_LABELS).map(([code, label]) => (
            <li key={code} className="flex justify-between py-2.5">
              <span>{label}</span>
              <span className="text-[var(--text-muted)]">{code}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5">
        <CardHeader title="システム情報" />
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[var(--text-muted)]">アプリケーション</dt>
            <dd className="mt-1">AI Inquiry Manager</dd>
          </div>
          <div>
            <dt className="text-[var(--text-muted)]">用途</dt>
            <dd className="mt-1">ポートフォリオ / デモ環境</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[var(--text-muted)]">AI分析</dt>
            <dd className="mt-1 leading-6 text-[var(--text-muted)]">
              要約・分類・返信案の生成は実装済みです。Production
              環境で実OpenAI API呼び出しと Structured Output
              の正常動作を確認済みです。
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
