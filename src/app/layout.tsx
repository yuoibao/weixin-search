import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "微信搜狗标题搜索",
  description: "搜狗微信搜索 - 输入关键词搜索微信公众号文章标题",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
