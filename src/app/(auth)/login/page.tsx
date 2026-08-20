import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/features/auth/login-form";
import { sanitizeNextPath } from "@/lib/auth/paths";
import { isSupabaseConfigured } from "@/lib/db/public-env";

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
    : "Supabase の環境変数が未設定です。.env.local を作成してください。";

  return (
    <div className="flex min-h-full items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-md rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8">
        <p className="text-sm font-semibold tracking-tight text-[var(--text)]">
          AI Inquiry Manager
        </p>
        <h1 className="mt-4 text-xl font-semibold">ログイン</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
          事前に発行されたデモアカウントでサインインしてください。新規登録はこの画面では行いません。
        </p>
        <LoginForm nextPath={nextPath} configError={configError} />
        <p className="mt-6 text-center text-sm">
          <Link
            href="/"
            className="text-[var(--accent)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            トップへ戻る
          </Link>
        </p>
      </div>
    </div>
  );
}
