import type { ColorOf } from "../types";
import { flower, SCENE_HEIGHT, SCENE_WIDTH, sprig } from "./scene";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** scene: büyük çiçek. texture: sayfa boyunca seyrek dallar. */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "scene") {
    return (
      <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} aria-hidden="true" className="pointer-events-none block h-full w-full">
        {flower(color)}
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <pattern id="guzellik-dal" width="420" height="520" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color("texture")} strokeWidth="2.5">
            <path d={sprig} />
            <path d={sprig} transform="translate(390 260) scale(-1 1)" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#guzellik-dal)" />
    </svg>
  );
}
