import { Archivo, Archivo_Black } from "next/font/google";
import "./fonts.css";

// preload kapalı: açılmayan sektörlerin fontları önden indirilmesin.
// Geniş başlık için Archivo'nun genişlik ayarlı dosyası 90 KB, Archivo Black 18 KB.
const display = Archivo_Black({
  subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-galeri-display", display: "swap", preload: false,
});
const body = Archivo({
  subsets: ["latin", "latin-ext"], variable: "--font-galeri-body", display: "swap", preload: false,
});

export const fontClass = `${display.variable} ${body.variable}`;

export const fontVariables = {
  "--font-display": '"Galeri Display TR", var(--font-galeri-display)',
  "--font-body": '"Galeri Body TR", var(--font-galeri-body)',
};
