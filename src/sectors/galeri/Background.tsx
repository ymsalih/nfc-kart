import type { ColorOf } from "../types";
import { roadside, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** scene: yol kenarındaki otomobil. texture: sayfa boyunca inen şerit çizgileri. */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "scene") {
    return (
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        aria-hidden="true" className="pointer-events-none block h-full w-full"
      >
        {roadside(color)}
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <pattern id="galeri-serit" width="346" height="150" patternUnits="userSpaceOnUse">
          <path fill={color("texture")} d="M5 0h9v90H5z" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#galeri-serit)" />
    </svg>
  );
}
