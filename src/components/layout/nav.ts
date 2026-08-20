export const CONSOLE_NAV_ITEMS = [
  { href: "/dashboard", label: "ダッシュボード", icon: "dashboard" },
  { href: "/inquiries", label: "問い合わせ", icon: "inquiries" },
  { href: "/settings", label: "設定", icon: "settings" },
] as const;

export type ConsoleNavIcon = (typeof CONSOLE_NAV_ITEMS)[number]["icon"];

export function getConsolePageMeta(pathname: string): {
  title: string;
  description: string;
  crumbs: { href: string; label: string }[];
} {
  if (pathname === "/dashboard") {
    return {
      title: "ダッシュボード",
      description: "対応状況の概要を確認します。",
      crumbs: [{ href: "/dashboard", label: "ダッシュボード" }],
    };
  }

  if (pathname === "/inquiries") {
    return {
      title: "問い合わせ",
      description: "受付済みの案件を確認し、詳細から対応を進めます。",
      crumbs: [{ href: "/inquiries", label: "問い合わせ" }],
    };
  }

  if (pathname.startsWith("/inquiries/")) {
    return {
      title: "問い合わせ詳細",
      description: "内容を確認し、分類・返信案・ステータスを更新します。",
      crumbs: [
        { href: "/inquiries", label: "問い合わせ" },
        { href: pathname, label: "詳細" },
      ],
    };
  }

  if (pathname === "/settings") {
    return {
      title: "設定",
      description: "ログイン中のアカウントと分類マスタを確認します。",
      crumbs: [{ href: "/settings", label: "設定" }],
    };
  }

  return {
    title: "コンソール",
    description: "問い合わせ管理",
    crumbs: [{ href: "/dashboard", label: "ダッシュボード" }],
  };
}
