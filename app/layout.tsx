import type { Metadata } from "next";
import "./globals.css";
import { SessionStateReset } from "@/components/session-state-reset";

export const metadata: Metadata = {
  title: "Harmonia AI",
  description: "AI interior design and lifestyle coordination for everyday rooms.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <SessionStateReset />
        {children}
      </body>
    </html>
  );
}
