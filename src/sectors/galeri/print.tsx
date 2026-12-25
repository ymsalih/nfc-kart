import { mix } from "../palette";
import { plateCard } from "../print/style";
import { ground } from "../print/shapes";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

/** Metal yüzeyin parıltısı. */
export const steel = (
  <linearGradient id="celik" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="230" y2="150">
    {["#6d7075", "#b9bcc1", "#7b7e84", "#d3d5d9", "#8b8e94"].map((stop, i) => <stop key={i} offset={i / 4} stopColor={stop} />)}
  </linearGradient>
);

/** Köşeden kıvrılan metal yüzey ve altından çıkan renkli şerit. */
export function sweep(hot: string) {
  return (
    <>
      <path fill={mix(hot, "#000000", 0.35)} d="M0 0H300C216 44 150 92 108 148C70 200 40 250 0 288Z" />
      <path fill={hot} d="M0 0H286C200 44 146 82 104 138C64 192 34 236 0 264Z" />
      <path fill="url(#celik)" d="M0 0H312C214 28 146 60 100 104C64 140 34 172 0 196Z" />
      <path fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2.4" d="M312 0C214 28 146 60 100 104C64 140 34 172 0 196" />
    </>
  );
}

const point = (angle: number, r: number) => [462 + r * Math.cos((angle * Math.PI) / 180), 226 - r * Math.sin((angle * Math.PI) / 180)].map((n) => n.toFixed(1)).join(" ");

/** Hız göstergesi: 185° ile 0° arası, son üçte biri renkli ve kalınlaşır. */
export function gauge(hot: string) {
  return (
    <>
      <path fill="#a4a7ac" d={`M${point(172, 142)}A142 142 0 0 1 ${point(62, 142)}L${point(62, 130)}A130 130 0 0 0 ${point(172, 132)}Z`} />
      <path fill={hot} d={`M${point(60, 142)}A142 142 0 0 1 ${point(8, 146)}L${point(8, 118)}A124 124 0 0 0 ${point(60, 130)}Z`} />
      <path stroke="#d5d7da" strokeWidth="4" d={[148, 128, 108, 90, 72].map((a) => `M${point(a, 122)}L${point(a, 106)}`).join("")} />
      <path stroke={hot} strokeWidth="4.5" d={[46, 28].map((a) => `M${point(a, 118)}L${point(a, 100)}`).join("")} />
      <path fill={hot} d={`M${point(57, 124)}L${point(74, 40)}L${point(58, 40)}Z`} />
    </>
  );
}

/** Yandan spor araba. Altı karanlığa karışır, ad onun üstüne gelir. */
export function car(hot: string) {
  const roof = "M212 222C262 226 292 212 318 200C352 182 386 176 420 176C474 176 508 198 542 222";
  return (
    <>
      <defs>
        <linearGradient id="govde" gradientUnits="userSpaceOnUse" x1="0" y1="176" x2="0" y2="316">
          <stop offset="0" stopColor="#85888e" /><stop offset="0.42" stopColor="#4c4f55" /><stop offset="1" stopColor="#2c2e32" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cam" gradientUnits="userSpaceOnUse" x1="0" y1="190" x2="0" y2="232"><stop offset="0" stopColor="#3b3e43" /><stop offset="1" stopColor="#131416" /></linearGradient>
        <linearGradient id="isin" gradientUnits="userSpaceOnUse" x1="700" y1="0" x2="850" y2="0"><stop offset="0" stopColor="#ffffff" stopOpacity="0.5" /><stop offset="0.9" stopColor="#cfe0ff" stopOpacity="0" /></linearGradient>
        <linearGradient id="stop" gradientUnits="userSpaceOnUse" x1="204" y1="0" x2="76" y2="0"><stop offset="0" stopColor={hot} /><stop offset="1" stopColor={hot} stopOpacity="0" /></linearGradient>
        <radialGradient id="far"><stop offset="0" stopColor="#ffffff" /><stop offset="0.35" stopColor="#dfe9ff" stopOpacity="0.7" /><stop offset="1" stopColor="#dfe9ff" stopOpacity="0" /></radialGradient>
      </defs>
      <path fill="url(#stop)" d="M204 236L76 239L204 246ZM200 268L90 270L200 274Z" />
      <path fill="url(#govde)" d={`${roof}C606 222 668 232 706 256C722 268 730 280 728 296L720 316H678C676 268 590 262 582 316H352C346 262 252 262 244 316H206C198 292 196 268 204 240L196 212Z`} />
      <path fill="none" stroke="#c9ccd1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d={`${roof}C606 222 668 232 706 256C722 268 728 282 726 296M212 222L196 212L206 240C198 262 200 290 206 306M244 306C252 262 346 262 352 306M582 306C590 262 676 268 678 306`} />
      <path fill="url(#cam)" stroke="#8d9096" strokeWidth="2.4" strokeLinejoin="round" d="M322 222C346 200 384 190 420 190C462 190 492 206 518 230L336 230C326 230 318 228 322 222ZM392 192L398 230" />
      <path fill="none" stroke="#9fa2a8" strokeOpacity="0.8" strokeWidth="2.2" strokeLinecap="round" d="M250 244C340 236 470 240 552 246M398 230C392 256 396 280 404 300M532 232C540 256 536 280 526 300M404 244H424M560 262L586 256" />
      <path fill="#8d9096" d="M500 218C512 214 522 220 522 230H504Z" />
      <path fill={hot} d="M206 232C220 230 232 232 238 238C230 246 218 248 206 246Z" />
      <path fill="#ffffff" d="M662 246C680 246 698 252 710 264C694 264 676 258 662 246Z" />
      <path fill="url(#isin)" d="M700 254L868 232V290L706 264Z" />
      <circle cx="702" cy="258" r="34" fill="url(#far)" />
    </>
  );
}

