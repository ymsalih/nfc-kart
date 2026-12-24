import localFont from "next/font/local";
import "./font.css";

/**
 * Bütün Türkçe harfler tek dosyadadır. Dosya ikiye bölünürse yavaş bağlantıda `ğ ş İ` bir yazı tipinde,
 * kelimenin kalanı yedek fontta görünür. Önceden istenir, inene kadar ölçüsü uydurulmuş yedek font durur.
 */
const sans = localFont({
  src: "./fonts/kart-sans.woff2",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
  variable: "--font-sans-tr",
  display: "swap",
});

/** Bütün sayfaların tek yazı ailesi. Sektörler genişliğini ve kalınlığını değiştirerek ayrışır (`nameStyle`). */
export const fontClass = `${sans.variable} font-kart`;
