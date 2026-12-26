import type pg from "pg";
import { expect, menu, openAsOwner, signIn, test } from "./fixtures";

const addLead = (db: pg.Pool, profileId: string, name: string, note: string | null = null) => db.query(
  "insert into leads (profile_id, name, phone, note, notice_version) values ($1, $2, '+905000000009', $3, 'test')", [profileId, name, note],
);

test("kart sahibi bilgisini, bölümünü ve rengini değiştirir, sayfası hemen güncellenir", async ({ page, accounts, createProfile, db, request }) => {
  const { slug } = await openAsOwner({ page, accounts, createProfile, db }, {
    blocks: [["trade_license", { number: "1234567", businessName: "Deneme Emlak" }], ["about", { text: "Eski tanıtım" }]],
  });
  const publicHtml = async () => (await request.get(`/${slug}`)).text();
  expect(await publicHtml()).toContain("Eski tanıtım");

  await menu(page, "Bilgilerim").click();
  await page.getByLabel("Telefon").fill("12");
  await page.getByLabel("Unvan").fill("Kıdemli Danışman");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByText("Telefonu 05xx xxx xx xx biçiminde yazın.")).toBeVisible();
  await page.getByLabel("Telefon").fill("0500 000 00 07");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByText("Kaydedildi.")).toBeVisible();
  expect(await publicHtml()).toContain("Kıdemli Danışman");

  await menu(page, "Sayfam").click();
  await page.getByRole("button", { name: "Hakkımda: düzenle" }).click();
  const form = page.locator("li form");
  await form.getByRole("textbox").fill("Yeni tanıtım");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Kaydedildi.")).toBeVisible();
  expect(await publicHtml()).toContain("Yeni tanıtım");

  // Hiç eklenmemiş bölüm açılır, bölüm taşınır, her bölüm kapatılabilir.
  await page.getByRole("switch", { name: "Duyuru: sayfada göster" }).click();
  await expect(page.getByRole("switch", { name: "Duyuru: sayfada göster" })).toBeChecked();
  await expect(page.getByRole("button", { name: "Duyuru: yukarı taşı" })).toBeEnabled();
  await page.getByRole("button", { name: "Hakkımda: yukarı taşı" }).click();
  await expect(page.getByRole("listitem").getByRole("heading", { level: 3 }).first()).toHaveText("Hakkımda");
  await page.getByRole("switch", { name: "Yetki belgesi: sayfada göster" }).click();
  await expect(page.getByRole("switch", { name: "Yetki belgesi: sayfada göster" })).not.toBeChecked();

  // Önizleme telefonda düğmeyle açılır, geniş ekranda yanda durur.
  const showPreview = page.getByRole("button", { name: "Önizleme" });
  if (await showPreview.isVisible()) await showPreview.click();
  await expect(page.frameLocator("iframe").getByText("Yeni tanıtım")).toBeVisible();

  await menu(page, "Görünüm").click();
  await page.getByText("Bordo").click();
  await expect(page.getByRole("radio", { name: "Bordo" })).toBeChecked();
  await expect.poll(async () => (await db.query("select palette from profiles where slug = $1", [slug])).rows[0].palette).toBe("bordo");
});

test("güzellik salonunda tıbbi işlem yazılınca kayıt durmaz, uyarı çıkar ve yönetici görür", async ({ page, adminPage, accounts, createProfile, db }) => {
  const { id } = await openAsOwner({ page, accounts, createProfile, db }, { sector: "guzellik", blocks: [["services", { items: [] }]] });
  await menu(page, "Sayfam").click();
  await page.getByRole("button", { name: "Hizmetler ve fiyatlar: düzenle" }).click();
  const form = page.locator("li form");
  await form.getByRole("button", { name: "Hizmet ekle" }).click();
  await form.getByLabel("Hizmet", { exact: true }).fill("BOTOKS uygulaması");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Kaydedildi. Dikkat (botoks): Güzellik salonları tıbbi işlem tanıtamaz.")).toBeVisible();
  const { rows: [block] } = await db.query("select data, flagged_terms from profile_blocks where profile_id = $1 and type = 'services'", [id]);
  expect(block.data.items).toHaveLength(1);
  expect(block.flagged_terms).toEqual(["botoks"]);
  await adminPage.goto(`/yonetim/profiller/${id}`);
  await expect(adminPage.getByText("Sakıncalı ifade: botoks")).toBeVisible();
});

