import { defineConfig } from "vitest/config";

// Buluttaki deneme veritabanına karşı çalışan yetki testleri: `pnpm test:db`
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["tests/db/**/*.test.ts"],
    globalSetup: ["tests/db/global-setup.ts"],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
