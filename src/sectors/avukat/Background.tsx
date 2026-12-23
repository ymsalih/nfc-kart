import type { ColorOf } from "../types";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** Sahne ve doku yok, yalnızca kâğıdı çevreleyen tek ince çizgi (SPEC, bölüm 8.1). */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "texture") return null;
  // Çizginin dış yarısı kırpılır, kutu hangi boyda olursa olsun 1 px görünür.
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none block h-full w-full">
      <rect width="100" height="100" fill="none" stroke={color("frame")} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
