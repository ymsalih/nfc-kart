import type { ColorOf } from "../types";
import { gym, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** scene: pistteki halter. texture: sayfanın iki yanından inip altta dönen kulvar çizgileri. */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "scene") {
    return (
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        aria-hidden="true" className="pointer-events-none block h-full w-full"
      >
        {gym(color)}
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      {[10, 38, 66, 94].map((inset) => (
        // Üst kenar görünmesin diye dikdörtgen yukarı taşar.
        <rect
          key={inset} x={inset} y="-400" rx={220 - inset} fill="none" stroke={color("texture")} strokeWidth="4"
          style={{ width: `calc(100% - ${2 * inset}px)`, height: `calc(100% + ${400 - inset}px)` }}
        />
      ))}
    </svg>
  );
}
