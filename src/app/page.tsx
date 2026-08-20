import Link from "next/link";
import { PRIMARY_BUTTON_CLASS } from "@/components/ui/styles";

const FEATURES = [
  {
    title: "問い合わせ一元管理",
    body: "受付内容、顧客情報、ステータスを一つのコンソールで扱います。",
  },
  {
    title: "AI要約 / 分類 / 優先度",
    body: "担当者が内容を素早く把握できるよう、許可リスト内で分類します。",
  },
  {
    title: "返信案生成",
    body: "日本語の下書きを提示します。確認・編集・コピーは担当者が行います。",
  },
  {
    title: "認証 / RLS",
    body: "未ログインでは管理画面に入れません。通常CRUDは Service Role を使いません。",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-full bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-sm font-semibold tracking-tight">
              AI Inquiry Manager
            </p>
            <p className="text-xs text-[var(--text-muted)]">Portfolio Project</p>
          </div>
          <Link href="/login" className={PRIMARY_BUTTON_CLASS}>
            管理画面へ
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-14">
        <p className="text-xs font-medium tracking-wide text-[var(--text-muted)]">
          企業向け問い合わせ管理
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">
          AIで問い合わせ対応を効率化する
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--text-muted)]">
          届いた問い合わせを一覧・詳細で管理し、AIが要約・カテゴリ・優先度・返信案を提案します。送信は担当者が確認してから行う前提です。
        </p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <h2 className="text-sm font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                {feature.body}
              </p>
            </li>
          ))}
        </ul>

        <section className="mt-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold">技術スタック</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
            Next.js / TypeScript / Tailwind CSS / Supabase Auth / PostgreSQL /
            Row Level Security / Zod / OpenAI Structured Output
          </p>
        </section>
      </main>
    </div>
  );
}
