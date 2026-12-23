import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** Güvenlik başlığının engellediği her şeyi toplar. */
async function watchBlocked(page: Page) {
  const blocked: string[] = [];
  await page.exposeFunction("reportBlocked", (what: string) => blocked.push(what));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      (window as unknown as { reportBlocked: (what: string) => void }).reportBlocked(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  return blocked;
}

test("ana sayfa 360 px'te taşmaz, kartlar örnek sayfayı açar", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const small = await page.locator("a, summary").evaluateAll((elements) =>
    elements.filter((element) => element.getBoundingClientRect().height < 44).map((element) => element.textContent));
  expect(small).toEqual([]);

  await page.getByText("Kartımı kaybedersem ne olur?").click();
  await expect(page.getByText(/o kartı kapatalım/)).toBeVisible();
  await page.getByRole("link", { name: "Berber" }).click();
  await expect(page).toHaveURL(/\/demo\/berber$/);
});

test("hukuki metinler: taslak uyarısı ve yurt dışı bilgisi var", async ({ page }) => {
  for (const path of ["/kvkk", "/gizlilik"]) {
    await page.goto(path);
    await expect(page.getByText("[HUKUKÇU KONTROLÜ GEREKLİ]")).toBeVisible();
    await expect(page.getByText("Sunucularımız yurt dışındadır.")).toBeVisible();
  }
});

test("güvenlik başlıkları her yanıtta var, sayfaları bozmaz", async ({ page, request }) => {
  const blocked = await watchBlocked(page);
  for (const path of ["/", "/gizlilik", "/giris", "/demo/emlak", "/demo/toptanci", "/demo/spor-salonu"]) {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response!.headers()["content-security-policy"], path).toContain("default-src 'self'");
  }
  expect(blocked).toEqual([]);

  const card = await request.get("/k/ZZZZZZZZ", { maxRedirects: 0 });
  expect(card.status()).toBe(307);
  expect(card.headers()).toMatchObject({ "cache-control": "no-store", "x-content-type-options": "nosniff", "x-frame-options": "SAMEORIGIN" });
});

test("yönetimdeki önizleme çerçevesi güvenlik başlığına takılmaz", async ({ adminPage, createProfile, isMobile }) => {
  test.skip(isMobile, "Yönetimde önizleme yalnızca geniş ekranda var.");
  const blocked = await watchBlocked(adminPage);
  const { id } = await createProfile();
  await adminPage.goto(`/yonetim/profiller/${id}`);
  await expect(adminPage.frameLocator("iframe").getByRole("heading", { level: 1 })).toHaveText("Şule Işıkoğlu");
  // Zod eval açık mı diye bir kez dener, engellenince normal yoldan devam eder.
  expect(blocked.filter((what) => what !== "script-src eval")).toEqual([]);
});
