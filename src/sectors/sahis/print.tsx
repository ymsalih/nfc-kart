import type { ColorOf, PrintSide } from "../types";

/** Köşedeki kıvrım: koyu üçgen ve kenarında ince çizgiler. Sol alt köşe için çizilir. */
export function fold(color: ColorOf) {
  return (
    <>
      <path fill="#000000" fillOpacity="0.22" d="M0 300L300 600H0Z" />
      <path fill="none" stroke={color("metal")} strokeOpacity="0.3" strokeWidth="2.4" d={[0, 1, 2, 3, 4, 5, 6].map((i) => `M0 ${318 + i * 13}L${282 - i * 13} 600`).join("")} />
    </>
  );
}

/** İşletme sahibinin 11 numaralı kart tasarımı: mat zemin, metal çerçeve, köşe kıvrımları. Baş harfleri `monogram` ekler. */
export function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  return (
    <>
      <defs>
        <linearGradient id="zemin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.3" stopColor={color("card")} /><stop offset="1" stopColor={color("glow")} />
        </linearGradient>
      </defs>
      <rect width="916" height="600" fill="url(#zemin)" />
      {side === "front" && (
        <>
          <rect x="72" y="72" width="772" height="456" fill="none" stroke={color("metal")} strokeWidth="4" />
          {/* Kıvrım çerçevenin köşesini örter. */}
          <path fill={color("card")} d="M0 300L300 600H0ZM916 300L616 0H916Z" />
          {fold(color)}
          <g transform="rotate(180 458 300)">{fold(color)}</g>
        </>
      )}
    </>
  );
}
