import { describe, expect, it } from "vitest";
import { parseSiteUrl } from "./site-url";

describe("parseSiteUrl", () => {
  it.each([
    ["https://example.com", "https://example.com"],
    ["https://example.com/", "https://example.com"],
    ["http://localhost:3000", "http://localhost:3000"],
    ["http://192.168.1.20:3000", "http://192.168.1.20:3000"],
  ])("%s kabul edilir", (input, expected) => {
    expect(parseSiteUrl(input)).toBe(expected);
  });

  it.each([
    undefined,
    "",
    "example.com",
    "http://example.com",
    "https://example.com/kartlar",
    "https://example.com?a=1",
    "ftp://example.com",
  ])("%s reddedilir", (input) => {
    expect(() => parseSiteUrl(input)).toThrow("NEXT_PUBLIC_SITE_URL");
  });
});
