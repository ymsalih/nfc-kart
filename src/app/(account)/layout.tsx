import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../admin.css";

export const metadata: Metadata = { robots: { index: false } };

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap" });

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${inter.className} panel`}>{children}</div>;
}
