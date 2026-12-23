import { Cormorant_Garamond, Inter } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin.
const display = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"], weight: "600", variable: "--font-guzellik-display", display: "swap", preload: false,
});
const body = Inter({
  subsets: ["latin", "latin-ext"], variable: "--font-guzellik-body", display: "swap", preload: false,
});

export const fontClass = `${display.variable} ${body.variable}`;

export const fontVariables = {
  "--font-display": '"Guzellik Display TR", var(--font-guzellik-display)',
  "--font-body": '"Guzellik Body TR", var(--font-guzellik-body)',
};
