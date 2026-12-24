import type { ColorOf } from "../types";

const LINES = [0, 1, 2, 3, 4];
/** Yakası açılan ceket gibi iki yandan ortaya inen çizgi demetleri. Geniş ekranda da kenara ulaşsın diye uzundur. */
const lapel = (top: number) => LINES.map((i) => `M-930 ${top + i * 11 - 816}L270 ${top + i * 11}L1470 ${top + i * 11 - 816}`).join("");

/** Basılı karttaki kıvrımların sayfadaki hali. */
export function Motif({ color }: { color: ColorOf }) {
  return <path fill="none" stroke={color("card-motif")} strokeWidth="4" strokeLinejoin="round" d={[-30, 80, 190, 300].map(lapel).join("")} />;
}
