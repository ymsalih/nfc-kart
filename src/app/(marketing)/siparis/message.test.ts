import { expect, test } from "vitest";
import { EMPTY_ORDER, orderMessage } from "./message";

test("mesajda yalnızca doldurulan satırlar yazar", () => {
  expect(orderMessage({ sector: "Berber", color: "Siyah" }, { ...EMPTY_ORDER, fullName: " Şule Işık ", title: "  " })).toBe(
    "Merhaba, kart yaptırmak istiyorum.\n\nSektör: Berber\nKarttaki ad: Şule Işık\nRenk: Siyah\nAdet: 1\n\nFiyat alabilir miyim?",
  );
});
