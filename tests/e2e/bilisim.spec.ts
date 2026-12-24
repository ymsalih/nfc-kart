import { readFile } from "node:fs/promises";
import jsQR from "jsqr";
import { expect, menu, openAsOwner, test } from "./fixtures";

const SAMPLE = "public/ornek-cv.pdf";
const BLOCKS: [string, object][] = [["links", { accounts: {}, website: null, links: [] }], ["cv", {}]];

test("kart sahibi CV'sini yükler, ziyaretçi açar, kaldırınca kimse açamaz", async ({ page, accounts, createProfile, db, request }) => {
  const { id, slug } = await openAsOwner({ page, accounts, createProfile, db }, { sector: "bilisim", blocks: BLOCKS });
  const hasButton = async () => (await (await request.get(`/${slug}`)).text()).includes(`/api/cv/${slug}`);
  expect(await hasButton()).toBe(false);
  expect((await request.get(`/api/cv/${slug}`)).status()).toBe(404);

  await menu(page, "CV").click();
  await page.getByLabel("PDF dosyası").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("<html>") });
  await page.getByRole("button", { name: "CV'yi yükle" }).click();
  await expect(page.getByText("Bu dosya PDF değil.")).toBeVisible();

  await page.getByLabel("PDF dosyası").setInputFiles(SAMPLE);
  await page.getByRole("button", { name: "CV'yi yükle" }).click();
  await expect(page.getByRole("link", { name: "Yüklü CV'yi aç" })).toBeVisible();

  expect(await hasButton()).toBe(true);
  const cv = await request.get(`/api/cv/${slug}`);
  expect(cv.headers()).toMatchObject({ "content-type": "application/pdf", "cache-control": "no-store", "x-robots-tag": "noindex" });
  expect((await cv.body()).equals(await readFile(SAMPLE))).toBe(true);
  // Önizlemenin adresi yalnızca sahibine ve yöneticiye açılır.
  expect((await page.request.get(`/onizleme/${id}/cv`)).headers()["content-type"]).toBe("application/pdf");
  expect((await request.get(`/onizleme/${id}/cv`)).url()).toContain("/giris");

  // Bölüm kapalıyken adresini bilen de açamaz.
  await menu(page, "Sayfam").click();
  await page.getByRole("switch", { name: "CV: sayfada göster" }).click();
  await expect(page.getByRole("switch", { name: "CV: sayfada göster" })).not.toBeChecked();
  await expect.poll(async () => (await request.get(`/api/cv/${slug}`)).status()).toBe(404);
  await page.getByRole("switch", { name: "CV: sayfada göster" }).click();
  await expect.poll(async () => (await request.get(`/api/cv/${slug}`)).status()).toBe(200);

  await menu(page, "CV").click();
  await page.getByRole("button", { name: "CV'yi kaldır" }).click();
  await expect(page.getByRole("link", { name: "Yüklü CV'yi aç" })).toHaveCount(0);
  expect((await request.get(`/api/cv/${slug}`)).status()).toBe(404);
  expect(await hasButton()).toBe(false);
});

test("bağlantıları ve okulu ekler, sayfada görünür", async ({ page, accounts, createProfile, db }) => {
  const { slug } = await openAsOwner({ page, accounts, createProfile, db }, { sector: "bilisim", blocks: BLOCKS });
  await db.query("update profiles set email = 'kisi@example.com' where slug = $1", [slug]);
  await menu(page, "Sayfam").click();

  await page.getByRole("button", { name: "Bağlantılar: düzenle" }).click();
  await page.getByLabel("GitHub").fill("@ornek");
  await page.getByRole("button", { name: "Başka adres ekle" }).click();
  await page.getByLabel("Adı").fill("Blogum");
  await page.getByLabel("Adres", { exact: true }).fill("example.com/blog");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await expect(page.getByText("Kaydedildi.")).toBeVisible();
  await page.getByRole("button", { name: "Bağlantılar: formu kapat" }).click();

  await page.getByRole("button", { name: "İş ve okul: düzenle" }).click();
  await page.getByRole("button", { name: "Okul ekle" }).click();
  await page.getByLabel("Okul", { exact: true }).fill("Örnek Üniversitesi");
  await page.getByLabel("Bölüm", { exact: true }).fill("Bilgisayar mühendisliği");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await expect(page.getByText("Kaydedildi.")).toBeVisible();
  await page.getByRole("switch", { name: "İş ve okul: sayfada göster" }).click();
  await expect(page.getByRole("switch", { name: "İş ve okul: sayfada göster" })).toBeChecked();

  await page.goto(`/${slug}`);
  await expect(page.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/ornek");
  await expect(page.getByRole("link", { name: /Blogum/ })).toHaveAttribute("href", "https://example.com/blog");
  await expect(page.getByRole("region", { name: "Eğitim" })).toContainText("Bilgisayar mühendisliği");
});

for (const sector of ["emlak", "galeri", "sahis", "kuyumcu", "bilisim", "avukat", "guzellik", "berber", "spor-salonu", "toptanci"]) test(`yönetici kartın baskısını indirir, basılacak karekod o kartı açar: ${sector}`, async ({ adminPage: page, createProfile, createCard, request }) => {
  const { id } = await createProfile({ sector });
  const code = await createCard(id);
  await page.goto(`/yonetim/kartlar/${code}`);
  for (const label of ["Ön yüz", "Arka yüz"]) {
    const image = page.getByRole("img", { name: `${label} önizlemesi` });
    // Baskı görseli yaklaşık 2 saniyede üretilir, testler aynı anda çalışınca uzar.
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth), { timeout: 45_000 }).toBe(2164);
  }
  const { data, width, height } = await page.getByRole("img", { name: "Arka yüz önizlemesi" }).evaluate((image: HTMLImageElement) => {
    // Telefon kamerasının göreceği boyut.
    const canvas = Object.assign(document.createElement("canvas"), { width: 1082, height: 708 });
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { data: [...context.getImageData(0, 0, canvas.width, canvas.height).data], width: canvas.width, height: canvas.height };
  });
  expect(jsQR(new Uint8ClampedArray(data), width, height)?.data).toBe(`http://localhost:3100/k/${code}?s=q`);
  expect((await request.get(`/yonetim/kartlar/${code}/baski/on-yuz.png`)).url()).toContain("/giris");
});
