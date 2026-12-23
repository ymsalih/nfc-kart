import type { ColorOf } from "../types";

/** Berber direğinin eğik şeritleri, kapsül biçiminde. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <g>
      <defs>
        <clipPath id="berber-direk"><rect x="196" y="-70" width="150" height="400" rx="75" /></clipPath>
      </defs>
      <path clipPath="url(#berber-direk)" fill={color("card-motif")} d={[0, 1, 2, 3, 4, 5].map((i) => `M196 ${-20 + i * 84}l150 -84v42l-150 84z`).join("")} />
      <rect x="171" y="-95" width="200" height="450" rx="100" fill="none" stroke={color("card-motif")} strokeWidth="13" />
    </g>
  );
}
