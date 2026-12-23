import type { ColorOf } from "../types";

/** Koşu pistinin kulvarları. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <g fill="none" stroke={color("card-motif")} strokeWidth="13" transform="rotate(-24 260 170)">
      {[20, 54, 88, 122, 156, 190].map((r) => <rect key={r} x={170 - r} y={170 - r} width={180 + r * 2} height={r * 2} rx={r} />)}
    </g>
  );
}
