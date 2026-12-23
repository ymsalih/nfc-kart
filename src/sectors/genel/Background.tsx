import type { ColorOf } from "../types";
import { arcs, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** Yalnızca üstteki yaylar. İçeriğin arkasında doku yoktur (SPEC, bölüm 8.1). */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "texture") return null;
  return (
    <svg
      viewBox={`${-SCENE_WIDTH / 2} 0 ${2 * SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMid slice"
      aria-hidden="true" className="pointer-events-none block h-full w-full"
    >
      {arcs(color)}
    </svg>
  );
}
