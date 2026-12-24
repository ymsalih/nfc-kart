import { afterEach, describe, expect, it, vi } from "vitest";
import { campaign } from "./campaign";
import { catalog } from "./catalog";
import { askMessage } from "./catalog/message";
import { classSchedule } from "./class_schedule";
import { companyInfo } from "./company_info";
import { googleReview } from "./google_review";
import { healthInfo } from "./health_info";
import { iban } from "./iban";
import { lawyerInfo } from "./lawyer_info";
import { links } from "./links";
import { shortUrl } from "./links/schema";
import { listingLinks } from "./listing_links";
import { location } from "./location";
import { packages } from "./packages";
import { readBlockData } from "./read";
import { blockRegistry } from "./registry";
import { services } from "./services";
import { social } from "./social";
import { tradeLicense } from "./trade_license";
import { workingHours } from "./working_hours";

const now = new Date("2026-12-23T12:00:00+03:00");
const valid = (block: { schema: { safeParse: (d: unknown) => { success: boolean } } }, data: unknown) =>
  block.schema.safeParse(data).success;

describe("her blok", () => {
  it.each([...blockRegistry.values()])("$type: varsayılan veri şemaya uyar", (block) => {
    expect(block.schema.parse(block.defaults)).toEqual(block.defaults);
    // Veritabanındaki `type` kısıtı
    expect(block.type).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
  });

  it.each([...blockRegistry.values()].filter((b) => !["lead_form", "iban", "cv"].includes(b.type)))(
    "$type: yeni eklenen boş blok sayfada görünmez",
    (block) => expect(block.isEmpty(block.defaults, now)).toBe(true),
  );
});

describe("campaign", () => {
  const data = { title: "Açık ev", text: "", endsOn: "2026-12-23" };
  it("son günün bitimine kadar görünür (Türkiye saati)", () => {
    expect(campaign.isEmpty(data, new Date("2026-12-23T23:59:00+03:00"))).toBe(false);
    expect(campaign.isEmpty(data, new Date("2026-12-24T00:00:00+03:00"))).toBe(true);
    expect(campaign.isEmpty({ ...data, endsOn: null }, new Date("2030-01-01"))).toBe(false);
  });
  it("olmayan tarih reddedilir", () => {
    expect(valid(campaign, { ...data, endsOn: "2026-02-30" })).toBe(false);
  });
});

describe("links", () => {
  const link = { label: "Medium", url: "https://example.com" };
  const { defaults } = links;
  it("GitHub kullanıcı adını kabul eder, başka siteye giden hesabı reddeder", () => {
    expect(valid(links, { ...defaults, accounts: { ...defaults.accounts, github: "ahmet" } })).toBe(true);
    expect(valid(links, { ...defaults, accounts: { ...defaults.accounts, github: "https://example.com/ahmet" } })).toBe(false);
  });
  it("en fazla 5 başka adres, yalnızca https", () => {
    expect(valid(links, { ...defaults, links: Array(5).fill(link) })).toBe(true);
    expect(valid(links, { ...defaults, links: Array(6).fill(link) })).toBe(false);
    expect(valid(links, { ...defaults, links: [{ ...link, url: "javascript:alert(1)" }] })).toBe(false);
  });
  it.each([
    ["https://www.linkedin.com/in/%C5%9Fule/", "linkedin.com/in/şule"], ["https://example.com", "example.com"], ["https://example.com/%E0", "example.com/%E0"],
  ])("%s kısa yazılır", (url, short) => expect(shortUrl(url)).toBe(short));
});

describe("listing_links", () => {
  const link = { title: "Portföyüm", url: "https://example.com" };
  it("en fazla 6 link, yalnızca https", () => {
    expect(valid(listingLinks, { links: Array(6).fill(link) })).toBe(true);
    expect(valid(listingLinks, { links: Array(7).fill(link) })).toBe(false);
    expect(valid(listingLinks, { links: [{ ...link, url: "http://example.com" }] })).toBe(false);
    expect(valid(listingLinks, { links: [{ ...link, url: "javascript:alert(1)" }] })).toBe(false);
    expect(valid(listingLinks, { links: [{ ...link, title: " " }] })).toBe(false);
  });
  it("ilan bilgisi (fiyat, fotoğraf) saklanmaz", () => {
    const parsed = listingLinks.schema.parse({ links: [{ ...link, price: 1, photo: "x" }] });
    expect(parsed.links[0]).toEqual(link);
  });
  it("Sahibinden linki tek başına yeter, eski kayıtlar da açılır", () => {
    const only = { sahibinden: "https://ornek.sahibinden.com", links: [] };
    expect(listingLinks.schema.parse(only)).toEqual(only);
    expect(listingLinks.isEmpty(only, now)).toBe(false);
    expect(listingLinks.schema.parse({ links: [link] })).toEqual({ sahibinden: null, links: [link] });
    expect(listingLinks.isEmpty(listingLinks.defaults, now)).toBe(true);
    expect(valid(listingLinks, { ...only, sahibinden: "javascript:alert(1)" })).toBe(false);
  });
});

