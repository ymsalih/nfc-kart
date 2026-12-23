import type { ColorOf } from "../types";

/** Alaşım jantın önden görünüşü. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <g fill="none" stroke={color("card-motif")} strokeWidth="12">
      <circle cx="268" cy="150" r="200" />
      <circle cx="268" cy="150" r="166" />
      <circle cx="268" cy="150" r="30" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={angle} transform={`rotate(${angle} 268 150)`} strokeLinejoin="round" d="M258 116L240 -8M278 116L296 -8" />
      ))}
    </g>
  );
}
