import { mix } from "../palette";
import { bandCard } from "../print/style";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

/** Steteskop, 116 × 168. `metal`: kulaklıklar, `tube`: hortum. */
export function stethoscope(metal: string, tube: string, width = 8.5) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path stroke={metal} strokeWidth={width * 0.8} d="M22 4H14C3 4 1 12 2 22L7 62M52 4H60C71 4 73 12 72 22L67 62" />
      <path stroke={tube} strokeWidth={width * 1.4} d="M20 4H23M51 4H54" />
      <path stroke={tube} strokeWidth={width} d="M7 62C9 92 22 110 37 110C52 110 65 92 67 62M37 110V126C37 152 54 164 72 164C94 164 106 148 106 126V104" />
      <circle cx="106" cy="84" r="17" stroke={tube} strokeWidth={width * 0.75} />
      <circle cx="106" cy="84" r="7" stroke={metal} strokeWidth={width * 0.5} />
    </g>
  );
}

/** Kanatlı asa, ortası (0, 0), 170 × 180. */
export function caduceus(color: string) {
  const wing = "M6 -50C20 -72 52 -80 88 -80C84 -72 78 -68 72 -66C76 -66 76 -62 66 -58C68 -56 62 -52 54 -50C54 -46 44 -44 36 -44C28 -42 16 -40 6 -40Z";
  return (
    <>
      <circle cy="-80" r="9" fill={color} />
      <path fill={color} d="M-4 -68H4L2.5 88L0 96L-2.5 88Z" />
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path fill={color} d={wing} />
          <path fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" d="M20 -32C38 -36 44 -20 34 -8C24 4 -26 6 -26 24C-26 40 20 38 20 54C20 66 -12 64 -12 76C-12 82 -6 84 -2 85" />
        </g>
      ))}
    </>
  );
}

/** Kalp atışı çizgisi: `x` tepenin yeri, `y` düz çizginin yüksekliği. */
export const beat = (from: number, x: number, to: number, y: number, k = 1) =>
  `M${from} ${y}H${x - 72 * k}` +
  [[-58, -32], [-44, 0], [-36, 0], [-28, 34], [0, -118], [26, 82], [46, 0], [58, 0], [76, -34], [94, 0]].map(([dx, dy]) => `L${x + dx! * k} ${y + dy! * k}`).join("") +
  `H${to}`;

/** Sol üst köşeden açılan dalgalar. */
export const wave = (deep: string, teal: string) => (
  <>
    <path fill={deep} d="M0 0H352C228 34 96 118 0 268Z" />
    <path fill={teal} d="M228 0H404C308 26 222 66 150 122C176 80 202 40 228 0ZM0 262C40 208 82 166 134 128C84 208 44 296 0 410Z" />
    <path fill="none" stroke="#ffffff" strokeWidth="9" d="M-6 276C90 122 222 38 360 -4" />
  </>
);

const range = (count: number, step: number, from = 0) => Array.from({ length: count }, (_, i) => from + i * step);

/** İşletme sahibinin 9 numaralı kart tasarımı: ön yüzde steteskop, arka yüzde karekoda bağlanan kalp atışı. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [deep, teal, soft] = [color("deep"), color("teal"), color("soft")];
  const corner = wave(deep, teal);
  return (
    <>
      <defs>
        <linearGradient id="zemin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color("card")} /><stop offset="0.5" stopColor="#ffffff" /><stop offset="1" stopColor={color("card")} />
        </linearGradient>
        <linearGradient id="atis" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="916" y2="0"><stop offset="0.3" stopColor={teal} /><stop offset="0.8" stopColor={deep} /></linearGradient>
      </defs>
      <rect width="916" height="600" fill="url(#zemin)" />
      {side === "front" ? (
        <>
          {corner}
          <g transform="rotate(180 458 300)">{corner}</g>
          <g transform="translate(766 166)">{caduceus(soft)}</g>
          <g transform="translate(398 92)">{stethoscope("#8b979f", deep)}</g>
          <path fill="none" stroke={teal} strokeWidth="5" strokeLinejoin="round" d={beat(0, 134, 262, 486, 0.62)} />
        </>
      ) : (
        <>
          <path fill="none" stroke={soft} strokeOpacity="0.5" strokeWidth="1.6" d={range(16, 34, 406).map((x) => `M${x} 0V490`).join("") + range(6, 34, 18).map((x) => `M${x} 320V490`).join("") + range(15, 34, 10).map((y) => `M${y > 320 ? 0 : 406} ${y}H916`).join("")} />
          <g transform="translate(792 150) scale(0.92)">{caduceus(soft)}</g>
          <path fill={soft} d="M98 366H126V392H152V420H126V446H98V420H72V392H98Z" />
          <path fill="none" stroke="url(#atis)" strokeWidth="6" strokeLinejoin="round" d={beat(0, 172, 400, 232) + beat(520, 726, 916, 232)} />
        </>
      )}
    </>
  );
}

const colors = (deep: string, teal: string): PrintColors => ({
  card: mix("#ffffff", teal, 0.14), deep, teal, swatch: deep, soft: mix("#ffffff", teal, 0.42), name: deep, "card-ink": mix(deep, "#000000", 0.35), "card-muted": deep,
  frame: teal, band: deep, "band-ink": "#ffffff",
});

export const print: SectorDefinition["print"] = {
  ...bandCard, Art, label: "Sağlık & Tıp Sektörü",
  colors: {
    mavi: colors("#1c4a75", "#3f9ca3"), petrol: colors("#12555c", "#4aa58d"),
    bordo: colors("#6a2234", "#c0707c"), gri: colors("#2f3a45", "#7b91a3"),
  },
};
