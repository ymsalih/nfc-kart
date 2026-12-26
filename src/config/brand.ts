/** Marka bilgilerinin tek kaynağı. Marka adı başka hiçbir dosyaya yazılmaz. */
export const brand: { name: string; description: string; whatsapp: string | null } = {
  name: "Dijital Profilim",
  description: "Kişiye özel NFC ve QR kartlar",
  // Siparişlerin ve kartı çalışmayan müşterinin yazacağı numara, +905xxxxxxxxx biçiminde. null ise düğmeler görünmez.
  whatsapp: "+905449282842",
};
