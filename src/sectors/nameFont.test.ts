import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { nameFont, nameFontFile } from "./nameFont";
import { printNameStyle } from "./print/front";
import { allSectors } from "./registry";

const css = readFileSync("src/sectors/font.css", "utf8");

it.each(allSectors.map((sector) => [sector.id, printNameStyle(sector)] as const))("%s: adın yazı tipi dosyası ve tanımı var", (_, nameStyle) => {
  const file = nameFontFile(nameStyle);
  if (!file) return;
  expect(existsSync(`public${file}`), file).toBe(true);
  expect(css).toContain(file);
  expect(css).toContain(`font-family: ${String(nameFont(nameStyle).fontFamily).split(",")[0]};`);
});

/** WOFF2 başlığındaki tablo listesinde değişken fontun eksen tablosu (fvar, 47 numara) var mı? */
function isVariable(file: string): boolean {
  const data = readFileSync(file);
  let at = 48;
  const skipNumber = () => { while (data[at++]! & 0x80); };
  for (let left = data.readUInt16BE(12); left > 0; left--) {
    const flags = data[at++]!;
    const [tag, version] = [flags & 63, flags >> 6];
    if (tag === 47) return true;
    if (tag === 63) at += 4;
    skipNumber();
    if (tag === 10 || tag === 11 ? version !== 3 : version !== 0) skipNumber();
  }
  return false;
}

// iPhone değişken dosyayı en ince haliyle çiziyor, sayfa okunmuyor.
it("tarayıcıya değişken yazı tipi gönderilmez", () => {
  const files = ["src/sectors/fonts", "public/fonts"].flatMap((folder) => readdirSync(folder).filter((name) => name.endsWith(".woff2")).map((name) => `${folder}/${name}`));
  expect(files.length).toBeGreaterThan(0);
  expect(files.filter(isVariable)).toEqual([]);
  expect(css).not.toMatch(/font-stretch|font-weight: \d+ \d+/);
});
