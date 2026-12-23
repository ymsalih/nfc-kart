export interface VCardContact {
  fullName: string;
  title: string | null;
  company: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  url: string | null;
}

const escape = (value: string) =>
  value.trim().replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/([;,])/g, "\\$1");

/** vCard 3.0: iPhone ve Android'in ikisinin de sorunsuz okuduğu sürüm. */
export function createVCard(contact: VCardContact): string {
  // Rehber soyadına göre sıralar: son kelime soyadı, tek kelimeyse yalnızca ad.
  const words = contact.fullName.trim().split(/\s+/);
  const family = words.length > 1 ? words.pop()! : "";
  const given = words.join(" ");

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escape(family)};${escape(given)};;;`,
    `FN:${escape(contact.fullName)}`,
    contact.company && `ORG:${escape(contact.company)}`,
    contact.title && `TITLE:${escape(contact.title)}`,
    contact.phone && `TEL;TYPE=CELL,VOICE:${contact.phone}`,
    contact.whatsapp && contact.whatsapp !== contact.phone && `TEL;TYPE=CELL:${contact.whatsapp}`,
    contact.email && `EMAIL;TYPE=INTERNET:${escape(contact.email)}`,
    contact.url && `URL:${contact.url}`,
    "END:VCARD",
  ];
  return lines.filter(Boolean).map((line) => `${line}\r\n`).join("");
}

export function vcardResponse(contact: VCardContact, fileName: string): Response {
  return new Response(createVCard(contact), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      // inline: iPhone kişi kartını doğrudan açar. Android her durumda indirip rehberi önerir.
      "Content-Disposition": `inline; filename="${fileName}.vcf"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
