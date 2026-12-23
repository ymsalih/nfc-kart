import { expect, it } from "vitest";
import { cardLinks, generateCardCode, parseCardCode } from "./card-code";

it("8 karakter üretir, karışan karakter kullanmaz, tekrar etmez", () => {
  const codes = Array.from({ length: 5000 }, generateCardCode);
  for (const code of codes) expect(code).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
  expect(new Set(codes).size).toBe(codes.length);
  expect(new Set(codes.join("")).size).toBe(31);
});

it("kodu büyük harfe çevirir, hatalı biçimi reddeder", () => {
  expect(parseCardCode(" abcd2345 ")).toBe("ABCD2345");
  for (const bad of ["", "ABCD234", "ABCD23456", "ABCD234O", "ABCD2341", "ABCD234İ", "ABCD/345"]) {
    expect(parseCardCode(bad)).toBeNull();
  }
});

// Bu adresler basılı kartların içinde. Test kırılırsa kod değil, değişiklik yanlıştır.
it("karta yazılan adreslerin biçimi değişmez", () => {
  expect(cardLinks("https://example.com", "ABCD2345")).toEqual({
    nfc: "https://example.com/k/ABCD2345",
    qr: "https://example.com/k/ABCD2345?s=q",
  });
});
