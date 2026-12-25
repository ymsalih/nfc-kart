import type { Page } from "@playwright/test";
import { NOTICE_VERSION } from "@/features/leads/notice";
import { expect, test } from "./fixtures";

async function fillLead(page: Page, name: string, phone: string) {
  await page.getByLabel("Ad soyad").fill(name);
  await page.getByLabel("Telefon", { exact: true }).fill(phone);
  await page.getByRole("button", { name: "Numaramı bırak" }).click();
}

const ONLY_IBAN = ["kuyumcu-iban", "mobilya-iban"];

for (const sector of [...ONLY_IBAN, "emlak", "galeri", "sahis", "kuyumcu", "bilisim", "doktor", "diyetisyen", "ogretmen", "avukat", "guzellik", "berber", "spor-salonu", "toptanci", "genel"]) test.describe(`örnek sayfa: ${sector}`, () => {
  test("360 px'te taşmadan, düğmeler kaydırmadan görünür", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`/demo/${sector}`);
    await expect(page.getByText("Örnek sayfa.")).toBeVisible();
    const whatsapp = page.getByRole("link", { name: "WhatsApp" });
    if (ONLY_IBAN.includes(sector)) {
      await expect(page.getByRole("button", { name: "IBAN'ı kopyala" })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole("link", { name: /WhatsApp|^Ara|Rehbere/ })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
      return;
    }
    // Avukat sayfasında dış link yoktur, bilişimde öne çıkan düğme e-postadır.
    if (["avukat", "bilisim"].includes(sector)) await expect(whatsapp).toHaveCount(0);
    else await expect(whatsapp).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: /^Ara/ })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Rehbere kaydet" })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("uzun soyadı hiçbir genişlikte ortadan bölünmez", async ({ page }) => {
    await page.goto(`/demo/${sector}`);
    for (const width of [360, 1024, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.locator("h1").evaluate((h1) => {
        h1.textContent = "Muhammed Karamehmetoğulları";
        h1.style.setProperty("--longest-word", "18");
        h1.style.overflowWrap = "normal";
        return h1.scrollWidth - h1.clientWidth;
      });
      expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
    }
  });

  test("dokunma alanları en az 44 px", async ({ page }) => {
    await page.goto(`/demo/${sector}`);
    const small = await page.locator("a, button, input:not([tabindex], [type=hidden]), textarea").evaluateAll((elements) =>
      elements
        // Cümle içindeki linkler WCAG'de bu kuralın dışındadır.
        .filter((element) => !element.closest("p") && element.checkVisibility())
        .filter((element) => element.getBoundingClientRect().height < 44)
        .map((element) => element.outerHTML.slice(0, 80)),
    );
    expect(small).toEqual([]);
  });

  test("doğrulama kütüphanesi (Zod) tarayıcıya gitmez", async ({ page }) => {
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") scripts.push(response.text());
    });
    await page.goto(`/demo/${sector}`, { waitUntil: "networkidle" });
    expect(scripts.length).toBeGreaterThan(0);
    expect((await Promise.all(scripts)).join("").includes("ZodError")).toBe(false);
  });

  test("paylaşım görseli üretilir", async ({ page, request }) => {
    await page.goto(`/demo/${sector}`);
    const url = await page.locator('meta[property="og:image"]').getAttribute("content");
    const image = await request.get(new URL(url!).pathname);
    expect(image.headers()["content-type"]).toBe("image/png");
  });

  test("kopyalanan örnek IBAN geçersizdir", async ({ page }) => {
    test.skip(["emlak", "galeri", "bilisim", "avukat", "doktor", "diyetisyen"].includes(sector), "Bu sektörde IBAN yok.");
    await page.goto(`/demo/${sector}`);
    // Kuyumcuda ve IBAN kartlarında kendiliğinden açılır.
    if (!["kuyumcu", ...ONLY_IBAN].includes(sector)) await page.getByRole("button", { name: "IBAN'ı göster" }).click();
    await expect(page.getByText("TR00 0000 0000 0000 0000 0000 00")).toBeVisible();
  });
});

