import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-full bg-[var(--background)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <p className="text-sm font-semibold tracking-tight">AI Inquiry Manager</p>
          <Link
            href="/login"
            className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#173a5a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            ログイン
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-sm font-medium text-[var(--accent)]">企業向け問い合わせ管理</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--text)]">
          問い合わせ対応を、確認・判断できる状態にする
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--text-muted)]">
          企業に届く問い合わせを一元管理するコンソールです。認証済みの担当者だけが実データにアクセスできます。AIによる要約と返信案は次のPhaseで接続します。
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <article className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="text-sm font-semibold">管理画面</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              ダッシュボード、問い合わせ一覧、詳細、ステータス更新。
            </p>
          </article>
          <article className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="text-sm font-semibold">認証とRLS</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              未ログインでは管理画面を開けません。DatabaseはRow Level Security前提です。
            </p>
          </article>
          <article className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="text-sm font-semibold">AIは次の段階</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              分析パイプラインの型と検証は用意済みです。モデル呼び出しは未接続です。
            </p>
          </article>
        </div>
      </main>
    </div>
  );
}