test("spor salonu sahibi ders ve paket ekler, sayfada görünür", async ({ page, accounts, createProfile, db }) => {
  const { slug } = await openAsOwner({ page, accounts, createProfile, db }, {
    sector: "spor-salonu", blocks: [["class_schedule", { classes: [] }], ["packages", { items: [] }]],
  });
  await menu(page, "Sayfam").click();
  await page.getByRole("button", { name: "Ders programı: düzenle" }).click();
  const form = page.locator("li form");
  await form.getByRole("button", { name: "Ders ekle" }).click();
  await form.getByLabel("Ders", { exact: true }).fill("Yüzme");
  await form.getByLabel("Başlangıç").fill("18:00");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("En az bir gün seçin.")).toBeVisible();
  await form.getByLabel("Salı").check();
  await form.getByLabel("Perşembe").check();
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Kaydedildi.")).toBeVisible();
  await page.getByRole("button", { name: "Ders programı: formu kapat" }).click();

  await page.getByRole("button", { name: "Paketler: düzenle" }).click();
  await form.getByRole("button", { name: "Paket ekle" }).click();
  await form.getByLabel("Paket adı").fill("Aylık");
  await form.getByLabel("Fiyat (TL)").fill("1800");
  await form.getByLabel("Neler dahil").fill("Havuz\nSauna");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Kaydedildi.")).toBeVisible();

  // 24 Aralık 2026 perşembe
  await page.clock.setFixedTime(new Date("2026-12-24T09:00:00Z"));
  await page.goto(`/${slug}`);
  await expect(page.getByRole("region", { name: "Perşembe", exact: true }).getByText("Yüzme")).toBeVisible();
  await expect(page.getByText("1.800 TL")).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: /^Sauna$/ })).toBeVisible();
});

test("toptancı ürün ve firma bilgisi ekler, WhatsApp'ı yoksa ürün seçilemez", async ({ page, accounts, createProfile, db }) => {
  const { slug } = await openAsOwner({ page, accounts, createProfile, db }, {
    sector: "toptanci", blocks: [["catalog", { items: [], catalogUrl: null }], ["company_info", { legalName: "", taxOffice: "", taxNumber: "", regions: "" }]],
  });
  await menu(page, "Sayfam").click();
  await page.getByRole("button", { name: "Ürün kataloğu: düzenle" }).click();
  const form = page.locator("li form");
  await form.getByRole("button", { name: "Ürün ekle" }).click();
  await form.getByLabel("Ürün", { exact: true }).fill("Kraft çanta");
  await form.getByLabel("Kolideki adet").fill("1.250");
  await form.getByLabel("Bir adedin fiyatı (TL)").fill("altı lira");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Fiyatı rakamla yazın, örneğin 12,50.")).toBeVisible();
  await form.getByLabel("Bir adedin fiyatı (TL)").fill("6,25");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Kaydedildi.")).toBeVisible();
  await page.getByRole("button", { name: "Ürün kataloğu: formu kapat" }).click();

  await page.getByRole("button", { name: "Firma bilgileri: düzenle" }).click();
  await form.getByLabel("Vergi numarası").fill("12345678901");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText(/T\.C\. kimlik numaranızı yazmayın/)).toBeVisible();
  await form.getByLabel("Vergi numarası").fill("1234567890");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Kaydedildi.")).toBeVisible();

  await page.goto(`/${slug}`);
  await expect(page.getByText("6,25 TL/adet")).toBeVisible();
  await expect(page.getByText("1.250/koli")).toBeVisible();
  await expect(page.getByText("1234567890")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Kraft çanta" })).toBeVisible();

  await page.goto("/panel/bilgilerim");
  await page.getByLabel("WhatsApp", { exact: true }).fill("");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByText("Kaydedildi.")).toBeVisible();
  await page.goto(`/${slug}`);
  await expect(page.getByText("Kraft çanta")).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
});

