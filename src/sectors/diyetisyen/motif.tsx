import type { ColorOf } from "../types";

export const SPROUT_LEAVES = "M8 -40C-6 -88 22 -138 104 -164C112 -98 86 -44 8 -40ZM-5 -34C-48 -34 -78 -62 -80 -114C-36 -112 -5 -80 -5 -34Z";
export const SPROUT_LINES = "M0 0C-1 -20 2 -32 8 -40M8 -40C32 -80 60 -112 88 -140M28 -72L30 -100M50 -98L54 -124M36 -84L64 -86M60 -110L86 -110M0 0C1 -14 -1 -24 -5 -34M-5 -34C-22 -60 -44 -84 -64 -100M-24 -60L-46 -62M-40 -80L-42 -98";

/** Yeni çıkmış iki yaprak. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <g transform="translate(250 262) scale(1.5)" fill="none" stroke={color("card-motif")} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      <path d={SPROUT_LEAVES} />
      <path d="M0 0C-1 -20 2 -32 8 -40C32 -80 56 -108 74 -126M0 0C1 -14 -1 -24 -5 -34C-20 -58 -36 -76 -50 -88" />
    </g>
  );
}
