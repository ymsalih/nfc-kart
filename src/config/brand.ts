/** Marka bilgilerinin tek kaynağı. Marka adı başka hiçbir dosyaya yazılmaz. */
export const brand: { name: string; description: string; whatsapp: string | null } = {
  name: "Dijiprofil",
  description: "Kişiye özel NFC ve QR kartlar",
  // TODO: Siparişlerin ve kartı çalışmayan müşterinin yazacağı numara, +905xxxxxxxxx biçiminde. Boşken düğmeler görünmez.
  whatsapp: null,
};
