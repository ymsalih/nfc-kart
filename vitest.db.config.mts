import { defineConfig } from "vitest/config";

// Yerel Supabase'e (Docker) karşı çalışan yetki testleri: `pnpm test:db`
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["tests/db/**/*.test.ts"],
    globalSetup: ["tests/db/global-setup.ts"],
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
