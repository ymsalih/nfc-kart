import type { ColorOf } from "../types";

export const SCENE_WIDTH = 600;
export const SCENE_HEIGHT = 380;

type Point = readonly [x: number, y: number];

/** Çizimin kendi eksenindeki noktayı yerine taşır. Paylaşım görseli için dönüşümler sayıya çevrilir. */
const placed = ([ox, oy]: Point, degrees: number) => {
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  return (...points: Point[]) =>
    points.map(([x, y]) => `${Math.round(ox + x * cos - y * sin)} ${Math.round(oy + x * sin + y * cos)}`).join(" ");
};

/** Yaprak, damarlarıyla. */
function leaf(origin: Point, degrees: number, length: number, width: number) {
  const at = placed(origin, degrees);
  const l = (part: number) => length * part;
  const w = (part: number) => width * part;
  const veins = [0.28, 0.48, 0.68].map((t) =>
    `M${at([l(t), 0])}L${at([l(t + 0.16), -w(0.62 - t * 0.35)])}M${at([l(t), 0])}L${at([l(t + 0.16), w(0.62 - t * 0.35)])}`);
  return {
    outline: `M${at([0, 0])}C${at([l(0.22), -w(1)], [l(0.68), -w(0.95)], [length, 0])}C${at([l(0.68), w(0.95)], [l(0.22), w(1)], [0, 0])}z`,
    veins: `M${at([0, 0])}L${at([l(0.9), 0])}${veins.join("")}`,
  };
}

/** Ucu geniş ve hafif dalgalı taç yaprağı. */
function petal(origin: Point, degrees: number, length: number, width: number) {
  const at = placed(origin, degrees);
  return `M${at([0, 0])}C${at([length * 0.3, -width * 0.9], [length * 0.82, -width * 1.25], [length, -width * 0.32])}Q${at([length * 0.93, 0], [length, width * 0.32])}C${at([length * 0.82, width * 1.25], [length * 0.3, width * 0.9], [0, 0])}z`;
}

type Curve = readonly [Point, Point, Point, Point];
const curvePath = ([a, b, c, d]: Curve) => `M${a.join(" ")}C${[...b, ...c, ...d].join(" ")}`;
/** Dalın t noktasındaki yeri ve yönü. */
function along([a, b, c, d]: Curve, t: number): { point: Point; degrees: number } {
  const mix = (i: 0 | 1) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t ** 2 * c[i] + t ** 3 * d[i];
  const slope = (i: 0 | 1) => 3 * (1 - t) ** 2 * (b[i] - a[i]) + 6 * (1 - t) * t * (c[i] - b[i]) + 3 * t ** 2 * (d[i] - c[i]);
  return { point: [mix(0), mix(1)], degrees: (Math.atan2(slope(1), slope(0)) * 180) / Math.PI };
}

const CENTER: Point = [318, 196];
const branches: { curve: Curve; leaves: number[]; size: number }[] = [
  { curve: [CENTER, [226, 150], [120, 268], [66, 190]], leaves: [0.42, 0.58, 0.73, 0.87], size: 84 },
  { curve: [CENTER, [410, 262], [500, 196], [538, 118]], leaves: [0.4, 0.56, 0.72, 0.87], size: 80 },
  { curve: [CENTER, [300, 110], [214, 104], [190, 62]], leaves: [0.62, 0.82], size: 62 },
  { curve: [CENTER, [350, 300], [430, 296], [462, 318]], leaves: [0.62, 0.82], size: 62 },
];
const leaves = branches.flatMap(({ curve, leaves: stops, size }) => [
  ...stops.map((t, index) => {
    const { point, degrees } = along(curve, t);
    return leaf(point, degrees + (index % 2 ? 52 : -52), size * (1.12 - t * 0.35), size * 0.3);
  }),
  leaf(curve[3], along(curve, 1).degrees, size * 0.72, size * 0.22),
]);

/** Tomurcuklar, kendi ince saplarıyla. */
const buds: { stem: Curve; degrees: number }[] = [
  { stem: [CENTER, [372, 120], [404, 96], [408, 58]], degrees: -84 },
  { stem: [CENTER, [270, 262], [226, 290], [204, 330]], degrees: 122 },
];
const budPetals = buds.flatMap(({ stem, degrees }) => [-24, 24, 0].map((turn) => petal(stem[3], degrees + turn, 44, 13)));

const ring = (count: number, start: number) => Array.from({ length: count }, (_, i) => start + (360 / count) * i);
const outer = ring(8, 10).map((degrees) => petal(CENTER, degrees, 108, 38));
const inner = ring(7, 30).map((degrees) => petal(CENTER, degrees, 70, 26));
const stamens = ring(16, 0).map((degrees) => {
  const at = placed(CENTER, degrees);
  return { line: `M${at([12, 0])}L${at([29, 0])}`, tip: at([31, 0]).split(" ").map(Number) as [number, number] };
});

/** Tek bir büyük çiçek ve çevresine açılan ince çizgili dallar. Her genişlikte bütünü görünür. */
export function flower(color: ColorOf) {
  const line = { stroke: color("accent"), strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return [
    <path key="stems" fill="none" {...line} d={[...branches.map(({ curve }) => curve), ...buds.map(({ stem }) => stem)].map(curvePath).join("")} />,
    <path key="leaves" fill={color("leaf")} {...line} d={leaves.map(({ outline }) => outline).join("")} />,
    <path key="veins" fill="none" {...line} strokeWidth={0.9} d={leaves.map(({ veins }) => veins).join("")} />,
    ...budPetals.map((d, index) => <path key={`b${index}`} fill={color("petal")} {...line} d={d} />),
    ...outer.map((d, index) => <path key={`o${index}`} fill={color("petal")} {...line} d={d} />),
    ...inner.map((d, index) => <path key={`i${index}`} fill={color("leaf")} {...line} d={d} />),
    <circle key="heart" cx={CENTER[0]} cy={CENTER[1]} r="13" fill={color("accent")} />,
    <path key="stamens" fill="none" {...line} d={stamens.map((stamen) => stamen.line).join("")} />,
    ...stamens.map(({ tip: [x, y] }, index) => <circle key={`s${index}`} cx={x} cy={y} r="2.6" fill={color("accent")} />),
  ];
}

const sprigStem: Curve = [[70, 210], [84, 160], [70, 110], [104, 50]];
/** Dokudaki tek dal: yalnızca çizgi. */
export const sprig = curvePath(sprigStem) + [0.25, 0.45, 0.65, 0.85].map((t, index) => {
  const { point, degrees } = along(sprigStem, t);
  return leaf(point, degrees + (index % 2 ? 48 : -48), 46 - t * 14, 11).outline;
}).join("");
