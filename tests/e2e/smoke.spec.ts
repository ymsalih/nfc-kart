import { expect, test } from "@playwright/test";

test("ana sayfa Türkçe olarak açılır", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("olmayan adres Türkçe 404 sayfası gösterir", async ({ page }) => {
  const response = await page.goto("/boyle/bir/sayfa/yok");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Sayfa bulunamadı" })).toBeVisible();
});