test("galeri hiçbir bölüm dolmadan yayına alınır", async ({ adminPage, createProfile, request }) => {
  const { id, slug } = await createProfile({ sector: "galeri", published: false });
  await adminPage.goto(`/yonetim/profiller/${id}`);
  await adminPage.getByRole("button", { name: "Yayına al" }).click();
  await expect(adminPage.getByRole("button", { name: "Yayından kaldır" })).toBeVisible();
  expect((await request.get(`/${slug}`)).status()).toBe(200);
});

test("avukat: uzmanlık ifadesi, serbest unvan ve ad dışı adres kabul edilmez", async ({ adminPage, createProfile, request }) => {
  const { id } = await createProfile({ sector: "avukat", published: false, blocks: [["lawyer_info", {
    academicTitle: "", barAssociation: "Örnek Barosu", barNumber: "123", unionNumber: "4567", startedOn: null,
    university: "", languages: "", areas: "İş hukuku", email: "", kep: "",
  }]] });
  await adminPage.goto(`/yonetim/profiller/${id}`);
  await expect(adminPage.getByLabel("WhatsApp")).toHaveCount(0);
  await adminPage.getByRole("button", { name: "Yayına al" }).click();
  await expect(adminPage.getByText(/unvan yalnızca “Avukat” olabilir.*yalnızca kişinin adından/)).toBeVisible();

  await adminPage.getByLabel("Unvan", { exact: true }).fill("Avukat");
  await adminPage.getByRole("button", { name: "Kaydet", exact: true }).first().click();
  await expect(adminPage.getByText("Kaydedildi.")).toBeVisible();

  await adminPage.getByRole("button", { name: "Avukat bilgileri: düzenle" }).click();
  const block = adminPage.locator("li form");
  await block.getByLabel("Faaliyet alanları").fill("Ceza hukuku uzmanı");
  await block.getByRole("button", { name: "Kaydet" }).click();
  await expect(block.getByText("Reklam yasağı nedeniyle “uzman” ifadesi yazılamaz.")).toBeVisible();

  const address = adminPage.getByLabel("Sayfa adresi");
  const placement = adminPage.locator("form").filter({ has: address });
  await address.fill("en-iyi-avukat");
  await placement.getByRole("button", { name: "Kaydet" }).click();
  await expect(placement.getByText(/yalnızca kişinin adından oluşabilir/)).toBeVisible();
  const slug = `sule-isikoglu-${Date.now()}`;
  await address.fill(slug);
  await placement.getByRole("button", { name: "Kaydet" }).click();
  await expect(placement.getByText("Kaydedildi.")).toBeVisible();

  await adminPage.getByRole("button", { name: "Yayına al" }).click();
  await expect(adminPage.getByRole("button", { name: "Yayından kaldır" })).toBeVisible();
  const html = await (await request.get(`/${slug}`)).text();
  expect(html).toContain("İş hukuku");
  expect(html).not.toMatch(/wa\.me|ürünüdür/);
});

