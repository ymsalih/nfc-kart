import type { ColorOf } from "../types";
import { counter, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** scene: berber tezgâhı. texture: sayfanın iki kenarında berber direğinin şeridi, yazının arkasına girmez. */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "scene") {
    return (
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} preserveAspectRatio="xMidYMax slice"
        aria-hidden="true" className="pointer-events-none block h-full w-full"
      >
        {counter(color)}
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <pattern id="berber-direk" width="10" height="60" patternUnits="userSpaceOnUse">
          <path fill={color("ink")} d="M0 0h10v60H0z" />
          <path fill={color("pole-red")} d="M0 10L10 0v15L0 25z" />
          <path fill={color("pole-blue")} d="M0 40L10 30v15L0 55z" />
        </pattern>
      </defs>
      <rect width="10" height="100%" fill="url(#berber-direk)" />
      <svg x="100%" width="10" height="100%" overflow="visible">
        <rect x="-10" width="10" height="100%" fill="url(#berber-direk)" />
      </svg>
    </svg>
  );
}