test("ders programı Türkiye saatine göre bugünle açılır, başka güne geçilir", async ({ page }) => {
  // İngiltere'de salı 22:30, Türkiye'de çarşamba 01:30
  await page.clock.setFixedTime(new Date("2026-12-22T22:30:00Z"));
  await page.goto("/demo/spor-salonu");
  const day = (name: string) => page.getByRole("region", { name, exact: true });
  await expect(day("Çarşamba").getByRole("heading", { name: "Bugün, Çarşamba" })).toBeVisible();
  await expect(day("Çarşamba").getByText("Sabah yogası")).toBeVisible();
  await expect(day("Salı")).toBeHidden();
  await page.getByRole("button", { name: "Salı" }).click();
  await expect(day("Çarşamba")).toBeHidden();
  await expect(day("Salı").getByText("Pilates")).toBeVisible();
});

test("katalog: işaretlenen ürünler hazır WhatsApp mesajına girer", async ({ page }) => {
  await page.goto("/demo/toptanci");
  const ask = page.getByRole("link", { name: "WhatsApp'tan sor" });
  await expect(ask).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Karton bardak 200 ml" }).check();
  await page.getByRole("checkbox", { name: "Dispenser peçete" }).check();
  await expect(page.getByText("2 ürün seçildi")).toBeVisible();
  await expect(ask).toBeInViewport({ ratio: 1 });
  const message = new URL((await ask.getAttribute("href"))!).searchParams.get("text");
  expect(message).toContain("- Karton bardak 200 ml\n- Dispenser peçete");
  await page.getByRole("checkbox", { name: "Karton bardak 200 ml" }).uncheck();
  await page.getByRole("checkbox", { name: "Dispenser peçete" }).uncheck();
  await expect(ask).toHaveCount(0);
});

test("form hatayı alanında gösterir, yazılanı silmez, kayıt yapmaz", async ({ page }) => {
  await page.goto("/demo/emlak");
  await fillLead(page, "Ayşe Gül", "123");
  await expect(page.getByLabel("Telefon", { exact: true })).toBeFocused();
  await expect(page.getByText("Telefonu 05xx xxx xx xx biçiminde yaz.")).toBeVisible();
  await expect(page.getByLabel("Ad soyad")).toHaveValue("Ayşe Gül");

  await page.getByLabel("Telefon", { exact: true }).fill("0500 000 00 03");
  await page.getByRole("button", { name: "Numaramı bırak" }).click();
  await expect(page.getByRole("status")).toHaveText("Bu bir örnek sayfa, numaran kaydedilmedi.");
});

