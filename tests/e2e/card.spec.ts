import type { APIRequestContext } from "@playwright/test";
import { expect, test } from "./fixtures";

const scan = (request: APIRequestContext, path: string, headers = {}) =>
  request.get(path, { maxRedirects: 0, headers });

test("aktif kart profile 307 ile gider, tarayıcı saklamaz, okutma sayılır", async ({ page, request, db, createProfile, createCard }) => {
  const { id, slug } = await createProfile();
  const code = await createCard(id);

  const response = await scan(request, `/k/${code.toLowerCase()}?s=q`);
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe(`/${slug}`);
  expect(response.headers()["cache-control"]).toBe("no-store");
  // Bot ve link önizlemesi yönlendirilir ama sayılmaz.
  expect((await scan(request, `/k/${code}`, { "user-agent": "WhatsApp/2.24" })).status()).toBe(307);

  await page.goto(`/k/${code}`);
  await expect(page).toHaveURL(`/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name: "Şule Işıkoğlu" })).toBeVisible();

  const read = async () =>
    (await db.query("select source, visitor_hash from scans where profile_id = $1 order by source", [id])).rows;
  await expect.poll(async () => (await read()).map((row) => row.source)).toEqual(["nfc", "qr"]);
  for (const row of await read()) expect(row.visitor_hash).toMatch(/^[\w-]{43}$/);
});

test("kart aktarılınca hemen yeni profile gider, eski okutma eski profilde kalır", async ({ request, db, createProfile, createCard }) => {
  const [first, second] = [await createProfile(), await createProfile()];
  const code = await createCard(first.id);
  expect((await scan(request, `/k/${code}`)).headers().location).toBe(`/${first.slug}`);
  const count = async (id: string) =>
    (await db.query("select count(*)::int as n from scans where profile_id = $1", [id])).rows[0].n;
  await expect.poll(() => count(first.id)).toBe(1);

  await db.query("update cards set profile_id = $1 where code = $2", [second.id, code]);
  expect((await scan(request, `/k/${code}`)).headers().location).toBe(`/${second.slug}`);
  await expect.poll(() => count(second.id)).toBe(1);
  expect(await count(first.id)).toBe(1);
});

test("çalışmayan kart nedenini söyler", async ({ page, db, createProfile, createCard }) => {
  const { id } = await createProfile();
  const unpublished = await createProfile({ published: false });
  const code = await createCard(id);
  const expectTitle = async (path: string, name: string) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  };

  await expectTitle(`/k/${await createCard(null)}`, "Bu kart henüz etkinleştirilmedi");
  await expectTitle(`/k/${await createCard(unpublished.id)}`, "Bu kart şu an kullanılamıyor");
  await db.query("update cards set status = 'disabled' where code = $1", [code]);
  await expectTitle(`/k/${code}`, "Bu kart şu an kullanılamıyor");
  await expectTitle("/k/ZZZZZZZZ", "Kart bulunamadı");
  await expectTitle("/k/hatali-kod", "Kart bulunamadı");
});

test("rehbere kaydet, Türkçe adla vCard verir", async ({ page, request, createProfile }) => {
  const { slug } = await createProfile();
  await page.goto(`/${slug}`);
  const link = page.getByRole("link", { name: "Rehbere kaydet" });
  await expect(link).toHaveAttribute("href", `/api/vcard/${slug}`);

  const response = await request.get(`/api/vcard/${slug}`);
  expect(response.headers()["content-type"]).toBe("text/vcard; charset=utf-8");
  const card = await response.text();
  expect(card).toContain("N:Işıkoğlu;Şule;;;\r\n");
  expect(card).toContain("ORG:Çınar Ofis\r\n");
  expect(card).toContain("TEL;TYPE=CELL,VOICE:+905000000001\r\n");
  expect(card).toContain(`/${slug}\r\n`);
  expect(card.toLowerCase()).not.toContain("iban");

  expect((await request.get(`/api/vcard/${slug}-yok`)).status()).toBe(404);
  expect(await (await request.get("/demo/emlak/vcard")).text()).toContain("FN:Nilgün Şahinoğlu");
});

test("sağlık adresi veri göstermeden çalışır", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(await response.json()).toEqual({ ok: true });
});
