import { describe, expect, it } from "vitest";
import { accountHandle, accountName, socialUrl } from "./social";
import { displayHost, toHttpsUrl } from "./url";

describe("socialUrl", () => {
  it.each([
    ["instagram", "@ahmet.emlak", "https://www.instagram.com/ahmet.emlak"],
    ["instagram", "ahmet", "https://www.instagram.com/ahmet"],
    ["instagram", "https://www.instagram.com/ahmet/?igsh=abc", "https://www.instagram.com/ahmet/"],
    ["instagram", "http://instagram.com/ahmet", "https://instagram.com/ahmet"],
    ["instagram", "instagram.com/ahmet", "https://instagram.com/ahmet"],
    ["tiktok", "@ahmet", "https://www.tiktok.com/@ahmet"],
    ["youtube", "ahmet", "https://www.youtube.com/@ahmet"],
    ["x", "https://twitter.com/ahmet", "https://twitter.com/ahmet"],
    ["linkedin", "ahmet-yilmaz", "https://www.linkedin.com/in/ahmet-yilmaz"],
    ["linkedin", "https://tr.linkedin.com/in/ahmet", "https://tr.linkedin.com/in/ahmet"],
    ["telegram", "@ahmet", "https://t.me/ahmet"],
    ["github", "ahmet", "https://github.com/ahmet"],
    ["github", "https://github.com/ahmet?tab=repositories", "https://github.com/ahmet"],
  ] as const)("%s: %s", (platform, input, expected) => expect(socialUrl(platform, input)).toBe(expected));

  it.each([
    "", "@", "ahmet yılmaz", "https://kotu-site.com/ahmet", "https://instagram.com.kotu.com/ahmet",
    "https://instagram.com", "javascript:alert(1)//instagram.com/",
  ])("instagram: %s reddedilir", (input) => expect(socialUrl("instagram", input)).toBeNull());
});

it("toHttpsUrl", () => {
  expect(toHttpsUrl("www.site.com/a")).toBe("https://www.site.com/a");
  expect(toHttpsUrl("http://site.com")).toBe("https://site.com");
  for (const bad of ["", "site", "javascript:alert(1)", "ftp://site.com", "https://a@site.com", "site .com"]) {
    expect(toHttpsUrl(bad)).toBeNull();
  }
  expect(displayHost("https://www.site.com/a/b")).toBe("site.com");
});

it("kullanıcı adı linkten okunur, adı olmayan linkte boş kalır", () => {
  expect(accountName("https://www.tiktok.com/@ahmet")).toBe("ahmet");
  expect(accountName("https://www.linkedin.com/in/ay%C5%9Fe-i%C5%9F%C4%B1k/")).toBe("ayşe-işık");
  expect(accountName("https://www.youtube.com/watch?v=abc")).toBeNull();
  expect(accountName("https://www.facebook.com/profile.php?id=1")).toBeNull();
  expect(accountName("https://x.com/%E0%A4%A")).toBe("%E0%A4%A");
});

it.each([
  ["instagram", "https://www.instagram.com/ahmet/", "@ahmet"], ["x", "https://x.com/ahmet", "@ahmet"], ["tiktok", "https://www.tiktok.com/@ahmet", "@ahmet"],
  ["youtube", "https://www.youtube.com/@ahmet", "@ahmet"], ["youtube", "https://www.youtube.com/channel/UCabc123", null],
  ["linkedin", "https://www.linkedin.com/in/ahmet", "ahmet"], ["facebook", "https://www.facebook.com/profile.php?id=1", null],
] as const)("%s: %s sayfada %s yazar", (platform, url, handle) => expect(accountHandle(platform, url)).toBe(handle));
