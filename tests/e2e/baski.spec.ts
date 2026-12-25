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
