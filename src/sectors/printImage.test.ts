import { describe, expect, it } from "vitest";
import { createPrintImage } from "./printImage";
import { allSectors } from "./registry";

describe.each(allSectors.filter((sector) => sector.print))("kart baskısı: $id", (sector) => {
  it.each(["front", "back"] as const)("%s: 91,6 × 60 mm, 600 dpi", async (side) => {
    const png = Buffer.from(await createPrintImage(sector, {
      palette: sector.palettes[0].id, profile: { fullName: "Muhammed Şükrü Karamehmetoğulları", title: null }, qrUrl: "https://ornek.com/k/ABCD2345?s=q",
    }, side));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2164, 1417]);
    expect(png.subarray(37, 41).toString()).toBe("pHYs");
  }, 30_000);
});
