import type { ColorOf } from "../types";
import { SCENE_HEIGHT, SCENE_WIDTH, shelves } from "./scene";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** scene: koli dolu depo rafı. texture: ızgara ve aralıklı koli bantları. Bant yalnızca dikey: yatayı seçilmiş satıra benziyor. */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "scene") {
    return (
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        aria-hidden="true" className="pointer-events-none block h-full w-full"
      >
        {shelves(color)}
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <pattern id="toptanci-izgara" width="48" height="48" patternUnits="userSpaceOnUse">
          <path fill="none" stroke={color("texture")} strokeWidth="2" d="M47 0v47H0" />
        </pattern>
        <pattern id="toptanci-bant" width="960" height="768" patternUnits="userSpaceOnUse">
          <path fill={color("texture")} d="M96 0h48v768H96z" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#toptanci-izgara)" />
      <rect width="100%" height="100%" fill="url(#toptanci-bant)" />
    </svg>
  );
}
