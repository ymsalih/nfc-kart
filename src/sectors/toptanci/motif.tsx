import type { ColorOf } from "../types";

/** Üst üste dizili koliler. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <path
      fill="none" stroke={color("card-motif")} strokeWidth="11" strokeLinejoin="round"
      d={[[286, 20], [234, 110], [338, 110], [182, 200], [286, 200], [390, 200]].map(([x, y]) => `M${x} ${y}l52 30v60l-52 30l-52 -30v-60zM${x! - 52} ${y! + 30}l52 30l52 -30M${x} ${y! + 60}v60`).join("")}
    />
  );
}
