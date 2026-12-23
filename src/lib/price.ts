const lira = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });

/** ₺ simgesi yazı tipinin ek dosyasını indirtir, "TL" indirmez. */
export const formatPrice = (price: number) => `${lira.format(price)} TL`;
