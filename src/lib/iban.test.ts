import { expect, it } from "vitest";
import { formatIban, isValidIban, normalizeIban } from "./iban";

const EXAMPLE = "TR330006100519786457841326"; // yayımlanmış örnek IBAN

it("boşluklu ve küçük harfli yazımı temizler", () => {
  expect(normalizeIban(" tr33 0006 1005 1978-6457 8413 26 ")).toBe(EXAMPLE);
});

it.each([
  ["geçerli", EXAMPLE, true],
  ["tek hanesi yanlış", "TR330006100519786457841327", false],
  ["yer değiştirmiş iki hane", "TR330006100519786475841326", false],
  ["eksik haneli", "TR33000610051978645784132", false],
  ["fazla haneli", `${EXAMPLE}0`, false],
  ["başka ülke", "DE89370400440532013000", false],
  ["boş", "", false],
])("%s", (_label, iban, expected) => {
  expect(isValidIban(iban)).toBe(expected);
});

it("dörderli gruplar", () => {
  expect(formatIban(EXAMPLE)).toBe("TR33 0006 1005 1978 6457 8413 26");
});
