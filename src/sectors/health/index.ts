import type { SectorDefinition } from "../types";

/**
 * Sağlık mesleklerinin ortak kuralları: 12.11.2025 tarihli Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme
 * Faaliyetleri Hakkında Yönetmelik (SPEC 12, madde 22). Fiyat, kampanya ve yorum bölümü bilerek yoktur.
 */
export const healthSector = {
  allowedBlocks: ["health_info", "about", "working_hours", "location", "social"],
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  showsEmail: true,
  showsUpdatedAt: true,
  policy: { brandFooter: false },
  contentWarnings: [{
    terms: [
      "ücret", "fiyat", "₺", "indirim", "kampanya", "promosyon", "hediye", "çekiliş",
      "en iyi", "garanti", "mucize", "kesin çözüm", "memnun", "teşekkür", "öncesi ve sonrası",
    ],
    message: "Sağlık tanıtım kuralları fiyatı, kampanyayı, hasta teşekkürünü ve üstünlük bildiren sözü yasaklar. Bu ifadeyi sayfanızdan çıkarın ya da bize sorun.",
  }],
} satisfies Partial<SectorDefinition>;
