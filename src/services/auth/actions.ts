"use server";

import { redirect } from "next/navigation";
import { sanitizeNextPath } from "@/lib/auth/paths";
import { createServerSupabaseClient } from "@/lib/db/server";
import { isSupabaseConfigured } from "@/lib/db/public-env";
import { loginSchema } from "@/lib/validations/auth";

export type LoginState = {
  error: string | null;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase の環境変数が未設定です。.env.local に URL と publishable key を設定してください。",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "メールアドレスとパスワードを入力してください。" };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: "メールアドレスまたはパスワードが正しくありません。" };
  }

  const nextPath = sanitizeNextPath(String(formData.get("next") ?? ""));
  redirect(nextPath);
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }

  redirect("/login");
}
