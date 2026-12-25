import type { ReactNode } from "react";

type Shape = "square" | "round" | "notch";

/** En uzun kartın yarısından fazla. */
const DEPTH = 700;

/** Üst köşeler ve `depth` kadar inen kenarlar. */
function corners(shape: Shape, inset: number, depth: number) {
  const [left, right, r] = [inset, 400 - inset, 20];
  if (shape === "square") return `M${left} ${depth}V${inset}H${right}V${depth}`;
  // round: dışa, notch: içe doğru yuvarlak köşe
  const sweep = shape === "round" ? 1 : 0;
  return `M${left} ${depth}V${inset + r}A${r} ${r} 0 0 ${sweep} ${left + r} ${inset}H${right - r}A${r} ${r} 0 0 ${sweep} ${right} ${inset + r}V${depth}`;
}

/**
 * Kartı çevreleyen ince çerçeve. Kartın boyu içeriğe göre değiştiği için üst ve alt yarısı ayrı çizilir.
 */
export function frame(stroke: string, lines: { shape: Shape; inset: number; width: number }[]): { top: ReactNode; bottom: ReactNode } {
  const draw = (depth: number) => lines.map(({ shape, inset, width }) => (
    <path key={inset} fill="none" stroke={stroke} strokeWidth={width} d={corners(shape, inset, depth)} />
  ));
  return { top: draw(DEPTH), bottom: <g transform="matrix(1 0 0 -1 0 200)">{draw(DEPTH)}</g> };
}

/** Çizimi yerine koyar: `x`, `y` çizimin (0, 0) noktasının geleceği yer. */
export const at = (x: number, y: number, scale: number, drawing: ReactNode, rotate = 0, flip = 1) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale * flip} ${scale})`}>{drawing}</g>
);

export const glowGround = (center: string, edge: string) => `radial-gradient(120% 75% at 50% 28%, ${center}, ${edge})`;
