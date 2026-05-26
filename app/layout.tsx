import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Cardify — 單字卡學習",
  description: "透過間隔重複與遊戲化學習，輕鬆記憶英文和日文單字",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
