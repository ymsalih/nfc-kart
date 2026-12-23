import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin.
const body = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"], variable: "--font-toptanci-body", display: "swap", preload: false,
});
const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"], weight: "500", variable: "--font-toptanci-mono", display: "swap", preload: false,
});

export const fontClass = `${body.variable} ${mono.variable}`;

const sans = '"Toptanci Body TR", var(--font-toptanci-body)';
export const fontVariables = {
  "--font-display": sans,
  "--font-body": sans,
  "--font-mono": '"Toptanci Mono TR", var(--font-toptanci-mono), monospace',
};
