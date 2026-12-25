import { expect, menu, openAsOwner, test } from "./fixtures";

const SOCIAL = { accounts: { instagram: "ornekhesap" }, website: null, links: [] };

test("fotoğraf isteğe bağlıdır: yüklenir, küçülür, kaldırılınca iz kalmaz", async ({ page, accounts, createProfile, db, request }) => {
  const { id, slug } = await openAsOwner({ page, accounts, createProfile, db }, { sector: "sahis", blocks: [["social", SOCIAL]] });
  const photoHref = async () => (await (await request.get(`/${slug}`)).text()).match(new RegExp(`/api/foto/${slug}\\?v=\\w+`))?.[0];
  expect(await photoHref()).toBeUndefined();
  expect((await request.get(`/api/foto/${slug}`)).status()).toBe(404);

  await menu(page, "Bilgilerim").click();
  const input = page.getByLabel(/fotoğraf ya da logo/i);
  await input.setInputFiles({ name: "foto.jpg", mimeType: "image/jpeg", buffer: Buffer.from("<svg>") });
  await expect(page.getByText("Bu dosya açılamadı.")).toBeVisible();

  // Dikey bir ekran görüntüsü: kaydırma çıkar, sunucuya 512 × 512 JPEG gider.
  const tall = await page.screenshot({ clip: { x: 0, y: 0, width: 300, height: 500 } });
  await input.setInputFiles({ name: "uzun.png", mimeType: "image/png", buffer: tall });
  await expect(page.getByRole("img", { name: "Fotoğrafın sayfadaki hali" })).toBeVisible();
  await page.getByLabel("Yukarı ya da aşağı kaydır").fill("1");
  await page.getByRole("button", { name: "Fotoğrafı kaydet" }).click();
  await expect(page.getByText("Fotoğraf kaydedildi.")).toBeVisible();

  const href = (await photoHref())!;
  const photo = await request.get(href);
  expect(photo.headers()).toMatchObject({ "content-type": "image/jpeg", "cache-control": "private, max-age=86400", "x-robots-tag": "noindex" });
  await page.goto(`/${slug}`);
  const image = page.getByRole("img", { name: "Şule Işıkoğlu fotoğrafı" });
  await expect(image).toBeVisible();
  expect(await image.evaluate((element: HTMLImageElement) => [element.naturalWidth, element.naturalHeight])).toEqual([512, 512]);
  // Şahısta sosyal medya iletişimden önce gelir.
  await expect(page.locator("main section").first()).toHaveAccessibleName("Sosyal medya");
  // Önizlemenin adresi yalnızca sahibine ve yöneticiye açılır.
  expect((await page.request.get(`/onizleme/${id}/foto`)).headers()["content-type"]).toBe("image/jpeg");
  expect((await request.get(`/onizleme/${id}/foto`)).url()).toContain("/giris");

  await page.goto("/panel/bilgilerim");
  await page.getByRole("button", { name: "Fotoğrafı kaldır" }).click();
  await expect(page.getByRole("button", { name: "Fotoğrafı kaldır" })).toHaveCount(0);
  expect((await request.get(href)).status()).toBe(404);
  expect(await photoHref()).toBeUndefined();
  await page.goto(`/${slug}`);
  await expect(page.locator("header img")).toHaveCount(0);
  await expect(page.locator("header")).toContainText("ŞI");
});

test("iletişim sayfası: e-posta ve sosyal hesap görünür, fotoğraf alanı diğer sektörlerde yoktur", async ({ page, accounts, createProfile, db }) => {
  const { id, slug } = await openAsOwner({ page, accounts, createProfile, db }, { sector: "kuyumcu", blocks: [["social", SOCIAL]] });
  await db.query("update profiles set email = 'kisi@example.com' where id = $1", [id]);
  await page.goto(`/${slug}`);
  const contact = page.getByRole("region", { name: "İletişim" });
  await expect(contact.getByRole("link", { name: /kisi@example.com/ })).toHaveAttribute("href", "mailto:kisi@example.com");
  await expect(contact.getByRole("link", { name: /Telefon/ })).toHaveAttribute("href", "tel:+905000000001");
  await expect(page.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/ornekhesap");

  await db.query("update profiles set sector = 'emlak' where id = $1", [id]);
  await page.goto("/panel/bilgilerim");
  await expect(page.getByRole("heading", { name: "Bilgilerim" })).toBeVisible();
  await expect(page.getByLabel(/fotoğraf ya da logo/i)).toHaveCount(0);
});

test("ziyaretçi kaybolmaz: hesaplar kartta, bölüm şeridi yerine götürür ve ekranda kalır", async ({ page }) => {
  await page.goto("/demo/emlak");
  const account = page.getByRole("list", { name: "Hesaplar" }).getByRole("link", { name: "Instagram: @ornekhesap" });
  await expect(account).toHaveAttribute("href", "https://www.instagram.com/ornekhesap");

  const sections = page.getByRole("navigation", { name: "Sayfadaki bölümler" });
  await sections.getByRole("link", { name: "Hakkımda" }).click();
  await expect(sections.getByRole("link", { name: "Hakkımda" })).toHaveAttribute("aria-current", "location");
  await expect(page.getByRole("heading", { name: "Hakkımda" })).toBeInViewport();
  await expect(sections).toBeInViewport();
  // Geri tuşu bölümler arasında dolaşmasın.
  expect(new URL(page.url()).hash).toBe("");

  await sections.getByRole("link", { name: "Nilgün Şahinoğlu, sayfanın başı" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});