it("services: fiyat ve süre isteğe bağlı, eksi ya da kuruşlu fiyat reddedilir", () => {
  const item = { name: "Saç kesimi", category: "", minutes: null, price: null };
  expect(valid(services, { items: [item, { ...item, price: 450, minutes: 30 }] })).toBe(true);
  for (const wrong of [{ price: -1 }, { price: 4.5 }, { price: "450" }, { minutes: 0 }, { name: " " }]) {
    expect(valid(services, { items: [{ ...item, ...wrong }] }), JSON.stringify(wrong)).toBe(false);
  }
});

it("packages: adsız ya da kuruşlu fiyatlı paket reddedilir, fiyat boş kalabilir", () => {
  const item = { name: "Aylık", duration: "1 ay", price: null, details: "Salon kullanımı" };
  expect(valid(packages, { items: [item, { ...item, price: 1800 }] })).toBe(true);
  for (const wrong of [{ name: " " }, { price: 9.5 }, { price: -1 }]) {
    expect(valid(packages, { items: [{ ...item, ...wrong }] }), JSON.stringify(wrong)).toBe(false);
  }
});

describe("catalog", () => {
  const item = { name: "Karton bardak", category: "", packSize: null, minOrder: "", price: null };
  it("en fazla 50 ürün, fiyat kuruşlu olabilir", () => {
    expect(valid(catalog, { items: Array(50).fill({ ...item, price: 0.95, packSize: 1000 }), catalogUrl: null })).toBe(true);
    expect(valid(catalog, { items: Array(51).fill(item), catalogUrl: null })).toBe(false);
    for (const wrong of [{ name: " " }, { price: -1 }, { price: 1.255 }, { packSize: 0 }, { packSize: 1.5 }]) {
      expect(valid(catalog, { items: [{ ...item, ...wrong }], catalogUrl: null }), JSON.stringify(wrong)).toBe(false);
    }
  });
  it("yalnızca katalog linki olan blok boş sayılmaz, link https olmalı", () => {
    expect(catalog.isEmpty({ items: [], catalogUrl: "https://example.com/katalog" }, now)).toBe(false);
    expect(valid(catalog, { items: [], catalogUrl: "http://example.com" })).toBe(false);
  });
  it("seçilen ürünler hazır mesaja yazılır", () => {
    expect(askMessage(["Bardak", "Çanta"])).toBe("Merhaba, kartınızdan ulaşıyorum. Şu ürünler hakkında bilgi alabilir miyim?\n- Bardak\n- Çanta");
  });
});

it("company_info: T.C. kimlik numarası (11 hane) reddedilir", () => {
  const data = { legalName: "Örnek Ltd. Şti.", taxOffice: "", taxNumber: "", regions: "" };
  expect(valid(companyInfo, data)).toBe(true);
  expect(valid(companyInfo, { ...data, taxNumber: "1234567890" })).toBe(true);
  expect(valid(companyInfo, { ...data, taxNumber: "12345678901" })).toBe(false);
});

it("health_info: tek bilgi yazılması yeter", () => {
  expect(healthInfo.isEmpty(healthInfo.defaults, now)).toBe(true);
  expect(healthInfo.isEmpty({ ...healthInfo.defaults, memberships: "Örnek Derneği" }, now)).toBe(false);
  expect(valid(healthInfo, { ...healthInfo.defaults, specialty: "İç hastalıkları" })).toBe(true);
});

