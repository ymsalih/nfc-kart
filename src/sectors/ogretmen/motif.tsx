import type { ColorOf } from "../types";

/** Açık kitap, ortası (0, 0), 172 × 124. */
export const BOOK = "M0 -42C-18 -58 -46 -62 -70 -58V42C-46 38 -18 42 0 56C18 42 46 38 70 42V-58C46 -62 18 -58 0 -42V56M-70 -46H-84V54H-14C-8 54 -6 60 0 60C6 60 8 54 14 54H84V-46H70";
export const BOOK_LINES = [-38, -22, -6, 10, 26].map((y) => `M-56 ${y}C-42 ${y - 2} -26 ${y + 2} -14 ${y + 10}M56 ${y}C42 ${y - 2} 26 ${y + 2} 14 ${y + 10}`).join("");

export function Motif({ color }: { color: ColorOf }) {
  return (
    <g transform="translate(270 118) scale(1.32)" fill="none" stroke={color("card-motif")} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      <path d={BOOK} />
    </g>
  );
}
