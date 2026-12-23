import "server-only";
import { createHmac } from "node:crypto";

/**
 * Ziyaretçinin günlük özeti. IP hiçbir yere yazılmaz; anahtar her gün değiştiği için
 * aynı kişi ertesi gün farklı görünür.
 */
export function visitorHash(headers: Headers, now = new Date()): string {
  const day = now.toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  const dailyKey = createHmac("sha256", masterKey()).update(day).digest();
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "";
  return createHmac("sha256", dailyKey)
    .update(`${ip}\n${headers.get("user-agent") ?? ""}`)
    .digest("base64url");
}

/** Hız sınırı anahtarında e-posta açık yazılmasın diye. */
export function privateHash(value: string): string {
  return createHmac("sha256", masterKey()).update(value).digest("base64url");
}

function masterKey(): string {
  const secret = process.env.VISITOR_HASH_SECRET;
  if (!secret || secret.length < 32) throw new Error("VISITOR_HASH_SECRET boş ya da kısa (.env.example).");
  return secret;
}
