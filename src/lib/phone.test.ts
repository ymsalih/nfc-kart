import { describe, expect, it } from "vitest";
import { formatPhone, parsePhone, whatsappUrl } from "./phone";

describe("parsePhone", () => {
  it.each([
    "0532 123 45 67", "532 123 45 67", "5321234567", "+90 532 123 45 67",
    "90 532 123 45 67", "0090 532 123 45 67", "(0532) 123-45-67", "0532.123.45.67",
  ])("%s", (input) => expect(parsePhone(input)).toBe("+905321234567"));

  it("sabit hat ve yurt dışı numarası", () => {
    expect(parsePhone("0216 345 67 89")).toBe("+902163456789");
    expect(parsePhone("+49 30 1234567")).toBe("+49301234567");
  });

  it.each(["", "123", "0532 123 45 6", "0632 123 45 67", "beni ara 05321234567", "+90 532 123"])(
    "%s reddedilir",
    (input) => expect(parsePhone(input)).toBeNull(),
  );
});

it("formatPhone", () => {
  expect(formatPhone("+905321234567")).toBe("0532 123 45 67");
  expect(formatPhone("+49301234567")).toBe("+49301234567");
});

it("whatsappUrl Türkçe karakteri ve boşluğu kodlar", () => {
  expect(whatsappUrl("+905321234567", "Merhaba, ilanı sordum & bekliyorum")).toBe(
    "https://wa.me/905321234567?text=Merhaba%2C%20ilan%C4%B1%20sordum%20%26%20bekliyorum",
  );
});
