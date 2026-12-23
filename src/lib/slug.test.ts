import { readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { isNameSlug, isValidSlug, RESERVED_SLUGS, slugify } from "./slug";

it.each([
  ["Şule Işıkoğlu", "sule-isikoglu"],
  ["İbrahim ÇAĞRI Öz", "ibrahim-cagri-oz"],
  ["  Hâkan  K. & Oğulları ", "hakan-k-ogullari"],
  ["IŞIL", "isil"],
  ["???", ""],
])("%s → %s", (input, expected) => expect(slugify(input)).toBe(expected));

it("60 karakterde keser, tireyle bitmez", () => {
  const slug = slugify(`${"a".repeat(59)} bcd`);
  expect(slug).toBe("a".repeat(59));
  expect(isValidSlug(slug)).toBe(true);
});

it("biçimi bozuk ve rezerve adres reddedilir", () => {
  for (const bad of ["", "a", "-ab", "ab-", "a--b", "Ab", "a_b", "k", "panel", "a".repeat(61)]) {
    expect(isValidSlug(bad)).toBe(false);
  }
});

it.each([
  ["sule-isikoglu", true], ["isikoglu", true], ["sule-isikoglu-482", true],
  ["en-iyi-avukat", false], ["avukat-sule-isikoglu", false], ["sule-isikoglu-izmir", false], ["482", false],
])("%s yalnızca Şule Işıkoğlu adından mı oluşuyor: %s", (slug, expected) => expect(isNameSlug(slug, "Şule Işıkoğlu")).toBe(expected));

it("uygulamadaki bütün üst düzey rotalar rezervedir", () => {
  const routes = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !/^[[_]/.test(entry.name))
      .flatMap((entry) => (entry.name.startsWith("(") ? routes(`${dir}/${entry.name}`) : [entry.name]));
  const found = routes("src/app");
  expect(found).toContain("k");
  for (const route of found) expect(RESERVED_SLUGS).toContain(route);
});
