import { unzipSync } from "fflate";
import jsQR from "jsqr";
import { expect, test } from "./fixtures";

// Baskı görselini üretmek sunucuyu birkaç saniye meşgul eder: sırayla çalışmazsa diğer testler zaman aşımına uğrar.
test.describe.configure({ mode: "default" });

for (const sector of ["emlak", "galeri", "sahis", "kuyumcu", "kuyumcu-iban", "mobilya-iban", "bilisim", "doktor", "diyetisyen", "ogretmen", "avukat", "guzellik", "berber", "spor-salonu", "toptanci"]) test(`yönetici kartın baskısını indirir, basılacak karekod o kartı açar: ${sector}`, async ({ adminPage: page, createProfile, createCard, request }) => {
  const { id } = await createProfile({ sector });
  const code = await createCard(id);
  await page.goto(`/yonetim/kartlar/${code}`);
  for (const label of ["Ön yüz", "Arka yüz"]) {
    const image = page.getByRole("img", { name: `${label} önizlemesi` });
    // Baskı görseli yaklaşık 2 saniyede üretilir, testler aynı anda çalışınca uzar. Genişlik, görsel tam inmeden de bilinir.
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth), { timeout: 45_000 }).toBe(2164);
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

test("üstünde ad yazmayan kartlar kişi bağlamadan basılır, her arka yüz kendi kartını açar", async ({ adminPage: page, createCard, createProfile }) => {
  test.setTimeout(90_000);
  const codes = [await createCard(null), await createCard(null)];
  const post = (cards: string[], tasarim: string) => {
    const body = new URLSearchParams([...cards.map((code) => ["kod", code]), ["tasarim", tasarim]]);
    return page.request.post("/yonetim/kartlar/matbaa", { data: body.toString(), headers: { "Content-Type": "application/x-www-form-urlencoded" }, timeout: 60_000 });
  };
  await page.goto(`/yonetim/kartlar?ara=${codes[0]}`);
  await page.getByRole("checkbox", { name: "Hepsini seç" }).click();
  await page.getByLabel("Ne basılacak").selectOption({ label: "Kuyumcu, yalnızca IBAN: Altın" });
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60_000 }), page.getByRole("button", { name: "Matbaa dosyasını indir" }).click()]);
  expect(download.suggestedFilename()).toContain("kuyumcu-iban-altin-1-kart.zip");

  const zip = unzipSync(await (await post(codes, "kuyumcu-iban:altin")).body());
  expect(Object.keys(zip).sort()).toEqual([...codes.map((code) => `arka-yuz/${code}.png`), "liste.csv", "on-yuz.png"].sort());
  for (const code of codes) {
    const source = `data:image/png;base64,${Buffer.from(zip[`arka-yuz/${code}.png`]!).toString("base64")}`;
    const { data, width, height } = await page.evaluate(async (src) => {
      const image = Object.assign(new Image(), { src });
      await image.decode();
      const canvas = Object.assign(document.createElement("canvas"), { width: 1082, height: 708 });
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return { data: [...context.getImageData(0, 0, canvas.width, canvas.height).data], width: canvas.width, height: canvas.height };
    }, source);
    expect(jsQR(new Uint8ClampedArray(data), width, height)?.data).toBe(`http://localhost:3100/k/${code}?s=q`);
  }

  expect((await post(codes, "emlak:zeytin")).status()).toBe(400);
  const owned = await createCard((await createProfile()).id);
  expect((await post([owned], "kuyumcu-iban:altin")).status()).toBe(400);
});
