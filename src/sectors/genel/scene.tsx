import type { ColorOf } from "../types";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 300;

/** Yarım halka. y 300 ise tabandan yükselir, 0 ise tepeden sarkar. */
const arch = (x: number, y: 0 | 300, outer: number, inner: number) => {
  const [there, back] = y === 0 ? [0, 1] : [1, 0];
  return `M${x - outer} ${y}a${outer} ${outer} 0 0 ${there} ${2 * outer} 0h${inner - outer}a${inner} ${inner} 0 0 ${back} ${-2 * inner} 0z`;
};
const dome = (x: number, y: 0 | 300, radius: number) =>
  `M${x - radius} ${y}a${radius} ${radius} 0 0 ${y === 0 ? 0 : 1} ${2 * radius} 0z`;

/**
 * Birbirinin boşluğuna oturan büyük yaylar. Telefonda ortadaki kemer bütün görünür,
 * çok geniş ekranda iki yandaki yaylar da açılır (viewBox dışına taşar).
 */
export function arcs(color: ColorOf) {
  return [
    <path key="light" fill={color("arc-1")} d={[-600, 600, 1800].map((x) => dome(x, 300, 300)).join("") + arch(0, 0, 300, 190) + arch(1200, 0, 300, 190)} />,
    <path key="mid" fill={color("arc-2")} d={arch(600, 300, 205, 95) + arch(-600, 300, 205, 95) + arch(1800, 300, 205, 95) + dome(0, 0, 100)} />,
    <path key="dark" fill={color("arc-3")} d={dome(1200, 0, 100) + dome(600, 300, 95)} />,
  ];
}
