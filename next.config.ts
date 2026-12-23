import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Geliştirme sunucusu aynı ağdaki telefondan açılabilsin.
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // CSS küçük (yaklaşık 6 KB) ve ziyaretlerin çoğu ilk ziyaret: ayrı istek mobilde ilk görüntüyü geciktiriyor.
    inlineCss: true,
  },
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
