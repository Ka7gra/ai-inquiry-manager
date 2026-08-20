import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

type AppShellProps = {
  children: ReactNode;
  operatorName: string;
};

export function AppShell({ children, operatorName }: AppShellProps) {
  return (
    <div className="flex min-h-full bg-[var(--background)]">
      <Sidebar operatorName={operatorName} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 px-6 py-6 xl:px-8 xl:py-7">{children}</main>
      </div>
    </div>
  );
}
