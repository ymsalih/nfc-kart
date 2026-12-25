import { brand } from "@/config/brand";
import { expect, test } from "@playwright/test";

test("sipariş: meslek seçilir, ad kartın üstünde görünür, meslek değişince yazılanlar kalır", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/siparis");
  await page.getByRole("link", { name: "Berber" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kartınızı görün, fiyat alın");
  const card = page.getByRole("img", { name: /Kartın ön yüzü/ });
  await expect(card).toContainText("ADINIZ SOYADINIZ");

  await page.getByRole("textbox", { name: "Kartta yazacak ad" }).fill("İlker Işık");
  await page.getByRole("textbox", { name: "Unvan ya da meslek" }).fill("Usta berber");
  await expect(card).toContainText("İLKER IŞIK");
  await expect(card).toContainText("USTA BERBER");
  // Yazarken kart ekranda kalır.
  await expect(card).toBeInViewport({ ratio: 0.9 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  await page.getByRole("link", { name: "Mesleği değiştir" }).click();
  await page.getByRole("link", { name: "Doktor" }).click();
  await expect(page.getByRole("textbox", { name: "Kartta yazacak ad" })).toHaveValue("İlker Işık");
  await page.getByText("Yeşil", { exact: true }).click();

  const send = page.getByRole("link", { name: "WhatsApp'tan fiyat al" });
  if (!brand.whatsapp) return expect(page.getByText("Sipariş hattımız çok yakında açılıyor.").filter({ visible: true })).toBeVisible();
  const url = new URL((await send.getAttribute("href"))!);
  expect(url.href).toContain(`wa.me/${brand.whatsapp.slice(1)}`);
  expect(url.searchParams.get("text")).toContain("Sektör: Doktor\nKarttaki ad: İlker Işık\nUnvan: Usta berber\nRenk: Yeşil\nAdet: 1");
});

test("yalnızca IBAN kartının siparişinde kartın üstüne ad yazılmaz", async ({ page }) => {
  await page.goto("/siparis/kuyumcu-iban");
  await page.getByRole("textbox", { name: "Hesap sahibinin adı" }).fill("İlker Işık");
  await expect(page.getByRole("textbox", { name: "Unvan ya da meslek" })).toHaveCount(0);
  const card = page.getByRole("img", { name: /Kartın ön yüzü/ });
  await expect(card).toContainText("IBAN");
  await expect(card).not.toContainText("İLKER");
});

test("ana sayfa ve örnek sayfa siparişe götürür", async ({ page }) => {
  test.skip(!brand.whatsapp, "Sipariş numarası henüz yok.");
  await page.goto("/demo/emlak");
  await page.getByRole("link", { name: "Bu karttan istiyorum" }).click();
  await expect(page).toHaveURL(/\/siparis\/emlak$/);
  await page.goto("/");
  await page.getByRole("link", { name: "Kart siparişi verin" }).first().click();
  await expect(page).toHaveURL(/\/siparis$/);
});
