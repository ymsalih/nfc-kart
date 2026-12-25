import type { NextConfig } from "next";
import { securityHeaders } from "./src/config/security-headers";
import { getSiteUrl, isTrialSite } from "./src/config/site-url";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Geliştirme sunucusu aynı ağdaki telefondan açılabilsin.
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*"],
  // Next.js geliştirirken işlemlerin girdilerini terminale yazar: şifre ve IBAN loga düşmesin.
  logging: { serverFunctions: false },
  headers: async () => [{
    source: "/fonts/:path*",
    headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
  }, {
    source: "/:path*",
    headers: securityHeaders({
      isHttps: getSiteUrl().startsWith("https://"), isDev: process.env.NODE_ENV === "development", isTrial: isTrialSite(),
    }),
  }],
  // CV yükleme: en fazla 3 MB PDF (src/features/cv/schema.ts). Vercel'in kendi sınırı 4,5 MB'tır.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // Paylaşım görseli ve kart baskısı bu dosyaları çalışırken okur, sunucuya kopyalanmaları gerekir.
  outputFileTracingIncludes: {
    "/**/opengraph-image*": ["./src/sectors/fonts/*.woff"],
    "/yonetim/kartlar/*/baski/*": ["./src/sectors/fonts/*.woff"],
    "/yonetim/kartlar/matbaa": ["./src/sectors/fonts/*.woff"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