test("yayındaki profil veritabanından açılır, bozuk ve izinsiz bloklar atlanır", async ({ page, createProfile }) => {
  const { slug } = await createProfile({
    blocks: [
      ["about", { text: "Yirmi yıldır buradayım." }],
      ["listing_links", { links: "bozuk" }],
      ["iban", { note: "bu sektörde kapalı" }],
      ["location", { address: "", mapsUrl: null }],
    ],
  });
  const response = await page.goto(`/${slug}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Şule Işıkoğlu" })).toBeVisible();
  await expect(page).toHaveTitle("Şule Işıkoğlu");
  await expect(page.getByText("Yirmi yıldır buradayım.")).toBeVisible();
  await expect(page.getByText("Örnek Sokak No: 1")).toBeVisible();
  await expect(page.getByText("İlanlarım")).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
    "href",
    `https://wa.me/905000000002?text=${encodeURIComponent("Merhaba, kartınızdan ulaşıyorum.")}`,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await response!.text()).not.toContain("bu sektörde kapalı");
});

test("yayında olmayan ve hiç olmayan profil 404 verir", async ({ request, createProfile }) => {
  const { slug } = await createProfile({ published: false });
  expect((await request.get(`/${slug}`)).status()).toBe(404);
  expect((await request.get(`/${slug}-yok`)).status()).toBe(404);
  expect((await request.get("/K%C3%B6t%C3%BC.php")).status()).toBe(404);
});

test("eski adres yenisine 307 ile yönlenir", async ({ request, db, createProfile }) => {
  const { id, slug } = await createProfile();
  await db.query("update profiles set slug = $1 where id = $2", [`${slug}-yeni`, id]);
  const response = await request.get(`/${slug}`, { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe(`/${slug}-yeni`);
});

test("bırakılan numara kaydedilir, bot kaydı atlanır", async ({ page, db, createProfile }) => {
  const { id, slug } = await createProfile({ blocks: [["lead_form", {}]] });

  await page.goto(`/${slug}`);
  await page.locator('input[name="company_website"]').evaluate((input: HTMLInputElement) => (input.value = "spam"));
  await fillLead(page, "Bot", "0500 000 00 04");
  await expect(page.getByRole("status")).toBeVisible();

  await page.reload();
  await fillLead(page, "Çağrı Öz", "0500 000 00 05");
  await expect(page.getByRole("status")).toHaveText("Numaran iletildi, geri aranacaksın.");

  const { rows } = await db.query("select name, phone, note, notice_version from leads where profile_id = $1", [id]);
  expect(rows).toEqual([{ name: "Çağrı Öz", phone: "+905000000005", note: null, notice_version: NOTICE_VERSION }]);
});

test("aynı ziyaretçi saatte en fazla 5 numara bırakır", async ({ page, db, createProfile }) => {
  const { id, slug } = await createProfile({ blocks: [["lead_form", {}]] });
  await page.goto(`/${slug}`);
  for (let i = 0; i < 5; i++) {
    await fillLead(page, "Aynı Kişi", "0500 000 00 06");
    await expect(page.getByRole("status")).toBeVisible();
    await page.reload();
  }
  await fillLead(page, "Aynı Kişi", "0500 000 00 06");
  await expect(page.getByText("Çok sayıda deneme yapıldı.")).toBeVisible();
  const { rows } = await db.query("select count(*)::int as count from leads where profile_id = $1", [id]);
  expect(rows[0].count).toBe(5);
});

test("çalışma saatleri tek satırdır, dokununca bütün hafta açılır", async ({ page }) => {
  await page.goto("/demo/berber");
  await expect(page.getByText(/^Şu an (açık|kapalı)/)).toBeVisible();
  await expect(page.getByText("Pazartesi")).toBeHidden();
  await page.getByText("Çalışma saatleri").click();
  await expect(page.getByText("Pazartesi")).toBeVisible();
});

test("Türkçe harfler kelimenin kalanıyla aynı yazı tipi dosyasından gelir", async ({ page }) => {
  const files: string[] = [];
  page.on("request", (request) => { if (/\.woff2?(\?|$)/.test(request.url())) files.push(request.url()); });
  await page.goto("/demo/kuyumcu", { waitUntil: "networkidle" });
  // Sayfa yazısının üç kalınlığı ve karttaki ad. Diğer dillerin harfleri inmez.
  expect(new Set(files).size).toBe(4);
  expect(files.filter((file) => file.includes("-ext"))).toEqual([]);

  // Dosya inmiş olsa da harf içinde yoksa tarayıcı onu sessizce başka yazı tipiyle çizer.
  await page.evaluate(() => { document.body.innerHTML = '<p id="harfler">çğıöşü ÇĞİÖŞÜ âîû Işık Şahinoğlu</p>'; });
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("DOM.enable");
  await devtools.send("CSS.enable");
  const { root } = await devtools.send("DOM.getDocument");
  const { nodeId } = await devtools.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#harfler" });
  await expect.poll(async () => {
    const { fonts } = await devtools.send("CSS.getPlatformFontsForNode", { nodeId });
    return fonts.map((font) => [font.familyName, font.isCustomFont]);
  }).toEqual([["Kart Sans 100 400", true]]);
});

test("telefonda kart yukarıda kalınca iletişim düğmeleri altta durur, form ekrandayken çekilir", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/demo/emlak");
  const bar = page.getByRole("navigation", { name: "Hızlı iletişim" });
  await expect(page.getByRole("heading", { name: "İlanlarım" })).toBeVisible();
  await expect(bar).toHaveCount(0);
  await page.getByRole("heading", { name: "Hakkımda" }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 2000);
  await expect(bar.getByRole("link")).toHaveText(["WhatsApp", "Ara"]);
  // Son satır çubuğun altında kalmaz.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const last = await page.locator("footer").last().locator("p").last().boundingBox();
  expect(last!.y + last!.height).toBeLessThanOrEqual((await bar.boundingBox())!.y);

  await page.getByLabel("Telefon", { exact: true }).focus();
  await expect(bar).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(bar).toBeHidden();
});
