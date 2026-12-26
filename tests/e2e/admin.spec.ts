import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { deleteCards, expect, test } from "./fixtures";

const unique = (label: string) => `${label} ${randomBytes(4).toString("hex")}`;

test("profil açılır, hiçbir bölüm dolmadan yayınlanır, düzenlenen sayfa hemen güncellenir", async ({ adminPage: page, db }) => {
  const name = unique("Işıl Çağrı");
  try {
    await page.goto("/yonetim/profiller/yeni");
    await page.getByLabel("Ad soyad").fill(name);
    await page.getByLabel("Telefon").fill("12");
    await page.getByRole("button", { name: "Profili aç" }).click();
    await expect(page.getByText("Telefonu 05xx xxx xx xx biçiminde yazın.")).toBeVisible();
    await expect(page.getByLabel("Ad soyad")).toHaveValue(name);
    await page.getByLabel("Telefon").fill("0500 000 00 03");
    await page.getByRole("button", { name: "Profili aç" }).click();

    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    const slug = await page.getByLabel("Sayfa adresi").inputValue();
    expect(slug).toMatch(/^isil-cagri-/);
    expect((await page.request.get(`/${slug}`)).status()).toBe(404);

    await page.getByRole("button", { name: "Yayına al" }).click();
    await expect(page.getByRole("button", { name: "Yayından kaldır" })).toBeVisible();

    await page.getByRole("button", { name: "Yetki belgesi: düzenle" }).click();
    await page.getByLabel("Belge numarası").fill("1234567");
    await page.getByRole("button", { name: "Kaydet", exact: true }).nth(1).click();
    await expect(page.getByText("Kaydedildi.")).toBeVisible();

    const publicPage = await page.context().newPage();
    await publicPage.goto(`/${slug}`);
    await expect(publicPage.getByRole("heading", { level: 1 })).toHaveText(new RegExp(name.split(" ")[0]!));
    await expect(publicPage.getByText("1234567")).toBeVisible();

    // Yayındaki sayfada her bölüm kapatılabilir.
    await page.getByRole("switch", { name: "Yetki belgesi: sayfada göster" }).click();
    await expect(page.getByRole("switch", { name: "Yetki belgesi: sayfada göster" })).not.toBeChecked();
    await publicPage.reload();
    await expect(publicPage.getByText("1234567")).toHaveCount(0);

    await page.getByRole("textbox", { name: "Unvan" }).fill("Kıdemli Danışman");
    const details = page.locator("form").filter({ has: page.getByLabel("Hazır WhatsApp mesajı") });
    await details.getByRole("button", { name: "Kaydet" }).click();
    await expect(details.getByText("Kaydedildi.")).toBeVisible();
    await publicPage.reload();
    await expect(publicPage.getByText("Kıdemli Danışman").first()).toBeVisible();

    // Adres değişince eskisi yönlenir.
    await page.getByLabel("Sayfa adresi").fill("panel");
    await page.getByRole("button", { name: "Kaydet", exact: true }).last().click();
    await expect(page.getByText(/Bu adres kullanılamaz/)).toBeVisible();
    await page.getByLabel("Sayfa adresi").fill(`${slug}-yeni`);
    await page.getByRole("button", { name: "Kaydet", exact: true }).last().click();
    await expect(page.getByRole("link", { name: "Sayfayı aç" })).toHaveAttribute("href", `/${slug}-yeni`);
    await publicPage.goto(`/${slug}`);
    await expect(publicPage).toHaveURL(new RegExp(`/${slug}-yeni$`));

    // Yeni profil formu önceki kişinin bilgileriyle açılmaz.
    await page.getByRole("link", { name: "Profiller" }).click();
    await page.getByRole("link", { name: "Yeni profil" }).click();
    await expect(page.getByRole("textbox", { name: "Ad soyad" })).toHaveValue("");
    await page.goBack();
    await page.getByRole("link", { name }).click();

    await page.getByRole("button", { name: "Yayından kaldır" }).click();
    await expect(page.getByRole("button", { name: "Yayına al" })).toBeVisible();
    expect((await page.request.get(`/${slug}-yeni`)).status()).toBe(404);
  } finally {
    await db.query("delete from profiles where full_name = $1", [name]);
  }
});

