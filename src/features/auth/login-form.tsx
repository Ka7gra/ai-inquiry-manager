"use client";

import { useActionState } from "react";
import {
  loginAction,
  type LoginState,
} from "@/services/auth/actions";

const initialState: LoginState = { error: null };

export function LoginForm({
  nextPath,
  configError,
}: {
  nextPath: string;
  configError: string | null;
}) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const error = configError ?? state.error;

  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <label className="block text-sm">
        <span className="text-[var(--text-muted)]">メールアドレス</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          disabled={pending || Boolean(configError)}
          className="mt-1 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:bg-[var(--background)]"
        />
      </label>
      <label className="block text-sm">
        <span className="text-[var(--text-muted)]">パスワード</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          disabled={pending || Boolean(configError)}
          className="mt-1 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:bg-[var(--background)]"
        />
      </label>
      {error ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending || Boolean(configError)}
        className="w-full rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:bg-[#173a5a] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        {pending ? "ログイン中..." : "ログイン"}
      </button>
    </form>
  );
}
