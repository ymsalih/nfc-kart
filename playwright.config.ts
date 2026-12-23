import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  // Veritabanı bulutta: yavaş ağda çok adımlı akışlar varsayılan süreye sığmıyor.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL, locale: "tr-TR", timezoneId: "Europe/Istanbul" },
  projects: [
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: baseURL,
    // E-postalar gerçek sağlayıcıya değil, testin kendi açtığı sunucuya gider.
    env: { NEXT_PUBLIC_SITE_URL: baseURL, SMTP_HOST: "127.0.0.1", SMTP_PORT: "3125", SMTP_USER: "", SMTP_FROM: "test@example.test", OPEN_SECTORS: "avukat" },
    timeout: 180_000,
  },
});
