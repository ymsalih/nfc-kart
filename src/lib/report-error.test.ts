import { afterEach, expect, it, vi } from "vitest";
import { scrub, sendAlert, shouldSend } from "./report-error";

const sendMail = vi.hoisted(() => vi.fn());
vi.mock("./mail", () => ({ sendMail }));
afterEach(() => vi.unstubAllEnvs());

it("e-postaya kişisel bilgi düşmez, kod ve kimlik okunur kalır", () => {
  expect(scrub("ali.veli@ornek.com, TR33 0006 1005 1978 6457 8413 26, +90 532 123 45 67")).toBe("[e-posta], [iban], [numara]");
  expect(scrub("Kart okunamadı: PGRST301 (42501)")).toBe("Kart okunamadı: PGRST301 (42501)");
});

it("aynı hata saatte bir kez, toplamda en fazla 10 kez bildirilir", () => {
  const start = 10 * 24 * 3600_000;
  expect(shouldSend("a", start)).toBe(true);
  expect(shouldSend("a", start + 1000)).toBe(false);
  for (let i = 0; i < 9; i++) expect(shouldSend(`b${i}`, start + 2000)).toBe(true);
  expect(shouldSend("c", start + 3000)).toBe(false);
  expect(shouldSend("a", start + 2 * 3600_000)).toBe(true);
});

it("adres yoksa susar, e-posta gidemezse siteyi bozmaz", async () => {
  vi.stubEnv("ALERT_EMAIL", "");
  await sendAlert(new Error("x"), "test");
  expect(sendMail).not.toHaveBeenCalled();

  vi.stubEnv("ALERT_EMAIL", "yonetici@example.test");
  vi.spyOn(console, "error").mockImplementation(() => {});
  sendMail.mockRejectedValueOnce(new Error("bağlanamadı"));
  await expect(sendAlert(new Error("Numara 0532 123 45 67"), "test")).resolves.toBeUndefined();
  expect(sendMail.mock.calls[0]![0].text).toContain("[numara]");
});
