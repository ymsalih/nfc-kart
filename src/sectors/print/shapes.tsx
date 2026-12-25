import { mix } from "../palette";

/** Kartı köşeden köşeye geçen metal parıltısı. Kullanan şekil `url(#id)` ile doldurulur. */
export function sheen(id: string, base: string) {
  const [dark, light] = [mix(base, "#000000", 0.14), mix(base, "#ffffff", 0.26)];
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="916" y2="600">
      {[dark, base, light, base, dark, base, light, base, dark].map((color, i) => <stop key={i} offset={i / 8} stopColor={color} />)}
    </linearGradient>
  );
}

/** Ortası aydınlık, kenarları koyu zemin. */
export function ground(center: string, edge: string) {
  return (
    <>
      <defs>
        <radialGradient id="zemin" gradientUnits="userSpaceOnUse" cx="458" cy="270" r="560">
          <stop offset="0" stopColor={center} /><stop offset="1" stopColor={edge} />
        </radialGradient>
      </defs>
      <rect width="916" height="600" fill="url(#zemin)" />
    </>
  );
}

/** Sol üst köşedeki kesik parça. `top` ve `left`: ana parçanın yanındaki iki kıvrım. */
export function facet({ main, top, left }: { main: string; top: string; left: string }) {
  const light = mix(main, "#fff2b0", 0.75);
  return (
    <>
      <defs>
        <linearGradient id="parca" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="150" y2="140">
          <stop offset="0" stopColor={mix(main, "#000000", 0.12)} /><stop offset="1" stopColor={main} />
        </linearGradient>
        <linearGradient id="kenar" gradientUnits="userSpaceOnUse" x1="238" y1="0" x2="0" y2="246">
          <stop offset="0.2" stopColor={light} stopOpacity="0" /><stop offset="0.5" stopColor={light} /><stop offset="0.8" stopColor={light} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill={top} d="M230 0H306L202 112H140Z" />
      <path fill={left} d="M104 150V194L0 306V234Z" />
      <path fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="2" d="M306 0L202 112H140M104 150V194L0 306" />
      <path fill="url(#parca)" d="M0 0H238L0 246Z" />
      <path fill="none" stroke="url(#kenar)" strokeWidth="5" d="M238 0L0 246" />
    </>
  );
}

/** Kartın sol üst ve sağ alt köşesinde aynı parça. */
export function facets(colors: Parameters<typeof facet>[0]) {
  const piece = facet(colors);
  return <>{piece}<g transform="rotate(180 458 300)">{piece}</g></>;
}

const LEAF = "M0 0C-15 -13 -15 -38 0 -56C15 -38 15 -13 0 0M0 0V-42";
/** Dalın yaprakları, dipten uca yapraklar [yükseklik, açı, büyüklük]. */
const LEAVES = [[-36, -52, 0.82], [-52, 48, 0.86], [-84, -48, 0.96], [-102, 44, 0.96], [-132, -42, 0.96], [-150, 38, 0.9], [-178, -32, 0.82], [-196, 4, 0.9]] as const;
const bend = (y: number) => (y / 200) ** 2 * 22;

export function branch(color: string, width = 2.6) {
  return (
    <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0C2 -70 8 -140 22 -200" />
      {LEAVES.map(([y, angle, size]) => <path key={y} transform={`translate(${bend(y)} ${y}) rotate(${angle}) scale(${size})`} d={LEAF} />)}
    </g>
  );
}