test("bölümler taşınır, kapatılır, listeli formlar hatayı gösterip kaydeder, okunamayan veri korunur", async ({ adminPage: page, createProfile, db }) => {
  const { id, slug } = await createProfile({
    blocks: [["about", { text: "Birinci bölüm" }], ["campaign", { bozuk: true }], ["listing_links", { links: [] }]],
  });
  await page.goto(`/yonetim/profiller/${id}`);
  const headings = page.getByRole("listitem").getByRole("heading", { level: 3 });
  await expect(headings.first()).toHaveText("Hakkımda");
  await page.getByRole("button", { name: "Hakkımda: aşağı taşı" }).click();
  await expect(headings.nth(1)).toHaveText("Hakkımda");
  const { rows } = await db.query("select type, data from profile_blocks where profile_id = $1 order by position", [id]);
  expect(rows.map((row) => row.type)).toEqual(["campaign", "about", "listing_links"]);
  expect(rows[0].data).toEqual({ bozuk: true });

  await page.getByRole("button", { name: /^İlan.*: düzenle$/ }).click();
  await page.getByRole("button", { name: "Başka link ekle" }).click();
  await page.getByLabel("Başlık").fill("Satılık portföyüm");
  await page.getByLabel("Adres", { exact: true }).first().fill("javascript:alert(1)");
  const form = page.locator("form").filter({ has: page.getByLabel("Başlık") });
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("https:// ile başlayan geçerli bir adres yazın.")).toBeVisible();
  await form.getByLabel("Adres").fill("example.com/ilanlar");
  await form.getByLabel("Sahibinden linki").fill("ornek.sahibinden.com");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect(form.getByText("Kaydedildi.")).toBeVisible();
  await page.goto(`/${slug}`);
  await expect(page.getByRole("link", { name: /Satılık portföyüm/ })).toHaveAttribute("href", "https://example.com/ilanlar");
  await expect(page.getByRole("link", { name: /Sahibinden ilanlarım/ })).toHaveAttribute("href", "https://ornek.sahibinden.com");
});

test("kart: üretilir, matbaa dosyası iner, bağlanır, kapatılır, aktarılır", async ({ adminPage: page, createProfile, db }) => {
  const batch = unique("e2e parti");
  const [first, second] = [await createProfile(), await createProfile()];
  try {
    await page.goto("/yonetim/kartlar");
    await page.getByLabel("Adet").fill("2");
    await page.getByLabel("Parti adı").fill(batch);
    await page.getByRole("button", { name: "Üret" }).click();
    await expect(page.getByText("2 kart üretildi.")).toBeVisible();

    await page.goto(`/yonetim/kartlar?ara=${encodeURIComponent(batch)}`);
    await expect(page.getByRole("row")).toHaveCount(3);
    const { rows: cards } = await db.query<{ code: string }>("select code from cards where batch = $1 order by code", [batch]);
    const code = cards[0]!.code;

    await page.getByRole("checkbox", { name: "Hepsini seç" }).click();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Matbaa dosyasını indir" }).click()]);
    const zip = unzipSync(readFileSync(await download.path()));
    expect(Object.keys(zip).sort()).toEqual(["liste.csv", ...cards.map((card) => `qr/${card.code}.svg`)].sort());
    expect(new TextDecoder().decode(zip["liste.csv"])).toContain(`http://localhost:3100/k/${code}?s=q`);

    // Profil sayfasından bağlanır.
    await page.goto(`/yonetim/profiller/${first.id}`);
    await page.getByLabel("Kart kodu").fill(code.toLowerCase());
    await page.getByRole("button", { name: "Kart bağla" }).click();
    await expect(page.getByRole("link", { name: code })).toBeVisible();
    const target = async () => (await page.request.get(`/k/${code}`, { maxRedirects: 0 })).headers().location;
    expect(await target()).toMatch(new RegExp(`/${first.slug}$`));

    // Bağlı kart profil sayfasından sessizce başkasına geçmez.
    await page.goto(`/yonetim/profiller/${second.id}`);
    await page.getByLabel("Kart kodu").fill(code);
    await page.getByRole("button", { name: "Kart bağla" }).click();
    await expect(page.getByText(/Bu kart bir profile bağlı/)).toBeVisible();

    await page.goto(`/yonetim/kartlar/${code}`);
    await page.getByRole("button", { name: "Yazıldı işaretle" }).click();
    await expect(page.getByRole("button", { name: "Yazıldı ✓" })).toBeVisible();
    await page.getByRole("button", { name: "Kartı kapat" }).click();
    await expect(page.getByRole("button", { name: "Kartı yeniden aç" })).toBeVisible();
    expect(await target()).not.toContain(first.slug);
    await page.getByLabel("Aktarılacak profilin adresi").fill(second.slug);
    await page.getByRole("button", { name: "Kartı aktar" }).click();
    await expect(page.getByLabel("Aktarılacak profilin adresi")).toHaveValue("");
    expect(await target()).toMatch(new RegExp(`/${second.slug}$`));
  } finally {
    await deleteCards(db, "batch", [batch]);
  }
});

