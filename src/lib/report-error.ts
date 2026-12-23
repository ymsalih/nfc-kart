import "server-only";
import { after } from "next/server";
import { brand } from "@/config/brand";
import { sendMail } from "./mail";

const HOUR = 60 * 60 * 1000;
const MAX_PER_HOUR = 10;
const sentAt = new Map<string, number>();

/** E-postaya kişisel bilgi düşmesin: adres, IBAN ve telefon gibi uzun rakam dizileri silinir. */
export function scrub(text: string): string {
  return text
    .replace(/[^\s@"'<>(),;=]+@[^\s@"'<>(),;=]+/g, "[e-posta]")
    .replace(/\bTR(?:\s?\d){10,}/gi, "[iban]")
    .replace(/\+?\d(?:[\s().-]?\d){6,}/g, "[numara]");
}

/** Aynı hata saatte bir kez, toplam en fazla 10 e-posta. Bellekte tutulur: veritabanı çöktüğünde de çalışmalı. */
export function shouldSend(key: string, now = Date.now()): boolean {
  for (const [old, time] of sentAt) if (now - time >= HOUR) sentAt.delete(old);
  if (sentAt.has(key) || sentAt.size >= MAX_PER_HOUR) return false;
  sentAt.set(key, now);
  return true;
}

export async function sendAlert(error: unknown, place: string): Promise<void> {
  const to = process.env.ALERT_EMAIL;
  if (!to) return;
  const message = scrub(error instanceof Error ? error.message : String(error)).slice(0, 500);
  if (!shouldSend(`${place}\n${message}`)) return;
  try {
    await sendMail({
      to,
      subject: `${brand.name}: sitede hata`,
      text: `Yer: ${place}\nHata: ${message}\nZaman: ${new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}\n\nAyrıntısı barındırma panelindeki günlüklerde. Aynı hata için bir saat boyunca yeniden e-posta gelmez.`,
    });
  } catch (mailError) {
    // Buradan yeniden hata bildirilmez, yoksa e-posta bozukken döngüye girer.
    console.error("Hata bildirimi gönderilemedi:", mailError instanceof Error ? mailError.message : "bilinmeyen hata");
  }
}

/** Yakalanan ve ziyaretçiye yansıtılmayan hatalar için: günlüğe yazar, yöneticiye haber verir, beklemez. */
export function reportError(error: unknown, place: string): void {
  console.error(`${place}:`, error);
  try {
    after(() => sendAlert(error, place));
  } catch {
    // İstek dışında (betik, test) after() yoktur.
    void sendAlert(error, place);
  }
}
