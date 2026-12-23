const whole = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const withKurus = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "1.250 TL", "12,50 TL". ₺ simgesi yazı tipinin ek dosyasını indirtir, "TL" indirmez. */
export const formatPrice = (price: number) => `${(Number.isInteger(price) ? whole : withKurus).format(price)} TL`;

/** "1.250,50", "1.250" ve "12.5" → 1250.5, 1250, 12.5. Tutara benzemiyorsa null. */
export function parsePrice(input: string): number | null {
  const text = input.replace(/\s/g, "");
  const isTurkish = text.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(text);
  const plain = isTurkish ? text.replaceAll(".", "").replace(",", ".") : text;
  return /^\d+(\.\d{1,2})?$/.test(plain) ? Number(plain) : null;
}
