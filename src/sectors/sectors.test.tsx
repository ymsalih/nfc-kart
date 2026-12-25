import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { blockRegistry } from "@/blocks/registry";
import { contrastRatio } from "@/lib/contrast";
import { avukat } from "./avukat";
import { diyetisyen } from "./diyetisyen";
import { doktor } from "./doktor";
import { emlak } from "./emlak";
import { allSectors, getSector, sectorIds, selectOpen } from "./registry";
import { initials } from "@/lib/initials";
import { posterOf } from "./poster/layers";
import { cardFaceDesign, swatchOf } from "./print/design";
import { printNameStyle } from "./print/front";
import { pageVariables, resolveActions, resolveBlocks, withOrganization } from "./resolve";
import { SectorPage } from "./SectorPage";
import { shareFontFiles } from "./share-fonts";
import type { ProfileContent } from "./types";

/** İki rengin göze görünen farkı (OKLab uzaklığı). 0,02 ancak fark edilir. */
function difference(a: string, b: string): number {
  const [x, y] = [a, b].map((hex) => {
    const [r, g, bl] = [1, 3, 5].map((start) => {
      const v = parseInt(hex.slice(start, start + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * bl);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * bl);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * bl);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }) as [number[], number[]];
  return Math.hypot(...x.map((value, i) => value - y[i]!));
}

describe.each(allSectors)("sektör: $id", (sector) => {
  it.each(sector.palettes)("palet $id: metin kontrastı en az 4,5:1", ({ variables: v }) => {
    const pairs = [
      ["ink", "bg"], ["ink", "surface"], ["muted", "bg"], ["muted", "surface"],
      ["accent-ink", "accent"], ["field-ink", "field"], ["accent", "bg"],
      ["card-ink", "card"], ["card-muted", "card"], ["card", "card-ink"],
      // Desenin üstüne denk gelen yazı da okunmalı.
      ["card-ink", "card-motif"], ["card-muted", "card-motif"],
    ] as [string, string][];
    for (const [text, background] of pairs) {
      expect(contrastRatio(v[text]!, v[background]!), `${text} / ${background}`).toBeGreaterThanOrEqual(4.5);
    }
    // Form alanının kenarı (WCAG 1.4.11)
    expect(contrastRatio(v["field-line"], v.field)).toBeGreaterThanOrEqual(3);
  });

  it("bütün paletler aynı değişkenleri tanımlar", () => {
    const names = sector.palettes.map((p) => Object.keys(p.variables).sort().join());
    expect(new Set(names).size).toBe(1);
  });

  it.each(sector.palettes)("palet $id: sayfanın üstündeki kartta yazılar okunur", ({ id }) => {
    const v = pageVariables(sector, id);
    const [card, action] = [v["--card"]!, v["--card-action"]!];
    for (const text of ["--card-ink", "--card-muted", "--card-name"]) {
      // Ad büyük ve kalındır (WCAG: 3:1).
      expect(contrastRatio(v[text as "--card"]!, card), text).toBeGreaterThanOrEqual(text === "--card-name" ? 3 : 4.5);
    }
    expect(contrastRatio(v["--card-action-ink"]!, action)).toBeGreaterThanOrEqual(4.5);
    for (const text of ["--ink", "--muted"] as const) expect(contrastRatio(v[text]!, v["--bg"]!), `${text} / zemin`).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(v["--tone"]!, "#ffffff")).toBeGreaterThanOrEqual(3);
    // Düğme zeminden ayrılır.
    expect(contrastRatio(action, card)).toBeGreaterThanOrEqual(2.5);
  });

  it("sayfanın çizimi 40 KB'ı geçmez, her palette çizilir ve adları kendine özeldir", () => {
    for (const { id } of sector.palettes) {
      const { top, bottom } = posterOf(sector, id);
      const svg = renderToStaticMarkup(<svg>{top}{bottom}</svg>);
      expect(svg.length).toBeLessThanOrEqual(40 * 1024);
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]!);
      for (const [, used] of svg.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(used);
      for (const name of ids) expect(name.startsWith(`${sector.id}-`)).toBe(true);
    }
  });

  it("renkler birbirinden kolayca ayrılır: karoda da kartta da", () => {
    const tiles = sector.palettes.map((palette) => swatchOf(sector, palette));
    const faces = cardFaceDesign(sector).palettes.map(({ id, art }) => [id, renderToStaticMarkup(<svg>{art}</svg>).replaceAll(`${sector.id}-${id}`, "")]);
    expect(new Set(faces.map(([, svg]) => svg)).size, "ön yüzü aynı kalan renk var").toBe(faces.length);
    for (const [i, a] of tiles.entries()) for (const b of tiles.slice(i + 1)) expect(difference(a.swatch, b.swatch), `${a.label} / ${b.label}`).toBeGreaterThanOrEqual(0.09);
  });

  it("paylaşım görselinin yazı tipi dosyaları hazır", () => {
    for (const { file } of shareFontFiles(printNameStyle(sector))) expect(existsSync(`src/sectors/fonts/${file}`), file).toBe(true);
  });

  it("varsayılan ve örnek bloklar izinli ve geçerli", () => {
    const allowed = new Set<string>(sector.allowedBlocks);
    for (const { type } of [...sector.defaultBlocks, ...sector.demo.blocks]) expect(allowed).toContain(type);

    const stored = sector.demo.blocks.map((b) => ({ ...b, schemaVersion: blockRegistry.get(b.type)!.version }));
    const shown = resolveBlocks(sector, stored, sector.demo.organization, new Date(0));
    expect(shown.map((b) => b.definition.type)).toEqual(sector.demo.blocks.map((b) => b.type));
  });
});

