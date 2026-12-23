import { expect, it } from "vitest";
import { createVCard, vcardResponse } from "./vcard";

const empty = { title: null, company: null, phone: null, whatsapp: null, email: null, url: null };

it("Türkçe harfler, kaçış ve CRLF", () => {
  const card = createVCard({
    fullName: "Ayşe İrem Çağlaroğlu",
    title: "Satış; Kiralama",
    company: "Işık, Oğul \\ Ortakları\nŞube",
    phone: "+905321234567",
    whatsapp: "+905321234568",
    email: "ayse@example.com",
    url: "https://example.com/ayse",
  });
  expect(card).toBe(
    [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Çağlaroğlu;Ayşe İrem;;;",
      "FN:Ayşe İrem Çağlaroğlu",
      "ORG:Işık\\, Oğul \\\\ Ortakları\\nŞube",
      "TITLE:Satış\\; Kiralama",
      "TEL;TYPE=CELL,VOICE:+905321234567",
      "TEL;TYPE=CELL:+905321234568",
      "EMAIL;TYPE=INTERNET:ayse@example.com",
      "URL:https://example.com/ayse",
      "END:VCARD",
      "",
    ].join("\r\n"),
  );
});

it("boş alanlar yazılmaz, aynı numara iki kez eklenmez, satır enjekte edilemez", () => {
  const card = createVCard({ ...empty, fullName: "Şükrü", phone: "+905321234567", whatsapp: "+905321234567" });
  expect(card).toBe("BEGIN:VCARD\r\nVERSION:3.0\r\nN:;Şükrü;;;\r\nFN:Şükrü\r\nTEL;TYPE=CELL,VOICE:+905321234567\r\nEND:VCARD\r\n");
  expect(createVCard({ ...empty, fullName: "A\r\nTEL:1" })).not.toMatch(/^TEL/m);
});

it("yanıt UTF-8 baytlarıyla gider", async () => {
  const response = vcardResponse({ ...empty, fullName: "Işıl Ğ" }, "isil");
  expect(response.headers.get("content-type")).toBe("text/vcard; charset=utf-8");
  expect(new TextDecoder("utf-8", { fatal: true }).decode(await response.arrayBuffer())).toContain("FN:Işıl Ğ");
});
