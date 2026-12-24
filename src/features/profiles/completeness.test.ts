import { expect, test } from "vitest";
import { emptyBlockLabels, hasOwnContent } from "./completeness";

const block = (type: string, isEmpty: boolean, isVisible = true) => ({ type, isEmpty, isVisible });

test("yalnızca açık ve boş bölümler eksik sayılır", () => {
  expect(emptyBlockLabels([block("about", true), block("services", true, false), block("campaign", true), block("iban", false)])).toEqual(["Hakkımda"]);
  expect(emptyBlockLabels([block("about", false)])).toEqual([]);
});

test("form ve IBAN gibi hep dolu sayılan bölümler sayfayı dolu göstermez", () => {
  expect(hasOwnContent([block("iban", false), block("lead_form", false), block("about", true)])).toBe(false);
  expect(hasOwnContent([block("about", false, false)])).toBe(false);
  expect(hasOwnContent([block("about", false)])).toBe(true);
});
