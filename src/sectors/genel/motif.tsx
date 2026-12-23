import type { ColorOf } from "../types";

/** Aynı merkezli halkalar. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <g fill="none" stroke={color("card-motif")} strokeWidth="15">
      {[26, 66, 106, 146, 186, 226].map((r) => <circle key={r} cx="270" cy="160" r={r} />)}
    </g>
  );
}
