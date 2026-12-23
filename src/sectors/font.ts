import { Mona_Sans } from "next/font/google";
import "./font.css";

// preload kapalı: yazı, ölçüsü uydurulmuş yedek fontla hemen görünür, font gelince sayfa kaymadan değişir.
const sans = Mona_Sans({
  subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-mona", display: "swap", preload: false,
});

/** Bütün sayfaların tek yazı ailesi. Sektörler genişliğini ve kalınlığını değiştirerek ayrışır (`nameStyle`). */
export const fontClass = `${sans.variable} font-kart`;
