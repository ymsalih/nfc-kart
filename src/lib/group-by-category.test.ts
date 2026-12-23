import { expect, it } from "vitest";
import { groupByCategory } from "./group-by-category";

it("kategoriler ilk geçtiği sırayla, kategorisizler başta", () => {
  const item = (name: string, category = "") => ({ name, category });
  const groups = groupByCategory([item("Kesim", "Saç"), item("Sakal"), item("Boya", "Saç")]);
  expect(groups.map((group) => [group.category, group.items.map(({ name }) => name)])).toEqual([["", ["Sakal"]], ["Saç", ["Kesim", "Boya"]]]);
});
