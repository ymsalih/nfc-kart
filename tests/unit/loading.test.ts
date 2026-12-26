import { existsSync, globSync } from "node:fs";
import { expect, it } from "vitest";

/** Üst klasörün yükleniyor ekranı menüden geçişte yetmez, Next.js geliştirirken uyarır. */
it("panel ve yönetimin her sayfasının kendi yükleniyor ekranı var", () => {
  const pages = globSync("src/app/(account)/{panel,yonetim}/**/page.tsx");
  expect(pages.length).toBeGreaterThan(10);
  expect(pages.filter((page) => !existsSync(page.replace(/page\.tsx$/, "loading.tsx")))).toEqual([]);
});
