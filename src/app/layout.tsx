import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans-jp",
});

export const metadata: Metadata = {
  title: {
    default: "AI Inquiry Manager",
    template: "%s | AI Inquiry Manager",
  },
  description:
    "企業の問い合わせを一元管理し、AIで要約・分類・返信案作成を支援する管理画面です。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${notoSansJp.variable} h-full antialiased`}>
      <body className={`${notoSansJp.className} min-h-full`}>{children}</body>
    </html>
  );
}
