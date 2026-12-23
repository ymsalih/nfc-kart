import type { ColorOf } from "../types";
import { neighbourhood, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** scene: üst bölümün altındaki mahalle. texture: içeriğin arkasındaki kat planı çizgileri. */
export function Background({ part, color = cssColor }: { part: "scene" | "texture"; color?: ColorOf }) {
  if (part === "scene") {
    return (
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        className="pointer-events-none block h-full w-full"
      >
        {neighbourhood(color)}
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <pattern id="emlak-plan" width="360" height="420" patternUnits="userSpaceOnUse">
          {/* Duvarlar, kapı yayları ve merdiven: bir dairenin kat planı */}
          <path
            fill="none"
            stroke={color("texture")}
            strokeWidth="2"
            d="M30 40H330V380H30zM30 170H140M184 170H330M200 40V120M200 170V270M200 314V380M30 270H90M134 270H200M140 170a44 44 0 0 1 44 44V170M90 270a44 44 0 0 1 44-44V270M200 120h-44a44 44 0 0 1 44-44M200 270h44a44 44 0 0 1-44 44M250 170v60h80M264 230v-60M278 230v-60M292 230v-60M306 230v-60M320 230v-60M70 34h70M240 34h60M70 46h70M240 46h60M80 374h70M80 386h70"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#emlak-plan)" />
    </svg>
  );
}
