import { logoutAction } from "@/services/auth/actions";

export function Header({ email }: { email: string }) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-6">
      <p className="text-sm text-[var(--text-muted)]">社内コンソール</p>
      <div className="flex items-center gap-4">
        <p className="max-w-xs truncate text-sm text-[var(--text)]">{email}</p>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--text)] hover:bg-[var(--background)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            ログアウト
          </button>
        </form>
      </div>
    </header>
  );
}
