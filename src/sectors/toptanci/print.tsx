import { mix } from "../palette";
import { plateCard } from "../print/style";
import { facets, ground } from "../print/shapes";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

type Box = readonly [x: number, y: number, width: number, height: number];
/** Üst üste koliler: sol üst köşe ve boyut. Zemin y = 0, forklift sağda. */
const BOXES: Box[] = [[-184, -76, 70, 54], [-111, -76, 70, 54], [-184, -132, 70, 54], [-111, -132, 70, 54], [-103, -177, 52, 43]];
/** Kolinin görünen üst ve yan yüzünün derinliği. */
const [DX, DY] = [11, -8];
const TIRES = [[24, 25], [130, 21]] as const;

/** Paletin üstünde koliler ve onları taşıyan forklift. Eni 370, boyu 190. */
export function forklift(amber: string) {
  const [light, dark, deep] = [mix(amber, "#fff3d0", 0.55), mix(amber, "#6b3200", 0.3), mix(amber, "#4a2000", 0.55)];
  const [steel, rubber] = ["#cdd5de", "#12161c"];
  const top = ([x, y, w]: Box) => `M${x} ${y}l${DX} ${DY}h${w}l${-DX} ${-DY}Z`;
  const side = ([x, y, w, h]: Box) => `M${x + w} ${y}l${DX} ${DY}v${h}l${-DX} ${-DY}Z`;
  return (
    <>
      <defs>
        <linearGradient id="koli" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={mix(amber, "#ffffff", 0.2)} /><stop offset="1" stopColor={mix(amber, "#6b3200", 0.1)} /></linearGradient>
        <linearGradient id="kaporta" gradientUnits="userSpaceOnUse" x1="0" y1="-96" x2="0" y2="-20"><stop offset="0" stopColor={light} /><stop offset="0.35" stopColor={amber} /><stop offset="1" stopColor={dark} /></linearGradient>
        <linearGradient id="direk" gradientUnits="userSpaceOnUse" x1="-26" y1="0" x2="-8" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor={steel} /><stop offset="1" stopColor="#7d8894" /></linearGradient>
        <radialGradient id="golge" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="200" gradientTransform="translate(-10 2) scale(1 0.075)"><stop offset="0" stopColor="#000000" stopOpacity="0.55" /><stop offset="1" stopColor="#000000" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-215" y="-14" width="410" height="32" fill="url(#golge)" />
      {/* Palet */}
      <path fill={deep} d="M-180 -16h14v9h-14zM-118 -16h14v9h-14zM-58 -16h14v9h-14z" />
      <path fill={light} d="M-188 -22H-36V-16H-188ZM-188 -8H-36V-3H-188Z" />
      {/* Koliler: yan, üst ve ön yüz */}
      {BOXES.map((box) => {
        const [x, y, w, h] = box;
        const middle = x + w / 2;
        return (
          <g key={`${x} ${y}`}>
            <path fill={deep} d={side(box)} /><path fill={light} d={top(box)} />
            <rect x={x} y={y} width={w} height={h} fill="url(#koli)" />
            <path fill={mix(amber, "#ffffff", 0.66)} fillOpacity="0.75" d={`M${middle - 6} ${y}h12v${h * 0.36}h-12zM${middle - 6} ${y}l${DX} ${DY}h12l${-DX} ${-DY}z`} />
            <path fill="none" stroke={deep} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d={`M${x + 8} ${y + h - 9}h10M${x + 13} ${y + h - 13}v-10m-4 4l4 -4l4 4`} />
            <path fill="#ffffff" d={`M${x + w - 23} ${y + h - 19}h16v12h-16z`} />
            <path stroke={rubber} strokeWidth="1.3" d={`M${x + w - 20} ${y + h - 16.5}v7m3 -7v7m2.5 -7v7m3 -7v7`} />
          </g>
        );
      })}
      {/* Çatal ve direk */}
      <path fill={steel} d="M-190 -15H-22V-60H-15V-10H-190Z" />
      <path fill="url(#direk)" d="M-14 -188h6V-8h-6zM-3 -188h6V-8h-6z" />
      <path stroke="#7d8894" strokeWidth="4" d="M-14 -184H3M-14 -122H3M-14 -66H3" />
      {/* Sürücü */}
      <path fill={rubber} d="M92 -62V-116Q92 -122 98 -122H103Q108 -122 108 -116V-62Z" />
      <path fill="#2f6fb5" d="M66 -64V-96Q66 -114 80 -114Q95 -114 95 -98V-64Z" />
      <path fill="none" stroke="#2f6fb5" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" d="M78 -102L64 -86L46 -90" />
      <circle cx="42" cy="-91" r="5" fill="#e9b48c" />
      <path fill="#e9b48c" d="M70 -132H90V-122Q90 -112 80 -112Q70 -112 70 -122Z" />
      <path fill="#ffffff" d="M65 -130Q65 -148 81 -148Q95 -148 95 -130Z" /><path fill={amber} d="M76 -148Q81 -150 86 -148V-131H76Z" />
      <path fill="none" stroke={rubber} strokeWidth="4" strokeLinecap="round" d="M34 -62L44 -88M36 -94L50 -84" />
      {/* Kaporta */}
      <path fill="url(#kaporta)" d="M2 -22V-60Q2 -70 12 -70H36Q42 -70 45 -65L56 -46H78L92 -80Q95 -86 102 -86H140Q156 -86 159 -70L166 -30Q167 -18 156 -18H6Q2 -18 2 -22Z" />
      <path fill={light} d="M8 -64H36L38 -60H8ZM102 -82H140Q150 -82 153 -76H98Z" />
      <path fill={rubber} d="M56 -46H78L74 -36H50ZM118 -68H146V-64H118ZM118 -60H148V-56H118ZM118 -52H149V-48H118Z" />
      {/* Koruma tavanı */}
      <path fill="none" stroke={rubber} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" d="M20 -70L32 -164H118L140 -84" />
      <path stroke={amber} strokeWidth="6" strokeLinecap="round" d="M26 -166H124" />
      <rect x="66" y="-180" width="16" height="11" rx="4" fill="#ff7a2f" /><circle cx="74" cy="-175" r="17" fill="#ff7a2f" fillOpacity="0.22" />
      {TIRES.map(([x, r]) => (
        <g key={x}>
          <circle cx={x} cy={-r} r={r + 5} fill={deep} /><circle cx={x} cy={-r} r={r} fill={rubber} /><circle cx={x} cy={-r} r={r * 0.62} fill={steel} />
          <circle cx={x} cy={-r} r={r * 0.62} fill="none" stroke="#7d8894" strokeWidth="2" /><circle cx={x} cy={-r} r={r * 0.24} fill={amber} />
        </g>
      ))}
    </>
  );
}

/** Dünya haritası, 57 × 24 kare. Her satırda [ilk, son] sütunlar. */
const LAND: [number, number][][] = [
  [[9, 15], [17, 23], [29, 29], [42, 43]], [[7, 13], [18, 23], [36, 36], [40, 45]], [[2, 13], [15, 16], [19, 22], [29, 31], [33, 54]], [[1, 13], [16, 16], [19, 20], [24, 24], [28, 54]],
  [[2, 2], [6, 11], [14, 16], [26, 26], [28, 49], [52, 52]], [[7, 16], [26, 26], [28, 49], [52, 52]], [[7, 16], [27, 48]], [[7, 14], [26, 26], [29, 29], [31, 47], [49, 49]],
  [[8, 14], [26, 28], [33, 46], [48, 48]], [[9, 12], [14, 14], [25, 46]], [[10, 11], [14, 14], [24, 35], [38, 45]], [[11, 13], [16, 16], [24, 34], [39, 40], [42, 44], [46, 46]],
  [[13, 13], [15, 17], [25, 35], [39, 39], [43, 44], [47, 47]], [[15, 18], [26, 34], [40, 40], [43, 43], [45, 45]], [[14, 19], [29, 33], [43, 43], [45, 46], [48, 48]], [[14, 21], [29, 33], [44, 45], [49, 50]],
  [[15, 21], [29, 33], [48, 48], [50, 50]], [[16, 20], [29, 32], [34, 34], [47, 50]], [[16, 20], [29, 32], [34, 34], [45, 51]], [[16, 19], [30, 32], [45, 51]], [[16, 18], [30, 31], [46, 46], [49, 51]],
  [[15, 17], [50, 50], [55, 55]], [[15, 16], [54, 54]], [[15, 16]],
];
/** Haritanın kareleri 16 birim aralıklı noktalardır: her satır kesik çizgiyle çizilir. */
const MAP = LAND.flatMap((ranges, row) => ranges.map(([from, to]) => `M${from * 16} ${row * 17}h${(to - from) * 16 + 0.1}`)).join("");
/** Türkiye'den çıkan yollar: varılan nokta ve yayın yüksekliği. */
const ROUTES = [[272, 126, 150], [452, 92, 40], [800, 136, 130], [600, 176, 40], [528, 306, 30], [350, 280, 70], [816, 330, 120]] as const;
const HOME = [544, 128] as const;

/** Noktalı dünya haritası, 900 × 390. `withRoutes`: dağıtım yolları. */
export function world(line: string, amber: string, withRoutes = true) {
  const arc = ([x, y, lift]: (typeof ROUTES)[number]) => `M${HOME[0]} ${HOME[1]}Q${(HOME[0] + x) / 2} ${Math.min(HOME[1], y) - lift} ${x} ${y}`;
  return (
    <>
      <path fill="none" stroke={line} strokeOpacity="0.62" strokeWidth="8.5" strokeLinecap="round" strokeDasharray="0 16" d={MAP} />
      {withRoutes && (
        <>
          <path fill="none" stroke={amber} strokeOpacity="0.75" strokeWidth="2.6" d={ROUTES.map(arc).join("")} />
          {[...ROUTES, HOME].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="15" fill={amber} fillOpacity="0.25" /><circle cx={x} cy={y} r="6.5" fill={amber} /></g>)}
        </>
      )}
    </>
  );
}

