import type { Page } from "@playwright/test";
import type pg from "pg";
import { expect, menu, openAsOwner, test } from "./fixtures";
import { receiveMail } from "./mail-server";

// Yayımlanmış örnek IBAN'lar.
const FIRST = { iban: "TR330006100519786457841326", shown: "TR33 0006 1005 1978 6457 8413 26" };
const SECOND = { iban: "TR320010009999901234567890", shown: "TR32 0010 0099 9990 1234 5678 90" };
const BARBER = { sector: "berber", blocks: [["iban", {}]] as [string, object][] };

const addAccount = (db: pg.Pool, profileId: string, ownerId: string, iban: string) => db.query(
  "insert into bank_accounts (profile_id, iban, holder_name, created_by) values ($1, $2, 'Şule Işıkoğlu', $3)", [profileId, iban, ownerId],
);

async function fillAccount(page: Page, iban: string) {
  await page.getByLabel("Hesap sahibinin adı").fill("Şule Işıkoğlu");
  await page.getByLabel("IBAN", { exact: true }).fill(iban);
  await page.getByLabel(/Bu hesap bana veya işletmeme aittir/).check();
  await page.getByRole("button", { name: "Devam et" }).click();
}

async function confirm(page: Page, password: string) {
  await page.getByLabel("Şifreniz").fill(password);
  await page.getByRole("button", { name: "Evet, doğru" }).click();
}

