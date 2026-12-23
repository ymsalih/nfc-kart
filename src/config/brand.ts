/** Marka bilgilerinin tek kaynağı. Marka adı başka hiçbir dosyaya yazılmaz. */
export const brand: { name: string; description: string; whatsapp: string | null } = {
  // TODO: Marka adı kesinleşince değiştirilecek.
  name: "Marka Adı",
  description: "Kişiye özel NFC ve QR kartlar",
  // TODO: Kartı çalışmayan müşterinin yazacağı numara, +905xxxxxxxxx biçiminde. Boşken düğme görünmez.
  whatsapp: null,
};
