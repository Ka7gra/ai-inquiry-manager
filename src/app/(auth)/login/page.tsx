import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/features/auth/login-form";
import { sanitizeNextPath } from "@/lib/auth/paths";
import { isSupabaseConfigured } from "@/lib/db/public-env";
import { FOCUS_RING } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "ログイン",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);
  const configError = isSupabaseConfigured()
    ? null
    : "接続設定が完了していません。管理者に連絡してください。";

  return (
    <div className="flex min-h-full items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-md rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8">
        <p className="text-xs text-[var(--text-muted)]">Portfolio Project</p>
        <p className="mt-2 text-sm font-semibold tracking-tight">
          AI Inquiry Manager
        </p>
        <h1 className="mt-4 text-xl font-semibold tracking-tight">ログイン</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
          発行済みのデモ用アカウントでサインインしてください。この画面から新規登録はできません。
        </p>
        <LoginForm nextPath={nextPath} configError={configError} />
        <p className="mt-6 text-center text-sm">
          <Link
            href="/"
            className={`text-[var(--accent)] hover:underline ${FOCUS_RING} rounded`}
          >
            トップへ戻る
          </Link>
        </p>
      </div>
    </div>
  );
}
