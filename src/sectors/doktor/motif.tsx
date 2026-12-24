import type { ColorOf } from "../types";

/** Steteskop, 116 × 168. `metal`: kulaklıklar, `tube`: hortum. */
export function stethoscope(metal: string, tube: string, width = 8.5) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path stroke={metal} strokeWidth={width * 0.8} d="M22 4H14C3 4 1 12 2 22L7 62M52 4H60C71 4 73 12 72 22L67 62" />
      <path stroke={tube} strokeWidth={width * 1.4} d="M20 4H23M51 4H54" />
      <path stroke={tube} strokeWidth={width} d="M7 62C9 92 22 110 37 110C52 110 65 92 67 62M37 110V126C37 152 54 164 72 164C94 164 106 148 106 126V104" />
      <circle cx="106" cy="84" r="17" stroke={tube} strokeWidth={width * 0.75} />
      <circle cx="106" cy="84" r="7" stroke={metal} strokeWidth={width * 0.5} />
    </g>
  );
}

export function Motif({ color }: { color: ColorOf }) {
  const motif = color("card-motif");
  return <g transform="translate(176 -18) scale(1.75)">{stethoscope(motif, motif, 9)}</g>;
}