test("kart sahibi IBAN'ını değiştirir: yanlış şifre reddedilir, doğru şifreyle sayfa yenisini gösterir, e-posta gider", async ({ page, accounts, createProfile, db, request }, info) => {
  const { id, slug, user, password } = await openAsOwner({ page, accounts, createProfile, db }, BARBER);
  await addAccount(db, id, user.id, FIRST.iban);
  // Posta sunucusu tek kapı kullanır, bir projede yeterli.
  const inbox = info.project.name === "desktop" ? await receiveMail(user.email!) : null;
  try {
    await menu(page, "IBAN").click();
    await expect(page.getByText(FIRST.shown)).toBeVisible();
    await fillAccount(page, SECOND.iban.replace(/0$/, "1"));
    await expect(page.getByText(/^IBAN hatalı/)).toBeVisible();
    await fillAccount(page, SECOND.shown);

    await expect(page.getByRole("heading", { name: "Doğru mu?" })).toBeFocused();
    await expect(page.getByText(SECOND.shown)).toBeVisible();
    await confirm(page, "yanlis-sifre");
    await expect(page.getByText("Şifre hatalı.")).toBeVisible();
    const stored = async () => (await db.query("select iban from bank_accounts where profile_id = $1", [id])).rows;
    expect(await stored()).toEqual([{ iban: FIRST.iban }]);

    await confirm(page, password);
    await expect(page.getByText("IBAN'ınız kaydedildi.")).toBeVisible();
    // Eski IBAN hiçbir yerde kalmaz.
    expect(await stored()).toEqual([{ iban: SECOND.iban }]);
    if (inbox) {
      const mail = await inbox.mail;
      expect(mail).toContain("7890");
      expect(mail.replace(/\s/g, "")).not.toContain(SECOND.iban.slice(-8));
    }
  } finally {
    await inbox?.close();
  }

  for (const path of [`/${slug}`, `/api/vcard/${slug}`]) {
    const text = (await (await request.get(path)).text()).replace(/\s/g, "");
    expect(text).toContain("Işıkoğlu");
    for (const { iban } of [FIRST, SECOND]) expect(text).not.toContain(iban.slice(4));
  }
  await page.goto(`/${slug}`);
  await page.getByRole("button", { name: "IBAN'ı göster" }).click();
  await expect(page.getByText(SECOND.shown)).toBeVisible();
  await expect(page.getByText(FIRST.shown)).toHaveCount(0);

  // Kaldırınca bölüm sayfadan kalkar.
  await page.goto("/panel/iban");
  await page.getByRole("button", { name: /IBAN'ı kaldır$/ }).click();
  await page.getByRole("button", { name: "Evet, kaldır" }).click();
  await expect(page.getByText("Henüz IBAN eklemediniz.")).toBeVisible();
  expect((await db.query("select 1 from bank_accounts where profile_id = $1", [id])).rowCount).toBe(0);
  expect(await (await request.get(`/${slug}`)).text()).not.toContain("IBAN");
});

test("ziyaretçi IBAN'ı ve adı ayrı kopyalar, hız sınırı dolunca IBAN açılmaz", async ({ page, context, accounts, createProfile, db }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { user } = await accounts.create();
  const { id, slug } = await createProfile(BARBER);
  await db.query("update profiles set owner_id = $1 where id = $2", [user.id, id]);
  await addAccount(db, id, user.id, FIRST.iban);

  await page.goto(`/${slug}`);
  await page.getByRole("button", { name: "IBAN'ı göster" }).click();
  await expect(page.getByRole("list", { name: "Hesaplar" })).toBeFocused();
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.getByRole("button", { name: "IBAN'ı kopyala" }).click();
  await expect(page.getByRole("status")).toHaveText("IBAN kopyalandı.");
  expect(await clipboard()).toBe(FIRST.iban);
  await page.getByRole("button", { name: "Adı kopyala" }).click();
  await expect(page.getByRole("status")).toHaveText("Ad kopyalandı.");
  expect(await clipboard()).toBe("Şule Işıkoğlu");

  await db.query("update rate_limits set hits = 100000 where key = $1", [`iban:${id}`]);
  await page.reload();
  await page.getByRole("button", { name: "IBAN'ı göster" }).click();
  await expect(page.getByText(/Çok sayıda deneme yapıldı/)).toBeVisible();
  await expect(page.getByText(FIRST.shown)).toHaveCount(0);
});

test("yönetici IBAN'ı gizler: sayfadan kalkar, kart sahibi ekleyemez, açık kalmış sayfa da göstermez", async ({ page, adminPage, accounts, createProfile, db, request, browser }) => {
  const { id, slug, user } = await openAsOwner({ page, accounts, createProfile, db }, BARBER);
  await addAccount(db, id, user.id, FIRST.iban);
  const visitor = await browser.newPage();
  await visitor.goto(`http://localhost:3100/${slug}`);

  await adminPage.goto(`/yonetim/profiller/${id}`);
  await expect(adminPage.getByText(FIRST.shown)).toBeVisible();
  await expect(adminPage.getByLabel("Hesap sahibinin adı")).toHaveCount(0);
  await adminPage.getByRole("button", { name: "IBAN'ı gizle" }).click();
  await expect(adminPage.getByRole("button", { name: "IBAN'ı yeniden göster" })).toBeVisible();

  await visitor.getByRole("button", { name: "IBAN'ı göster" }).click();
  await expect(visitor.getByText("Bu sayfada artık IBAN yok.")).toBeVisible();
  await visitor.close();
  expect(await (await request.get(`/${slug}`)).text()).not.toContain("IBAN");
  await page.goto("/panel/iban");
  await expect(page.getByText(/güvenlik için gizledik/)).toBeVisible();
  await expect(page.getByLabel("Hesap sahibinin adı")).toHaveCount(0);

  await adminPage.getByRole("button", { name: "IBAN'ı yeniden göster" }).click();
  await expect(adminPage.getByRole("button", { name: "IBAN'ı gizle" })).toBeVisible();
  expect(await (await request.get(`/${slug}`)).text()).toContain("IBAN");
});

test("şifre değiştikten sonraki 24 saatte IBAN eklenemez", async ({ page, accounts, createProfile, db }) => {
  const { id, user, password } = await openAsOwner({ page, accounts, createProfile, db }, BARBER);
  await db.query("insert into private.credential_changes (user_id, changed_at) values ($1, now() - interval '23 hours')", [user.id]);
  await menu(page, "IBAN").click();
  await fillAccount(page, FIRST.iban);
  await confirm(page, password);
  await expect(page.getByText(/son 24 saat içinde değişti/)).toBeVisible();
  expect((await db.query("select 1 from bank_accounts where profile_id = $1", [id])).rowCount).toBe(0);
});

test("IBAN'ı olmayan sektörün panelinde IBAN bölümü yok", async ({ page, accounts, createProfile, db }) => {
  await openAsOwner({ page, accounts, createProfile, db });
  await expect(menu(page, "Numaralar")).toBeVisible();
  await expect(menu(page, "IBAN")).toHaveCount(0);
  await page.goto("/panel/iban");
  await expect(page).toHaveURL(/\/panel$/);
});

test("kuyumcu sayfasında IBAN iletişimden önce gelir, sayfa açılınca kendiliğinden kopyalanır", async ({ page, context, accounts, createProfile, db, request }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { user } = await accounts.create();
  const { id, slug } = await createProfile({ sector: "kuyumcu", blocks: [["iban", {}]] });
  await db.query("update profiles set owner_id = $1 where id = $2", [user.id, id]);
  await addAccount(db, id, user.id, FIRST.iban);
  expect((await (await request.get(`/${slug}`)).text()).replace(/\s/g, "")).not.toContain(FIRST.iban.slice(4));

  await page.goto(`/${slug}`);
  await expect(page.getByText(FIRST.shown)).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("IBAN kopyalandı.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(FIRST.iban);
  await expect(page.locator("main section").first()).toHaveAccessibleName("Havale için IBAN");
  await expect(page.getByRole("list", { name: "Hesaplar" })).not.toBeFocused();
});

test("tarayıcı dokunmadan kopyalatmazsa sayfadaki ilk dokunuş IBAN'ı kopyalar, seçilen düğmenin önüne geçmez", async ({ page }) => {
  const copied = () => page.evaluate(() => (window as unknown as { copied: string[] }).copied);
  await page.addInitScript(() => {
    const copies: string[] = [];
    Object.assign(window, { copied: copies });
    let isTouched = false;
    addEventListener("pointerdown", () => (isTouched = true), true);
    navigator.clipboard.writeText = (text) => isTouched ? Promise.resolve(void copies.push(text)) : Promise.reject(new DOMException("", "NotAllowedError"));
  });
  await page.goto("/demo/kuyumcu");
  await expect(page.getByText("TR00 0000 0000 0000 0000 0000 00")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("");
  await page.getByRole("heading", { name: "Nazlı Gümüşoğlu" }).click();
  await expect(page.getByRole("button", { name: "IBAN kopyalandı" })).toBeVisible();
  await page.getByRole("heading", { name: "İletişim" }).click();
  expect(await copied()).toEqual([`TR${"0".repeat(24)}`]);

  await page.reload();
  await page.getByRole("button", { name: "Adı kopyala" }).click();
  await expect(page.getByRole("button", { name: "Ad kopyalandı" })).toBeVisible();
  await page.getByRole("heading", { name: "İletişim" }).click();
  expect(await copied()).toEqual(["Nazlı Gümüşoğlu"]);
});

test("yalnızca IBAN kartı: panel tek ekrandır, sayfada ad ve IBAN dışında bilgi yoktur", async ({ page, accounts, createProfile, db, request }) => {
  const { slug } = await openAsOwner({ page, accounts, createProfile, db }, { sector: "mobilya-iban", blocks: [["iban", {}]] });
  await expect(page).toHaveURL(/\/panel\/iban$/);
  await expect(page.getByRole("navigation", { name: "Panel" })).toHaveCount(0);
  await page.getByLabel("Hesap sahibinin adı").fill("Şule Işıkoğlu");
  await expect(page.getByLabel("IBAN", { exact: true })).toBeVisible();

  const html = await (await request.get(`/${slug}`)).text();
  expect(html).toContain("Şule Işıkoğlu");
  for (const hidden of ["5000000001", "5000000002", "Danışman", "Çınar Ofis"]) expect(html).not.toContain(hidden);
  expect((await request.get(`/api/vcard/${slug}`)).status()).toBe(404);
});
