import type { Metadata } from "next";
import "../admin.css";

export const metadata: Metadata = { robots: { index: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <div className="panel">{children}</div>;
}
