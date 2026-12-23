import { Source_Serif_4 } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin.
const serif = Source_Serif_4({
  subsets: ["latin", "latin-ext"], variable: "--font-avukat", display: "swap", preload: false,
});

export const fontClass = serif.variable;

const family = '"Avukat TR", var(--font-avukat)';
export const fontVariables = { "--font-display": family, "--font-body": family };
