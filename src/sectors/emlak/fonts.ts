import { DM_Serif_Display, Inter } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin. Yazı, ölçüsü uydurulmuş
// yedek fontla hemen görünür, font gelince sayfa kaymadan değişir.
const display = DM_Serif_Display({
  subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-emlak-display", display: "swap", preload: false,
});
const body = Inter({
  subsets: ["latin", "latin-ext"], variable: "--font-emlak-body", display: "swap", preload: false,
});

export const fontClass = `${display.variable} ${body.variable}`;

export const fontVariables = {
  "--font-display": '"Emlak Display TR", var(--font-emlak-display)',
  "--font-body": '"Emlak Body TR", var(--font-emlak-body)',
};
