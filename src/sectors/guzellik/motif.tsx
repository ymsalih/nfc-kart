import type { ColorOf } from "../types";

/** Üst üste binen taç yapraklar. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <g fill="none" stroke={color("card-motif")} strokeWidth="5">
      {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30} 268 176)`} d="M268 176C208 110 214 20 268 -36C322 20 328 110 268 176Z" />)}
    </g>
  );
}
