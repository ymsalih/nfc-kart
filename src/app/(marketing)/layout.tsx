import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap" });

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return <div className={inter.className}>{children}</div>;
}
