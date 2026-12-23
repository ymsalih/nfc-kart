import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { promisify } from "node:util";
import { expect, signIn, test } from "./fixtures";
import { receiveMail } from "./mail-server";

test("giriş yapmayan kişi yönetime ve önizlemeye giremez, matbaa dosyası indiremez", async ({ page, request, createProfile }) => {
  const { id } = await createProfile({ published: false });
  for (const path of ["/yonetim", "/yonetim/kartlar", `/yonetim/profiller/${id}`, `/onizleme/${id}`, "/panel"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/giris\?devam=/);
  }
  const response = await request.post("/yonetim/kartlar/matbaa", { form: { kod: "ABCD2345" }, maxRedirects: 0 });
  expect(response.headers()["content-type"] ?? "").not.toContain("zip");
  expect(response.status()).toBeGreaterThanOrEqual(300);
});

test("yönetici olmayan kişi yönetime giremez, user_metadata'daki rol işe yaramaz", async ({ page, accounts, createProfile, createCard }) => {
  const { user, password } = await accounts.create();
  const code = await createCard(null);
  const { id } = await createProfile({ published: false });
  await signIn(page, user.email!, password);
  await expect(page).toHaveURL(/\/panel$/);
  for (const path of ["/yonetim/kartlar", `/yonetim/kartlar/${code}`, `/yonetim/profiller/${id}`, `/onizleme/${id}`]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/panel$/);
  }
  const response = await page.request.post("/yonetim/kartlar/matbaa", { form: { kod: code }, maxRedirects: 0 });
  expect(response.headers()["content-type"] ?? "").not.toContain("zip");
  await page.getByRole("button", { name: "Çıkış yap" }).click();
  await expect(page).toHaveURL(/\/giris$/);
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/giris/);
});

test("hatalı şifre açıklanır ve yazılan e-posta silinmez", async ({ page, accounts }) => {
  const { user } = await accounts.create();
  await signIn(page, user.email!, "yanlis-sifre");
  await expect(page.getByText("E-posta veya şifre hatalı.")).toBeVisible();
  await expect(page.getByLabel("E-posta")).toHaveValue(user.email!);
});

