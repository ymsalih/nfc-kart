import { expect, it } from "vitest";
import { securityHeaders } from "./security-headers";

const find = (name: string, options: Parameters<typeof securityHeaders>[0]) =>
  securityHeaders(options).find((header) => header.key === name)?.value;

it("https zorlaması yalnızca https sitede açılır, yerel ağdaki deneme bozulmaz", () => {
  const live = { isHttps: true, isDev: false, isTrial: false };
  const local = { isHttps: false, isDev: true, isTrial: true };
  expect(find("Strict-Transport-Security", live)).toContain("max-age=");
  expect(find("Strict-Transport-Security", local)).toBeUndefined();
  expect(find("Content-Security-Policy", live)).toContain("upgrade-insecure-requests");
  expect(find("Content-Security-Policy", local)).not.toContain("upgrade-insecure-requests");
});

it("deneme sitesi arama motoruna girmez, canlı site girer", () => {
  expect(find("X-Robots-Tag", { isHttps: true, isDev: false, isTrial: true })).toBe("noindex");
  expect(find("X-Robots-Tag", { isHttps: true, isDev: false, isTrial: false })).toBeUndefined();
});

it("eval yayında kapalı", () => {
  expect(find("Content-Security-Policy", { isHttps: true, isDev: false, isTrial: false })).not.toContain("unsafe-eval");
});
