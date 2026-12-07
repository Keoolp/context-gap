import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "语境差 Context Gap · 美国市场广告语评估与生成",
  description:
    "输入中文广告语做整体评估，或填写产品信息生成三版美国英语广告文案。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
