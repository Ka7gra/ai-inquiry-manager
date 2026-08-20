import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/services/auth/session";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = await requireUser();

  return <AppShell userEmail={user.email ?? "ログイン中"}>{children}</AppShell>;
}
