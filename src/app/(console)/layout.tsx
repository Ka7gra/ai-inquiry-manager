import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/services/auth/session";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireUser();

  return <AppShell operatorName="Demo Operator">{children}</AppShell>;
}
