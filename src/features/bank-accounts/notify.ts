import "server-only";
import { brand } from "@/config/brand";
import { getSiteUrl } from "@/config/site-url";
import { sendMail } from "@/lib/mail";
import { formatPhone } from "@/lib/phone";

/** Her IBAN değişikliğinde kart sahibine gider. IBAN'ın yalnızca son 4 hanesi yazılır (SPEC, bölüm 7.2). */
export async function notifyIbanChange(to: string, change: "added" | "removed", iban: string) {
  const what = change === "added" ? "Sayfanıza eklenen" : "Sayfanızdan kaldırılan";
  const contact = brand.whatsapp ? `\nWhatsApp: ${formatPhone(brand.whatsapp)}` : "";
  try {
    const isSent = await sendMail({
      to,
      subject: "IBAN'ınız değişti",
      text: `Merhaba,\n\nIBAN'ınız değişti. Siz yapmadıysanız hemen bize ulaşın.${contact}\n\n${what} IBAN'ın son 4 hanesi: ${iban.slice(-4)}\n\nSiz yapmadıysanız şifrenizi de yenileyin:\n${getSiteUrl()}/giris/sifremi-unuttum\n\n${brand.name}`,
    });
    if (!isSent) console.error("IBAN değişikliği e-postası gönderilemedi: SMTP ayarları boş (.env.example).");
  } catch (error) {
    console.error("IBAN değişikliği e-postası gönderilemedi:", error instanceof Error ? error.message : "bilinmeyen hata");
  }
}
