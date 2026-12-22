import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { getSiteUrl } from "@/config/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: brand.description,
};

// Font burada yüklenmez: her sektör yalnızca kendi fontunu yükler (SPEC, bölüm 8).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
