import { expect, test } from "vitest";
import { EMPTY_ORDER, orderMessage } from "./message";

test("mesajda yalnızca doldurulan satırlar yazar", () => {
  expect(orderMessage({ sector: "Berber", color: "Siyah" }, { ...EMPTY_ORDER, fullName: " Şule Işık ", title: "  " })).toBe(
    "Merhaba, kart yaptırmak istiyorum.\n\nSektör: Berber\nKarttaki ad: Şule Işık\nRenk: Siyah\nAdet: 1\n\nFiyat alabilir miyim?",
  );
});

test("üstünde ad yazmayan kartta ad, hesap sahibi olarak geçer ve unvan yazmaz", () => {
  expect(orderMessage({ sector: "Kuyumcu, yalnızca IBAN", color: "Altın", isNameless: true }, { ...EMPTY_ORDER, fullName: "Şule Işık", title: "Usta" })).toContain(
    "Sektör: Kuyumcu, yalnızca IBAN\nHesap sahibi: Şule Işık\nRenk: Altın",
  );
});
