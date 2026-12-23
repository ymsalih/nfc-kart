import { Bebas_Neue, Inter } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin.
const display = Bebas_Neue({
  subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-berber-display", display: "swap", preload: false,
});
const body = Inter({
  subsets: ["latin", "latin-ext"], variable: "--font-berber-body", display: "swap", preload: false,
});

export const fontClass = `${display.variable} ${body.variable}`;

export const fontVariables = {
  "--font-display": '"Berber Display TR", var(--font-berber-display)',
  "--font-body": '"Berber Body TR", var(--font-berber-body)',
};