const profile: ProfileContent = {
  fullName: "Şule Işık", title: null, company: null, phone: "+905321234567", whatsapp: null, whatsappMessage: null, email: null,
};
const sector = { primaryAction: "whatsapp", whatsappMessage: "Merhaba" } as const;

const noLinks = { leadForm: null, vcard: null };

describe("resolveActions", () => {
  it("e-posta düğmesi yalnızca asıl düğmesi e-posta olan sektörde çıkar", () => {
    const withEmail = { ...profile, email: "sule@example.com" };
    expect(resolveActions({ ...sector, primaryAction: "email" }, withEmail, noLinks)[0]).toEqual({
      kind: "email", label: "E-posta", href: "mailto:sule@example.com", isPrimary: true,
    });
    expect(resolveActions(sector, withEmail, noLinks).map((action) => action.kind)).toEqual(["call"]);
  });
  it("iletişim sektörlerinde e-posta da düğme olur, öne geçmez", () => {
    const actions = resolveActions({ ...sector, showsEmail: true }, { ...profile, whatsapp: "+905321234567", email: "sule@example.com" }, noLinks);
    expect(actions.map((action) => action.kind)).toEqual(["whatsapp", "call", "email"]);
  });
  it("WhatsApp numarası boşsa düğmesi yok, arama öne geçer", () => {
    expect(resolveActions(sector, profile, noLinks)).toEqual([
      { kind: "call", label: "Ara", detail: "0532 123 45 67", href: "tel:+905321234567", isPrimary: true },
    ]);
  });
  it("kişinin kendi mesajı sektörünkinin yerine geçer", () => {
    const withWhatsapp = { ...profile, whatsapp: "+905321234567" };
    expect(resolveActions(sector, withWhatsapp, noLinks)[0]).toMatchObject({ kind: "whatsapp", isPrimary: true });
    expect(resolveActions(sector, withWhatsapp, noLinks)[0]!.href).toContain("text=Merhaba");
    expect(resolveActions(sector, { ...withWhatsapp, whatsappMessage: "Selam" }, noLinks)[0]!.href).toContain("text=Selam");
  });
});

it.each([["Kerem Aydoğan", "KA"], ["ismail nur ışık", "İI"], [" Şule ", "Ş"]])("%s baş harfleri %s", (name, letters) => expect(initials(name)).toBe(letters));

