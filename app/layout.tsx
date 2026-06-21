import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KaguFit AI",
  description: "AI furniture coordination MVP for real living rooms.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
