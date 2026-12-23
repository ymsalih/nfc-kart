import { describe, expect, it } from "vitest";
import { parsePeopleCsv } from "./people-csv";

const none = { phones: new Set<string>(), emails: new Set<string>() };
const rows = (text: string, existing = none) => {
  const result = parsePeopleCsv(text, existing);
  if (!result.ok) throw new Error(result.message);
  return result.rows;
};

describe("parsePeopleCsv", () => {
  it("Excel'in noktalı virgüllü, BOM'lu dosyasını okur", () => {
    const [row] = rows("\uFEFFAd Soyad;Ünvan;Telefon;E-Posta\r\nŞule Işıkoğlu;Danışman;0532 123 45 67;Sule@Example.com\r\n");
    expect(row).toMatchObject({
      line: 2, errors: [],
      person: { fullName: "Şule Işıkoğlu", title: "Danışman", phone: "+905321234567", email: "sule@example.com" },
    });
  });

  it("sütun sırası değişebilir, tırnaklı virgül bozmaz, eksik alan boş kalır", () => {
    const [row] = rows('telefon,ad,unvan\n,"Işık, Can",\n');
    expect(row!.person).toEqual({ fullName: "Işık, Can", title: null, phone: null, email: null });
  });

  it("hatalı satırı satır numarası ve nedeniyle gösterir, doğruları bozmaz", () => {
    const result = rows("Ad,Telefon,E-posta\nAyşe Kaya,123,a@\n\nCan Er,05321234567,\n,05321234568,");
    expect(result.map((row) => row.line)).toEqual([2, 4, 5]);
    expect(result[0]!.errors).toHaveLength(2);
    expect(result[1]!.person?.fullName).toBe("Can Er");
    expect(result[2]!.errors[0]).toMatch(/^Ad:/);
  });

  it("aynı kişi iki kez eklenmez: dosyada da kayıtlılarda da", () => {
    const existing = { phones: new Set(["+905321234567"]), emails: new Set<string>() };
    const result = rows("Ad,Telefon\nBir Kişi,05321234567\nİki Kişi,05321234568\nÜç Kişi,0532 123 45 68", existing);
    expect(result.map((row) => row.person !== null)).toEqual([false, true, false]);
  });

  it("başlıksız, boş ve çok uzun dosyayı reddeder", () => {
    expect(parsePeopleCsv("Şule,0532", none).ok).toBe(false);
    expect(parsePeopleCsv("Ad,Telefon\n", none).ok).toBe(false);
    expect(parsePeopleCsv(`Ad\n${"Kişi Adı\n".repeat(201)}`, none).ok).toBe(false);
  });
});