it("ofis bilgisi yalnızca boş alanları doldurur", () => {
  const office = { name: "Çınar Ofis", phone: "+902163456789", address: null, mapsUrl: null, website: null };
  expect(withOrganization(profile, office)).toMatchObject({ company: "Çınar Ofis", phone: "+905321234567" });
  expect(withOrganization({ ...profile, phone: null, company: "Kendi" }, office)).toMatchObject({
    company: "Kendi", phone: "+902163456789",
  });
});

describe("onay bekleyen sektör", () => {
  it("bayrak yokken hiçbir yerde görünmez", () => {
    expect(sectorIds).not.toContain("avukat");
    expect(getSector("avukat")).toBeUndefined();
  });
  it("bayrakla açılır, yanlış yazılan ad sessizce geçilmez", () => {
    expect(selectOpen(allSectors, ["avukat"])).toEqual(allSectors);
    for (const id of ["Avukat", "emlak"]) expect(() => selectOpen(allSectors, [id])).toThrow("OPEN_SECTORS");
  });
});

describe("sağlık meslekleri", () => {
  const render = (sector: typeof doktor) => renderToStaticMarkup(
    <SectorPage
      sector={sector} palette="" profile={sector.demo.profile} organization={null} now={new Date(0)}
      blocks={sector.demo.blocks.map((block) => ({ ...block, schemaVersion: 1 }))}
      // Türkiye'de 25 Aralık 00:30
      updatedAt={new Date("2026-12-24T21:30:00Z")}
    />,
  );

  it.each([doktor, diyetisyen])("$id: son güncelleme tarihi yazar, platform tanıtımı yok", (sector) => {
    const html = render(sector);
    expect(html).toContain("Son güncelleme: 25 Aralık 2026");
    expect(html).not.toContain("ürünüdür");
  });
  it.each([doktor, diyetisyen])("$id: fiyat, kampanya, yorum ve numara toplama bölümü eklenemez", ({ allowedBlocks }) => {
    for (const type of ["services", "packages", "campaign", "google_review", "lead_form", "iban"] as const) expect(allowedBlocks).not.toContain(type);
  });
  it("diğer sektörlerde tarih görünmez", () => expect(render(emlak)).not.toContain("Son güncelleme"));
});

describe("avukat", () => {
  const check = (change: object) => Object.keys(avukat.checkProfile!({ fullName: "Şule Işıkoğlu", title: "Avukat", company: "Işıkoğlu Hukuk Bürosu", ...change }));

  it.each([
    [{}], [{ title: null, company: null }], [{ title: "Av." }], [{ slug: "sule-isikoglu" }],
    // Uzman ve Uzmanoğlu gerçek soyadlarıdır.
    [{ fullName: "Ali Uzman", company: "Ali Uzman Hukuk Bürosu", slug: "ali-uzman" }],
  ])("%j kabul edilir", (change) => expect(check(change)).toEqual([]));

  it.each([
    [{ title: "Uzman Avukat" }, "title"], [{ title: "Boşanma Avukatı" }, "title"],
    [{ company: "Uzman Hukuk Bürosu" }, "company"], [{ company: "En İyi Hukuk" }, "company"],
    [{ fullName: "Boşanma Uzmanı Ali Işık" }, "fullName"], [{ fullName: "Avukat Ali Işık" }, "fullName"],
    [{ slug: "en-iyi-avukat" }, "slug"],
  ])("%j reddedilir", (change, field) => expect(check(change)).toEqual([field]));

  it("sayfada dış link, WhatsApp ve platform tanıtımı yok", () => {
    const { demo } = avukat;
    const html = renderToStaticMarkup(
      <SectorPage
        sector={avukat} palette="bordo" organization={null} now={new Date(0)} vcardHref="/kisi.vcf"
        profile={{ ...demo.profile, whatsapp: "+905321234567" }}
        blocks={demo.blocks.map((block) => ({ ...block, schemaVersion: 1 }))}
      />,
    );
    expect([...html.matchAll(/<a [^>]*?href="([^"]*)"/g)].map((match) => match[1])).toEqual(["tel:+905000000000", "/kisi.vcf", "mailto:bilgi@example.com"]);
  });
});