function globe(amber: string, card: string) {
  return (
    <g transform="translate(752 168)">
      <circle r="70" fill={card} />
      <g fill="none" stroke={amber} strokeWidth="5.5">
        <circle r="70" /><ellipse rx="33" ry="70" /><path d="M0 -70V70M-70 0H70M-60 -36C-26 -24 26 -24 60 -36M-60 36C-26 24 26 24 60 36" />
      </g>
      <g fill={amber} stroke={card} strokeWidth="4" strokeLinejoin="round">
        <path d="M2 -12C16 -42 42 -58 68 -62L64 -76L100 -56L78 -26L73 -42C46 -40 22 -30 2 -12Z" />
        <path transform="rotate(180)" d="M2 -12C16 -42 42 -58 68 -62L64 -76L100 -56L78 -26L73 -42C46 -40 22 -30 2 -12Z" />
      </g>
    </g>
  );
}

/** İşletme sahibinin 6 numaralı kart tasarımından: ön yüzde koliler ve forklift, arkasında dünyaya giden yollar. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [card, amber, line] = [color("card"), color("amber"), color("line-art")];
  const fold = mix(card, line, 0.5);
  return (
    <>
      {ground(color("glow"), card)}
      {side === "front" ? (
        <>
          <g opacity="0.75" transform="translate(8 92)">{world(line, amber)}</g>
          {/* Yazıların arkasında harita silinir. */}
          <defs><linearGradient id="perde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={card} stopOpacity="0" /><stop offset="0.35" stopColor={card} stopOpacity="0.82" /><stop offset="1" stopColor={card} stopOpacity="0.9" /></linearGradient></defs>
          <rect y="215" width="916" height="385" fill="url(#perde)" />
          <g transform="translate(468 276) scale(1.06)">{forklift(amber)}</g>
        </>
      ) : (
        <>
          <g transform="translate(8 92)">{world(line, amber, false)}</g>
          {globe(amber, card)}
        </>
      )}
      {facets({ main: amber, top: side === "front" ? mix(amber, "#b35a00", 0.35) : fold, left: fold })}
    </>
  );
}

const colors = (card: string, glow: string, line: string): PrintColors => ({
  card, glow, amber: "#f2a52c", action: "#f2a52c", "line-art": line, "card-ink": "#ffffff", "card-muted": "#eef2f7", plate: "#e2941d",
});

export const print: SectorDefinition["print"] = {
  ...plateCard, text: { ...plateCard.text, name: [300, 62], title: [377, 29], tap: [456, 28] }, Art, label: "Toptan Ticaret Sektörü",
  colors: {
    mavi: colors("#0d3063", "#174987", "#5b8dc4"), yesil: colors("#0a4d33", "#12704b", "#63bd97"),
    kiremit: colors("#7a2a0e", "#a23f19", "#dc9670"), grafit: colors("#27282b", "#434549", "#8f959f"),
  },
};
