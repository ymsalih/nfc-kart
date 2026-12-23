import { Barlow, Barlow_Condensed } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin.
const display = Barlow_Condensed({
  subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-spor-display", display: "swap", preload: false,
});
const body = Barlow({
  subsets: ["latin", "latin-ext"], weight: ["400", "600"], variable: "--font-spor-body", display: "swap", preload: false,
});

export const fontClass = `${display.variable} ${body.variable}`;

export const fontVariables = {
  "--font-display": '"Spor Display TR", var(--font-spor-display)',
  "--font-body": '"Spor Body TR", var(--font-spor-body)',
};
