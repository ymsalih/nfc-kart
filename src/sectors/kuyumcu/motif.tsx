import type { ColorOf } from "../types";
import { corner, STONE } from "../print/ornament";

/** Kartın simgesi: pırlanta. Fotoğraf yüklenirse onun yerine geçer. */
export function Motif({ color }: { color: ColorOf }) {
  return <path fill="none" stroke={color("metal")} strokeWidth="4.5" strokeLinejoin="round" transform="translate(214 56) scale(0.82)" d={STONE} />;
}

export const Corner = ({ color }: { color: ColorOf }) => corner(color("metal"));
