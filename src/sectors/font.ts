import localFont from "next/font/local";
import "./font.css";

/**
 * Sayfanın yazısı üç kalınlıktır: 400, 500, 600. Başkası istenirse tarayıcı en yakınını kullanır.
 * Bir kalınlığın bütün Türkçe harfleri tek dosyadadır. Dosya ikiye bölünürse yavaş bağlantıda `ğ ş İ` bir yazı tipinde,
 * kelimenin kalanı yedek fontta görünür. Önceden istenir, inene kadar ölçüsü uydurulmuş yedek font durur.
 */
const sans = localFont({
  src: [
    { path: "./fonts/kart-sans-400.woff2", weight: "400" },
    { path: "./fonts/kart-sans-500.woff2", weight: "500" },
    { path: "./fonts/kart-sans-600.woff2", weight: "600" },
  ],
  variable: "--font-sans-tr",
  display: "swap",
});

/** Bütün sayfaların tek yazı ailesi. Sektörler adın genişliğini ve kalınlığını değiştirerek ayrışır (`nameFont.ts`). */
export const fontClass = `${sans.variable} font-kart`;
