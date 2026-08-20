"use client";

import { useActionState } from "react";
import { FOCUS_RING, PRIMARY_BUTTON_CLASS } from "@/components/ui/styles";
import { loginAction, type LoginState } from "@/services/auth/actions";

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
        <span className="font-medium">メールアドレス</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          disabled={pending || Boolean(configError)}
          className={`mt-1 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm ${FOCUS_RING} disabled:bg-[var(--background)]`}
        />
      </label>
      <label className="block text-sm">
        <span className="font-medium">パスワード</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          disabled={pending || Boolean(configError)}
          className={`mt-1 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm ${FOCUS_RING} disabled:bg-[var(--background)]`}
        />
      </label>
      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending || Boolean(configError)}
        className={`w-full ${PRIMARY_BUTTON_CLASS}`}
      >
        {pending ? "ログイン中..." : "ログイン"}
      </button>
    </form>
  );
}
