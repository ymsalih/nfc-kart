import type { ColorOf } from "../types";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 300;
const FLOOR = 288;

const plateSide = (x: number, width: number, height: number, axis = 178) =>
  `M${x + 7} ${axis - height / 2}h${width - 14}a7 7 0 0 1 7 7v${height - 14}a7 7 0 0 1-7 7h${14 - width}a7 7 0 0 1-7-7v${14 - height}a7 7 0 0 1 7-7z`;
/** Halterin bir yanındaki plakalar, dıştan içe. Aynası sağ tarafa düşer. */
const SIDE = { small: [398, 22, 118], middle: [424, 28, 166], big: [456, 36, 220] } as const;
const both = ([x, width, height]: readonly [number, number, number]) =>
  plateSide(x, width, height) + plateSide(SCENE_WIDTH - x - width, width, height);

/** Pistin kulvar çizgileri: ortası yukarıda, iki yana inen büyük yaylar. */
const lane = (radius: number) => {
  const reach = Math.round(Math.sqrt(radius ** 2 - 620 ** 2) * 10) / 10;
  const y = Math.round((1010 - reach) * 10) / 10;
  return { start: `M-20 ${y}`, arc: `A${radius} ${radius} 0 0 1 1220 ${y}` };
};
const lanes = [930, 872, 814, 756].map(lane);

/** Yerde duran, bize dönük plaka. */
const frontPlate = (x: number, radius: number, color: ColorOf) => {
  const y = FLOOR - radius;
  return [
    <circle key={`p${x}`} cx={x} cy={y} r={radius} fill={color("plate")} />,
    <circle key={`r${x}`} cx={x} cy={y} r={radius * 0.78} fill="none" stroke={color("hero-ink")} strokeWidth="4" />,
    <circle key={`h${x}`} cx={x} cy={y} r={radius * 0.34} fill={color("hero-ink")} />,
    <circle key={`c${x}`} cx={x} cy={y} r={radius * 0.13} fill={color("plate")} />,
  ];
};

const kettlebell = "M184 288c-24-20-34-42-30-66c3-18 13-31 26-39l-5-34c-3-22 12-36 46-36s49 14 46 36l-5 34c13 8 23 21 26 39c4 24-6 46-30 66z";
const kettlebellHole = "M199 171l-3-20c-1-9 7-14 25-14s26 5 25 14l-3 20a62 62 0 0 0-44 0z";
const dumbbell = [plateSide(1032, 24, 70, 253), plateSide(1058, 20, 92, 242), plateSide(1130, 20, 92, 242), plateSide(1152, 24, 70, 253), "M1074 236h60v14h-60z"].join("");

/**
 * Pistin üstünde yüklenmiş bir halter. Telefonda ortadaki 600 birim, yani halterin tamamı görünür;
 * plakalar, dambıl ve kettlebell geniş ekranda açılır.
 */
export function gym(color: ColorOf) {
  const light = color("hero-ink");
  return [
    <path key="track" fill={color("track")} d={`${lanes[0]!.start}${lanes[0]!.arc}V300H-20z`} />,
    <path key="lanes" fill="none" stroke={light} strokeWidth="4" d={lanes.map(({ start, arc }) => start + arc).join("")} />,
    <path key="floor" fill={color("plate")} d={`M0 ${FLOOR}h${SCENE_WIDTH}v12H0z`} />,
    <path key="bell" fill={color("plate")} d={kettlebell} />,
    <path key="hole" fill={color("track")} d={kettlebellHole} />,
    <circle key="mark" cx="221" cy="232" r="24" fill={light} />,
    ...frontPlate(74, 70, color),
    ...frontPlate(970, 54, color),
    <path key="dumbbell" fill={color("plate")} d={dumbbell} />,
    <path key="bar" fill={light} d="M352 171h496v14H352z" />,
    <path key="big" fill={color("plate")} d={both(SIDE.big)} />,
    <path key="middle" fill={light} d={both(SIDE.middle)} />,
    <path key="small" fill={color("plate")} d={both(SIDE.small)} />,
    <path key="collar" fill={light} d="M496 164h14v28h-14zM690 164h14v28h-14z" />,
    <path key="shine" stroke={light} strokeWidth="4" strokeLinecap="round" d="M474 92v44M726 92v44" />,
  ];
}