/** Önden bakan arabanın farı. */
function headlight() {
  return (
    <>
      <ellipse cx="240" cy="318" rx="104" ry="58" fill="url(#hale)" />
      <path fill="#1b1d20" stroke="#5d6167" strokeWidth="3" strokeLinejoin="round" d="M170 272L298 300C308 312 312 322 306 334C274 344 214 340 182 330C172 312 168 290 170 272Z" />
      <path fill="#7d93b5" fillOpacity="0.55" d="M184 288L290 310C296 320 296 326 290 330C258 334 218 330 194 322C188 310 184 298 184 288Z" />
      <path fill="none" stroke="#f4f8ff" strokeWidth="8" strokeLinecap="round" d="M200 298C200 318 216 326 230 322C240 319 244 312 244 306M250 308C250 322 262 328 272 324C280 321 283 316 283 313" />
    </>
  );
}

const CIRCUIT =
  "M640 90H700L736 58H846M700 116H744L786 82H916M690 152H790L826 116H916M752 186H842L880 150H916M880 58L896 42" +
  "M0 414H70L104 380H168M0 446H94L130 410H200M0 482H60L92 512H176M40 446V482M0 540H70L96 566H150";
const NODES = [[640, 90], [700, 116], [690, 152], [752, 186], [168, 380], [200, 410], [176, 512], [150, 566]] as const;

/** İşletme sahibinin 5 numaralı kart tasarımı: ön yüzde araba ve hız göstergesi, arka yüzde farlar. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const hot = color("hot");
  return (
    <>
      {ground(color("glow"), color("card"))}
      <defs>
        {steel}
        <radialGradient id="hale"><stop offset="0" stopColor="#c9dcff" stopOpacity="0.5" /><stop offset="1" stopColor="#c9dcff" stopOpacity="0" /></radialGradient>
      </defs>
      {side === "front" ? (
        <>
          <rect x="60" y="60" width="796" height="480" rx="17" fill="none" stroke="#85888d" strokeWidth="3.6" />
          {gauge(hot)}
          {car(hot)}
        </>
      ) : (
        <>
          <path stroke="#ffffff" strokeOpacity="0.022" strokeWidth="1.6" d={Array.from({ length: 100 }, (_, i) => `M0 ${i * 6 + 3}H916`).join("")} />
          <g fill="none" stroke="#777b81" strokeOpacity="0.6" strokeWidth="2.6">
            <path d={CIRCUIT} />
            {NODES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={color("card")} />)}
            <path strokeWidth="3" d="M248 214C254 150 272 118 300 112H616C644 118 662 150 668 214M96 170C130 178 156 200 176 236M820 170C786 178 760 200 740 236M116 262C142 262 156 268 168 280M800 262C774 262 760 268 748 280M200 400C214 376 250 372 300 374M716 400C702 376 666 372 616 374" />
          </g>
          {headlight()}
          <g transform="matrix(-1 0 0 1 916 0)">{headlight()}</g>
        </>
      )}
      {sweep(hot)}
      <g transform="rotate(180 458 300)">{sweep(hot)}</g>
    </>
  );
}

const colors = (hot: string): PrintColors => ({ card: "#232427", glow: "#3a3c40", hot, action: hot, swatch: hot, "card-ink": "#ffffff", "card-muted": "#e2e3e5", plate: mix(hot, "#000000", 0.14) });

export const print: SectorDefinition["print"] = {
  ...plateCard, Art, label: "Otomotiv Sektörü",
  colors: { kirmizi: colors("#c81e25"), lacivert: colors("#2b5fb8"), yesil: colors("#1c8a58"), bakir: colors("#bf6428") },
};
