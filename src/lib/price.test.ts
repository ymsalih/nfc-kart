import { expect, it } from "vitest";
import { formatPrice, parsePrice } from "./price";

it("fiyat Türkçe yazılır, kuruş yalnızca varsa görünür", () => {
  expect([1250, 12.5, 0].map(formatPrice)).toEqual(["1.250 TL", "12,50 TL", "0 TL"]);
});

it("elle yazılan fiyat okunur", () => {
  expect(["1.250,50", "1.250", "12,5", "12.5", " 450 "].map(parsePrice)).toEqual([1250.5, 1250, 12.5, 12.5, 450]);
  expect(["", "12,555", "-5", "beş", "1,2,3"].map(parsePrice)).toEqual([null, null, null, null, null]);
});