it("lawyer_info: reklam sayılan ifade reddedilir, tek bilgi yazılması yeter", () => {
  const data = { ...lawyerInfo.defaults, barAssociation: "İzmir Barosu", barNumber: "123", unionNumber: "4567" };
  expect(lawyerInfo.isEmpty(data, now)).toBe(false);
  expect(lawyerInfo.isEmpty({ ...lawyerInfo.defaults, areas: "İş hukuku" }, now)).toBe(false);
  expect(lawyerInfo.isEmpty(lawyerInfo.defaults, now)).toBe(true);
  expect(valid(lawyerInfo, { ...data, areas: "İş hukuku\nGüven iyileştirme" })).toBe(true);
  for (const areas of ["Ceza hukuku UZMANI", "Uzmanlık alanı: iş hukuku", "En iyi boşanma", "Müvekkillerimiz", "Referanslar"]) {
    expect(valid(lawyerInfo, { ...data, areas }), areas).toBe(false);
  }
  expect(valid(lawyerInfo, { ...data, barNumber: "12a" })).toBe(false);
  expect(valid(lawyerInfo, { ...data, kep: "kep" })).toBe(false);
});

it("class_schedule: günü ya da geçerli saati olmayan ders reddedilir", () => {
  const lesson = { name: "Boks", days: ["mon"], start: "19:00", end: null, trainer: "" };
  expect(valid(classSchedule, { classes: [lesson, { ...lesson, end: "20:00" }] })).toBe(true);
  for (const wrong of [{ days: [] }, { days: ["pzt"] }, { start: "" }, { start: "24:00" }, { end: "9:00" }, { name: "" }]) {
    expect(valid(classSchedule, { classes: [{ ...lesson, ...wrong }] }), JSON.stringify(wrong)).toBe(false);
  }
});

it("iban: numara blok verisine yazılamaz, IBAN'ı olmayan sayfada bölüm açılmaz", () => {
  expect(iban.schema.parse({ iban: "TR330006100519786457841326" })).toEqual({});
  expect(iban.isAvailable?.({ externalLinks: true })).toBe(false);
  expect(iban.isAvailable?.({ externalLinks: true, revealIbans: async () => ({ ok: true, accounts: [] }) })).toBe(true);
});

it("google_review yalnızca Google adresi kabul eder", () => {
  for (const url of ["https://g.page/r/abc/review", "https://maps.app.goo.gl/abc", "https://search.google.com/local/writereview?placeid=x"]) {
    expect(valid(googleReview, { url })).toBe(true);
  }
  for (const url of ["https://google.com.kotu.com/x", "https://kotu.com/google.com", "https://evilgoogle.com"]) {
    expect(valid(googleReview, { url })).toBe(false);
  }
});

it("social: doldurulmayan hesap görünmez, hatalı hesap reddedilir", () => {
  const parsed = social.schema.parse({ accounts: { instagram: "@ahmet" }, website: null, links: [] });
  expect(social.isEmpty(parsed, now)).toBe(false);
  expect(valid(social, { accounts: { instagram: "https://kotu.com/a" }, website: null, links: [] })).toBe(false);
});

it("trade_license: alanlardan birinin yazılması yeter", () => {
  expect(tradeLicense.isEmpty({ number: "123", businessName: "" }, now)).toBe(false);
  expect(tradeLicense.isEmpty({ number: "", businessName: "" }, now)).toBe(true);
});

it("working_hours: 25:00 reddedilir", () => {
  const days = { ...workingHours.defaults.days, mon: { open: "09:00", close: "25:00" } };
  expect(valid(workingHours, { days })).toBe(false);
});

it("location: ofis adresi yalnızca boşsa geçer", () => {
  const office = { name: "Ofis", phone: null, address: "Ofis adresi", mapsUrl: null, website: null };
  expect(location.inherit?.({ address: "", mapsUrl: null }, office).address).toBe("Ofis adresi");
  expect(location.inherit?.({ address: "Kendi adresim", mapsUrl: null }, office).address).toBe("Kendi adresim");
});

describe("readBlockData", () => {
  afterEach(() => vi.restoreAllMocks());

  it("bozuk veriyi atlar, değerini değil yalnızca alan adını loglar", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(readBlockData(tradeLicense, { number: 5551234567, businessName: "x" }, 1)).toBeNull();
    expect(JSON.stringify(log.mock.calls)).toContain("number");
    expect(JSON.stringify(log.mock.calls)).not.toContain("5551234567");
  });

  it("eski sürümü dönüştürür, dönüştürme hata verirse atlar", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const v2 = {
      ...tradeLicense,
      version: 2,
      migrate: (old: unknown) => ({ number: (old as { no: string }).no.trim(), businessName: "Ofis" }),
    };
    expect(readBlockData(v2, { no: " 42 " }, 1)).toEqual({ data: { number: "42", businessName: "Ofis" } });
    expect(readBlockData(v2, {}, 1)).toBeNull();
  });
});
