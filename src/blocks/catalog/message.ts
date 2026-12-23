/** Seçilen ürünlerle hazır WhatsApp mesajı. */
export const askMessage = (names: string[]) =>
  ["Merhaba, kartınızdan ulaşıyorum. Şu ürünler hakkında bilgi alabilir miyim?", ...names.map((name) => `- ${name}`)].join("\n");

/** İşaret kutularının form alanı adı. */
export const PRODUCT_FIELD = "urun";