test("doktor: meslek bilgisi yazılır, fiyat uyarılır, sayfada güncelleme tarihi görünür", async ({ adminPage, createProfile, page }) => {
  const { id, slug } = await createProfile({ sector: "doktor", blocks: [["health_info", {
    specialty: "", subspecialty: "", academicTitle: "", university: "", languages: "", trainings: "", memberships: "",
  }]] });
  await adminPage.goto(`/yonetim/profiller/${id}`);
  await adminPage.getByRole("button", { name: "Meslek bilgileri: düzenle" }).click();
  const block = adminPage.locator("li form");
  await block.getByLabel("Uzmanlık").fill("İç hastalıkları");
  await block.getByLabel("Eğitim ve belgeler").fill("Ultrason eğitimi\nMuayenede indirim");
  await block.getByRole("button", { name: "Kaydet" }).click();
  await expect(block.getByText(/Kaydedildi. Dikkat \(indirim\): Sağlık tanıtım kuralları/)).toBeVisible();

  await page.goto(`/${slug}`);
  await expect(page.getByRole("region", { name: "Meslek bilgileri" })).toContainText("İç hastalıkları");
  await expect(page.getByRole("region", { name: "Eğitim ve belgeler" }).getByRole("listitem")).toHaveCount(2);
  const today = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date());
  await expect(page.getByText(`Son güncelleme: ${today}`)).toBeVisible();
});

