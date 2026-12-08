import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--f-display" });
const body = Inter({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = {
  title: "Admin SADEWA",
  robots: { index: false, follow: false, nocache: true },
  icons: { icon: "/sadewa-logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen bg-deep p-4 text-ivory sm:p-8">{children}</body>
    </html>
  );
}