test("davet: önizleme linki harcamaz, kişi şifresini belirleyip girer, link ikinci kez çalışmaz", async ({ adminPage, page, request, createProfile, db }) => {
  const { id, slug } = await createProfile();
  const email = `e2e-${randomBytes(6).toString("hex")}@example.test`;
  try {
    await adminPage.goto(`/yonetim/profiller/${id}`);
    await adminPage.getByLabel("Giriş e-postası").fill(email);
    await adminPage.getByRole("button", { name: "Davet linki oluştur" }).click();
    const link = await adminPage.getByLabel("Davet linki").inputValue();
    await expect(adminPage.getByText("Şifre belirlenmedi.")).toBeVisible();
    expect(link).toMatch(/^http:\/\/localhost:3100\/davet#invite\./);

    // WhatsApp'ın önizleme robotu ve linki açıp vazgeçen kişi.
    expect((await request.get(link)).status()).toBe(200);
    await page.goto(link);
    await expect(page.getByRole("button", { name: "Devam et" })).toBeVisible();
    await page.reload();

    await page.getByRole("button", { name: "Devam et" }).click();
    await expect(page.getByText(email)).toBeVisible();
    await page.getByLabel("Yeni şifre", { exact: true }).fill("kısa");
    await page.getByLabel("Yeni şifre (bir daha)").fill("başka");
    await page.getByRole("button", { name: "Şifreyi kaydet" }).click();
    await expect(page.getByText("Şifre en az 8 karakter olmalı.")).toBeVisible();

    const password = randomBytes(12).toString("base64url");
    await page.getByLabel("Yeni şifre", { exact: true }).fill(password);
    await page.getByLabel("Yeni şifre (bir daha)").fill(password);
    await page.getByRole("button", { name: "Şifreyi kaydet" }).click();
    await expect(page).toHaveURL(/\/panel$/);
    await expect(page.getByRole("link", { name: "Sayfamı gör" })).toHaveAttribute("href", `/${slug}`);

    await page.goto(link);
    await page.getByRole("button", { name: "Devam et" }).click();
    await expect(page.getByText("Bu linkin süresi dolmuş ya da daha önce kullanılmış.")).toBeVisible();

    // Hesabı olana aynı düğme yenileme linki üretir. Yenilenince diğer oturum kapanır.
    await adminPage.reload();
    await expect(adminPage.getByText("Şifresini belirledi.")).toBeVisible();
    await adminPage.getByRole("button", { name: "Davet linki oluştur" }).click();
    const recovery = await adminPage.getByLabel("Davet linki").inputValue();
    expect(recovery).toContain("/davet#recovery.");
    const other = await adminPage.context().browser()!.newPage();
    await other.goto(recovery);
    await other.getByRole("button", { name: "Devam et" }).click();
    await other.getByLabel("Yeni şifre", { exact: true }).fill(`${password}2`);
    await other.getByLabel("Yeni şifre (bir daha)").fill(`${password}2`);
    await other.getByRole("button", { name: "Şifreyi kaydet" }).click();
    await expect(other).toHaveURL(/\/panel$/);
    await other.context().close();
    await page.goto("/panel");
    await expect(page).toHaveURL(/\/giris/);
  } finally {
    await db.query("delete from auth.users where email = $1", [email]);
  }
});

test("davet: başka profile ya da yöneticiye ait e-posta kabul edilmez", async ({ adminPage, accounts, createProfile, db }) => {
  const [first, second] = [await createProfile(), await createProfile()];
  const owner = await accounts.create();
  const admin = await accounts.create("admin");
  await db.query("update profiles set owner_id = $1 where id = $2", [owner.user.id, first.id]);
  await adminPage.goto(`/yonetim/profiller/${second.id}`);
  for (const [email, message] of [
    [owner.user.email!, "Bu adres başka bir profile bağlı."], [admin.user.email!, "Bu adres bir yönetici hesabına ait."],
  ] as const) {
    await adminPage.getByLabel("Giriş e-postası").fill(email);
    await adminPage.getByRole("button", { name: "Davet linki oluştur" }).click();
    await expect(adminPage.getByText(message)).toBeVisible();
  }
  const { rows } = await db.query("select owner_id from profiles where id = $1", [second.id]);
  expect(rows[0].owner_id).toBeNull();
});

test("şifremi unuttum: hesap olsun olmasın aynı yanıt, link e-postayla gelir ve çalışır", async ({ page, accounts }, info) => {
  test.skip(info.project.name !== "desktop", "Posta sunucusu tek kapı kullanır, bir projede yeterli.");
  const { user } = await accounts.create();
  const inbox = await receiveMail();
  try {
    const answer = page.getByText("Bu adresle bir hesap varsa, şifre yenileme linkini gönderdik.");
    for (const email of ["kimse-yok@example.test", user.email!]) {
      await page.goto("/giris/sifremi-unuttum");
      await page.getByLabel("E-posta").fill(email);
      await page.getByRole("button", { name: "Link gönder" }).click();
      await expect(answer).toBeVisible();
    }
    // İlk gelen e-posta hesabı olan kişiye: olmayan adrese hiçbir şey gitmedi.
    const mail = await inbox.mail;
    expect(mail).toContain(`To: ${user.email}`);
    await page.goto(/http:\/\/localhost:3100\/davet#recovery\.[\w-]+/.exec(mail)![0]);
    await page.getByRole("button", { name: "Devam et" }).click();
    await expect(page).toHaveURL(/\/davet\/sifre$/);
    await expect(page.getByText(user.email!)).toBeVisible();
  } finally {
    await inbox.close();
  }
});

test("yönetici betiği: linkten şifre belirlenir ve yönetim açılır, kart sahibinin adresi reddedilir", async ({ page, accounts, createProfile, db }) => {
  const run = (email: string) => promisify(execFile)(process.execPath, ["scripts/admin.mts", email], {
    env: { ...process.env, NEXT_PUBLIC_SITE_URL: "http://localhost:3100" },
  });
  const email = `e2e-${randomBytes(6).toString("hex")}@example.test`;
  try {
    const { stdout } = await run(email);
    await page.goto(/http:\/\/localhost:3100\/davet#invite\.[\w-]+/.exec(stdout)![0]);
    await page.getByRole("button", { name: "Devam et" }).click();
    const password = randomBytes(12).toString("base64url");
    await page.getByLabel("Yeni şifre", { exact: true }).fill(password);
    await page.getByLabel("Yeni şifre (bir daha)").fill(password);
    await page.getByRole("button", { name: "Şifreyi kaydet" }).click();
    await expect(page).toHaveURL(/\/yonetim\/profiller$/);
    // İkinci çalıştırma var olan yöneticiye yenileme linki verir.
    expect((await run(email)).stdout).toContain("/davet#recovery.");
  } finally {
    await db.query("delete from auth.users where email = $1", [email]);
  }

  const { user } = await accounts.create();
  const { id } = await createProfile();
  await db.query("update profiles set owner_id = $1 where id = $2", [user.id, id]);
  await expect(run(user.email!)).rejects.toThrow("adlı kart sahibine ait");
  const { rows } = await db.query("select raw_app_meta_data->>'role' as role from auth.users where id = $1", [user.id]);
  expect(rows[0].role).toBeNull();
});

test("şifreyle girilmiş oturum, eski şifre sorulmadan şifre değiştiremez", async ({ page, accounts }) => {
  const { user, password } = await accounts.create();
  await signIn(page, user.email!, password);
  await expect(page).toHaveURL(/\/panel$/);
  await page.goto("/davet/sifre");
  await expect(page.getByRole("heading", { name: "Süre doldu" })).toBeVisible();
  await expect(page.getByLabel("Yeni şifre", { exact: true })).toHaveCount(0);
});