test("özet: okutmaları ve yeni numaraları sayar, taslak sayfada yayını bizim alacağımızı söyler", async ({ page, accounts, createProfile, createCard, db }) => {
  const { id, slug } = await openAsOwner({ page, accounts, createProfile, db });
  const { rows: [card] } = await db.query("select id from cards where code = $1", [await createCard(id)]);
  const scan = (source: string, age: string) => db.query(
    `insert into scans (card_id, profile_id, source, device, visitor_hash, created_at) values ($1, $2, $3, 'ios', 'test', now() - $4::interval)`,
    [card.id, id, source, age],
  );
  await Promise.all([scan("nfc", "0"), scan("nfc", "0"), scan("qr", "0"), scan("qr", "40 days"), addLead(db, id, "Deneme Kişi")]);

  await page.reload();
  // Üç okutma: ikisi yaklaştırma, biri QR. 40 gün önceki sayılmaz.
  await expect(page.getByRole("definition")).toHaveText(["3", "2 yaklaştırma1 QR kod", "3", "2 yaklaştırma1 QR kod"]);
  await expect(page.getByRole("link", { name: "1 yeni numara var" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sayfamı gör" })).toHaveAttribute("href", `/${slug}`);

  await db.query("update profiles set is_published = false where id = $1", [id]);
  await page.reload();
  await expect(page.getByText("Yayında değil")).toBeVisible();
  await expect(page.getByText(/Sayfanızı biz yayına alıyoruz/)).toBeVisible();
});

test("numara bırakanlar: aranır, işaretlenir, onaydan sonra silinir", async ({ page, accounts, createProfile, db }) => {
  const { id } = await openAsOwner({ page, accounts, createProfile, db }, { blocks: [["lead_form", {}]] });
  await menu(page, "Numaralar").click();
  await expect(page.getByText(/Henüz numara bırakan yok/)).toBeVisible();

  await addLead(db, id, "Gökçe Şahin", "3+1 arıyorum\nKadıköy olsun");
  await addLead(db, id, "İpek Çağ");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Aranacaklar" })).toBeVisible();
  await expect(page.getByText("3+1 arıyorum")).toBeVisible();
  await expect(page.getByRole("link", { name: "Gökçe Şahin: ara" })).toHaveAttribute("href", "tel:+905000000009");
  await expect(page.getByRole("link", { name: "Gökçe Şahin: WhatsApp'tan yaz" })).toHaveAttribute("href", /^https:\/\/wa\.me\/905000000009\?text=Merhaba/);

  await page.getByRole("button", { name: "Gökçe Şahin: arandı işaretle" }).click();
  await expect(page.getByRole("heading", { name: "Arananlar" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Gökçe Şahin: aranmadı işaretle" })).toBeVisible();

  await page.getByRole("button", { name: "İpek Çağ: sil" }).click();
  await page.getByRole("button", { name: "Vazgeç" }).click();
  await expect(page.getByRole("heading", { name: "İpek Çağ" })).toBeVisible();
  await page.getByRole("button", { name: "İpek Çağ: sil" }).click();
  await page.getByRole("button", { name: "Evet, sil" }).click();
  await expect(page.getByRole("heading", { name: "İpek Çağ" })).toHaveCount(0);
  const { rows } = await db.query("select name, status from leads where profile_id = $1", [id]);
  expect(rows).toEqual([{ name: "Gökçe Şahin", status: "contacted" }]);
});

test("kart sahibi başkasının sayfasını göremez, isteği değiştirse de düzenleyemez", async ({ page, accounts, createProfile, db }) => {
  const own = await openAsOwner({ page, accounts, createProfile, db });
  const other = await createProfile({ published: false });
  await page.goto(`/onizleme/${other.id}`);
  await expect(page.getByRole("heading", { name: "Şule Işıkoğlu" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.goto("/panel/gorunum");
  let changed = 0;
  await page.route("**/panel/gorunum", (route) => {
    const body = route.request().postData();
    if (!body?.includes(own.id)) return route.continue();
    changed++;
    return route.continue({ postData: body.replaceAll(own.id, other.id) });
  });
  const response = page.waitForResponse((candidate) => candidate.request().method() === "POST");
  await page.getByText("Bordo").click();
  await response;
  expect(changed).toBe(1);
  const { rows } = await db.query("select palette from profiles where id = any($1)", [[own.id, other.id]]);
  expect(rows).toEqual([{ palette: "zeytin" }, { palette: "zeytin" }]);
});

test("bağlı profili olmayan hesap açıklama görür, yönetici panele değil yönetime gider", async ({ page, adminPage, accounts }) => {
  const { user, password } = await accounts.create();
  await signIn(page, user.email!, password);
  await expect(page.getByText(/Hesabınıza bağlı bir sayfa yok/)).toBeVisible();
  await page.goto("/panel/sayfam");
  await expect(page).toHaveURL(/\/panel$/);
  await adminPage.goto("/panel/bilgilerim");
  await expect(adminPage).toHaveURL(/\/yonetim\/profiller$/);
});

test("panel 360 px'te taşmaz, düğmeler parmakla basılabilir", async ({ page, accounts, createProfile, db }) => {
  const { id } = await openAsOwner({ page, accounts, createProfile, db });
  await addLead(db, id, "Çok Uzun Adlı Bir Ziyaretçi Kişisi", "uzunbirkelime".repeat(8));
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/panel", "/panel/bilgilerim", "/panel/sayfam", "/panel/gorunum", "/panel/numaralar"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Başlık yükleniyor ekranında da vardır, ölçmeden önce sayfanın kendisi beklenir.
    await expect(page.getByText("Yükleniyor…")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(360);
    const small = await page.locator("main button:not([role=switch]), main li a, main input:not([type=hidden], .sr-only), nav a").evaluateAll((elements) =>
      elements.filter((element) => element.getBoundingClientRect().height < 44).map((element) => element.outerHTML.slice(0, 120)));
    expect(small, path).toEqual([]);
  }
});

test("bölüm taşınınca aradaki kapalı bölüm atlanır, boş bölüm açılınca formu da açılır", async ({ page, accounts, createProfile, db }) => {
  const { id } = await openAsOwner({ page, accounts, createProfile, db }, { blocks: [["about", { text: "Tanıtım" }], ["campaign", {}], ["listing_links", { links: [] }]] });
  await db.query("update profile_blocks set is_visible = false where profile_id = $1 and type = 'campaign'", [id]);
  // Özet eksik bölümü söyler ve doldurulacağı yere götürür.
  await page.goto("/panel");
  await page.getByRole("link", { name: /Boş bölümleri doldurun/ }).click();
  await page.getByRole("button", { name: "Hakkımda: aşağı taşı" }).click();
  await expect(page.getByRole("listitem").getByRole("heading", { level: 3 }).nth(1)).toHaveText("Hakkımda");
  await expect(page.getByRole("button", { name: "Hakkımda: aşağı taşı" })).toBeDisabled();

  await page.getByRole("switch", { name: "Yetki belgesi: sayfada göster" }).click();
  await expect(page.getByRole("button", { name: "Yetki belgesi: formu kapat" })).toBeVisible();
});
