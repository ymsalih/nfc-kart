import { expect, it } from "vitest";
import { readVisit } from "./visit";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const visit = (userAgent: string, query = "", init: RequestInit = {}) =>
  readVisit(new Request(`https://example.com/k/ABCD2345${query}`, {
    ...init, headers: { "user-agent": userAgent, ...(init.headers as Record<string, string>) },
  }));

it("kaynağı ve cihazı ayırır", () => {
  expect(visit(IPHONE)).toEqual({ source: "nfc", device: "ios" });
  expect(visit(ANDROID, "?s=q")).toEqual({ source: "qr", device: "android" });
  expect(visit("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/140.0")).toEqual({ source: "nfc", device: "other" });
  expect(visit(ANDROID.replace("; K)", "; CUBOT NOTE 50)"))).not.toBeNull();
  expect(visit(`${IPHONE} Instagram 390.0.0.28.85`)).not.toBeNull();
});

it.each([
  "", "WhatsApp/2.24.6.77 A", "TelegramBot (like TwitterBot)", "facebookexternalhit/1.1",
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "Slackbot-LinkExpanding 1.0",
  "LinkedInBot/1.0", "curl/8.4.0", "UptimeRobot/2.0", "Mozilla/5.0 (compatible; bingbot/2.0)",
])("sayılmaz: %s", (userAgent) => expect(visit(userAgent)).toBeNull());

it("ön yükleme ve HEAD isteği sayılmaz", () => {
  expect(visit(ANDROID, "", { headers: { "sec-purpose": "prefetch;prerender" } })).toBeNull();
  expect(visit(IPHONE, "", { headers: { "x-purpose": "preview" } })).toBeNull();
  expect(visit(ANDROID, "", { method: "HEAD" })).toBeNull();
});