test("organizasyon açılır, Excel listesi önizlenir, onaydan sonra kaydedilir", async ({ adminPage: page, db }) => {
  const name = unique("Çınar Şirketi");
  try {
    await page.goto("/yonetim/organizasyonlar/yeni");
    await page.getByLabel("Ad", { exact: true }).fill(name);
    await page.getByLabel("Adres").fill("Örnek Sokak No: 5");
    await page.getByRole("button", { name: "Organizasyonu ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    // Türkçe Excel'in varsayılan kaydı: windows-1254, noktalı virgül.
    const csv = "Ad;Unvan;Telefon;E-posta\r\nŞule Işık;Müdür;0500 000 00 01;\r\nHatalı Kişi;;123;\r\nGökçe Şahin;;;\r\n";
    const special: Record<string, number> = { Ş: 0xde, ş: 0xfe, ı: 0xfd, ğ: 0xf0, İ: 0xdd, Ğ: 0xd0 };
    const buffer = Buffer.from([...csv].map((letter) => special[letter] ?? letter.charCodeAt(0)));
    await page.getByLabel("CSV dosyası").setInputFiles({ name: "liste.csv", mimeType: "text/csv", buffer });
    await expect(page.getByText(/2 kişi eklenecek, 1 hatalı satır atlanacak/)).toBeVisible();
    await expect(page.getByRole("row", { name: /Hatalı Kişi/ })).toContainText("Telefon: Telefonu 05xx xxx xx xx biçiminde yazın.");
    const count = async () => Number((await db.query(
      "select count(*) from profiles p join organizations o on o.id = p.organization_id where o.name = $1", [name],
    )).rows[0].count);
    expect(await count()).toBe(0);

    await page.getByRole("button", { name: "2 kişiyi ekle" }).click();
    await expect(page.getByText("2 kişi eklendi. Sayfaları henüz yayında değil.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Şule Işık" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Gökçe Şahin" })).toBeVisible();
    expect(await count()).toBe(2);
  } finally {
    await db.query("delete from profiles where organization_id in (select id from organizations where name = $1)", [name]);
    await db.query("delete from organizations where name = $1", [name]);
  }
});

test("kalıcı silme: adres yazılmadan silmez, sonra kişiden iz kalmaz ve kartı kapanır", async ({ adminPage: page, accounts, createProfile, createCard, request, db }) => {
  const { user } = await accounts.create();
  const { id, slug } = await createProfile({ sector: "berber", blocks: [["iban", {}]] });
  const code = await createCard(id);
  await db.query("update profiles set owner_id = $1 where id = $2", [user.id, id]);
  await db.query("insert into bank_accounts (profile_id, iban, holder_name, created_by) values ($1, 'TR330006100519786457841326', 'Şule Işıkoğlu', $2)", [id, user.id]);
  await db.query("insert into leads (profile_id, name, phone, notice_version) values ($1, 'Ziyaretçi', '+905000000009', 'test')", [id]);
  await db.query("update cards set note = 'Şule Hanım' where code = $1", [code]);
  expect((await request.get(`/${slug}`)).status()).toBe(200);

  await page.goto(`/yonetim/profiller/${id}`);
  await page.getByLabel("Onay").fill("yanlis-adres");
  await page.getByRole("button", { name: "Kalıcı olarak sil" }).click();
  await expect(page.getByText(`Onaylamak için ${slug} yazın.`)).toBeVisible();
  expect((await db.query("select 1 from profiles where id = $1", [id])).rowCount).toBe(1);

  await page.getByLabel("Onay").fill(slug);
  await page.getByRole("button", { name: "Kalıcı olarak sil" }).click();
  await expect(page).toHaveURL(/\/yonetim\/profiller$/);
  const { rows: [left] } = await db.query(
    `select (select count(*) from profiles where id = $1)::int as profil, (select count(*) from auth.users where id = $2)::int as hesap,
       (select count(*) from bank_accounts where profile_id = $1)::int as iban, (select count(*) from leads where profile_id = $1)::int as numara`,
    [id, user.id],
  );
  expect(left).toEqual({ profil: 0, hesap: 0, iban: 0, numara: 0 });
  expect((await db.query("select status, profile_id, note from cards where code = $1", [code])).rows).toEqual([{ status: "disabled", profile_id: null, note: null }]);
  expect((await request.get(`/${slug}`)).status()).toBe(404);
  expect((await request.get(`/k/${code}`, { maxRedirects: 0 })).headers().location).toContain("/kart/kullanilamiyor");
});

test("yönetim ekranları 360 px'te taşmaz, düğmeler parmakla basılabilir", async ({ adminPage: page, createProfile, createCard }) => {
  const { id } = await createProfile();
  const code = await createCard(id);
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/yonetim/kartlar", `/yonetim/kartlar/${code}`, "/yonetim/profiller", `/yonetim/profiller/${id}`, "/yonetim/profiller/yeni", "/yonetim/organizasyonlar", "/giris"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Başlık yükleniyor ekranında da vardır, ölçmeden önce sayfanın kendisi beklenir.
    await expect(page.getByText("Yükleniyor…")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(360);
    const small = await page.locator("main button:not([role=switch], [role=checkbox]), main input:not([type=hidden], .sr-only), header a").evaluateAll((elements) =>
      elements.filter((element) => element.getBoundingClientRect().height < 44).map((element) => element.outerHTML.slice(0, 120)));
    expect(small, path).toEqual([]);
  }
});

test("düzenleme formları herkese açık sayfaya inmez", async ({ page, createProfile }) => {
  const { slug } = await createProfile({ blocks: [["trade_license", { number: "1", businessName: "Deneme" }]] });
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.url().includes(".js")) scripts.push(response.text());
  });
  await page.goto(`/${slug}`, { waitUntil: "networkidle" });
  const code = (await Promise.all(scripts)).join("\n");
  expect(scripts.length).toBeGreaterThan(0);
  // Paketin tamamı hata mesajına dökülmesin diye toContain yerine includes.
  expect(code.includes("Belgedeki işletme adı"), "form pakete girmiş").toBe(false);
  expect(code.includes("useFieldArray"), "React Hook Form pakete girmiş").toBe(false);
  expect(await page.content()).not.toContain("--muted-foreground");
});
