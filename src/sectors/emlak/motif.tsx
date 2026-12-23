import type { ColorOf } from "../types";

/** İç içe çatılar: tek bir evin büyüyen konturu. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <path
      fill="none" stroke={color("card-motif")} strokeWidth="13"
      d={[30, 68, 106, 144, 182].map((r) => `M${262 - r} ${190 + r}V${190 - r * 0.32}L262 ${190 - r * 1.12}L${262 + r} ${190 - r * 0.32}V${190 + r}Z`).join("")}
    />
  );
}
