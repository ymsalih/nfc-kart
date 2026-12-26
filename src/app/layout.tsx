import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { getSiteUrl } from "@/config/site-url";
import { fontClass } from "@/sectors/font";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: brand.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" data-scroll-behavior="smooth">
      <body className={fontClass}>{children}</body>
    </html>
  );
}
