import { Bricolage_Grotesque } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin.
const grotesque = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"], variable: "--font-genel", display: "swap", preload: false,
});

export const fontClass = grotesque.variable;

const family = '"Genel TR", var(--font-genel)';
export const fontVariables = { "--font-display": family, "--font-body": family };
