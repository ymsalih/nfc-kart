import { expect, it } from "vitest";
import { formatPrice } from "@/lib/price";
import { formatDuration, groupServices } from "./format";

const service = (name: string, category = "") => ({ name, category, minutes: null, price: null });

it("fiyat ve süre Türkçe yazılır", () => {
  expect(formatPrice(1250)).toBe("1.250 TL");
  expect([30, 60, 95].map(formatDuration)).toEqual(["30 dk", "1 sa", "1 sa 35 dk"]);
});

it("kategoriler ilk geçtiği sırayla, kategorisizler başta", () => {
  const groups = groupServices([service("Kesim", "Saç"), service("Sakal"), service("Boya", "Saç")]);
  expect(groups.map((group) => [group.category, group.items.map((item) => item.name)])).toEqual([["", ["Sakal"]], ["Saç", ["Kesim", "Boya"]]]);
});
