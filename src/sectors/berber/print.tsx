import { plateCard } from "../print/style";
import { ground, sheen } from "../print/shapes";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

const GOLD = "url(#altin)";

/** Berber direği: kubbe, halkalar ve eğik şeritler. Alt yarısı üstün aynasıdır. */
export function pole() {
  const cap = (
    <g fill={GOLD}>
      <rect x="142" y="120" width="16" height="13" rx="6" />
      <path fill="none" stroke={GOLD} strokeWidth="4.5" d="M113 176C113 112 187 112 187 176" />
      <path d="M122 166C124 143 138 134 152 132C138 142 133 152 132 166Z" />
      <rect x="101" y="176" width="98" height="13" rx="5" />
      <rect x="107" y="193" width="86" height="9" rx="4" />
    </g>
  );
  return (
    <>
      <defs><clipPath id="direk"><rect x="120" y="211" width="60" height="180" /></clipPath></defs>
      {cap}
      <g transform="matrix(1 0 0 -1 0 602)">{cap}</g>
      <rect x="112" y="202" width="76" height="198" fill="none" stroke={GOLD} strokeWidth="4.5" />
      <path clipPath="url(#direk)" fill={GOLD} d={[0, 1, 2, 3, 4].map((i) => `M116 ${250 + i * 50}l68 -52v26l-68 52z`).join("")} />
    </>
  );
}

/** Açık makas, ekseni (0, 0). Uçları yukarı bakar. */
export function scissors(card: string) {
  // Direğin üstünde de seçilsin diye çevresi zemin renginde.
  const halo = <path fill="none" stroke={card} strokeWidth="15" strokeLinejoin="round" d="M-6 8C-4 -6 26 -60 52 -88C50 -56 22 -8 6 10C-14 20 -26 30 -38 41" />;
  const arm = (
    <>
      <path fill={GOLD} d="M-9 10C-6 -6 26 -62 54 -92C52 -58 22 -8 6 12Z" />
      <path fill="none" stroke={GOLD} strokeWidth="9" strokeLinecap="round" d="M-2 4C-14 20 -26 30 -38 41" />
      <circle cx="-52" cy="56" r="18" fill="none" stroke={GOLD} strokeWidth="7" />
    </>
  );
  return (
    <>
      {halo}
      <g transform="scale(-1 1)">{halo}</g>
      {arm}
      <g transform="scale(-1 1)">{arm}</g>
      <path fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round" d="M66 70C74 78 80 79 88 78" />
    </>
  );
}

/** Açık ustura, menteşesi (0, 0). Bıçak yukarı, sap aşağı bakar, ikisi de kendi açısına döner. */
export function razor(blade: number, handle: number, card: string) {
  return (
    <>
      <g transform={`rotate(${blade})`} fill={GOLD}>
        <path d="M-15 -146C-15 -150 -12 -152 -8 -152H10C14 -152 16 -150 16 -146V-62H7V-50C5 -34 4 -18 5 0C6 18 12 34 25 45C10 42 -4 24 -5 0V-46L-15 -56Z" />
        <path fill="none" stroke={card} strokeOpacity="0.6" strokeWidth="2.4" d="M8 -142V-70" />
      </g>
      <g transform={`rotate(${handle})`}>
        <path fill={GOLD} stroke={card} strokeWidth="3" d="M-9 -8C-3 -14 7 -13 10 -5C24 40 26 86 17 138C14 154 -8 155 -12 140C-6 92 -4 44 -11 4Z" />
        <circle cx="1" cy="0" r="3.4" fill={card} /><circle cx="3" cy="136" r="4.4" fill={card} />
      </g>
    </>
  );
}

export function comb(card: string) {
  return (
    <g transform="rotate(14)">
      <rect x="-44" y="-12" width="88" height="24" rx="6" fill={GOLD} />
      <path stroke={card} strokeWidth="2.6" d={Array.from({ length: 10 }, (_, i) => `M${-37 + i * 6.4} -3V8`).join("")} />
    </g>
  );
}

/** İşletme sahibinin 1 numaralı kart tasarımı: direk, makas, tarak ve ustura. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const card = color("card");
  return (
    <>
      <defs>{sheen("altin", color("metal"))}</defs>
      {ground(color("glow"), card)}
      <g fill="none" stroke={GOLD}>
        <path strokeWidth="4" d="M98 58H818A40 40 0 0 0 858 98V502A40 40 0 0 0 818 542H98A40 40 0 0 0 58 502V98A40 40 0 0 0 98 58Z" />
        <rect x="71" y="71" width="774" height="458" strokeWidth="2.4" />
      </g>
      {pole()}
      {side === "front" ? (
        <>
          <g transform="translate(396 172)">{comb(card)}</g>
          <g transform="translate(520 172) scale(-1 1)">{comb(card)}</g>
          <g transform="translate(458 190)">{scissors(color("glow"))}</g>
          <g transform="translate(792 384) scale(0.86)">{razor(-30, 50, card)}</g>
        </>
      ) : (
        <>
          <g transform="translate(202 316) scale(1.1)">{scissors(card)}</g>
          <g transform="translate(770 290)">{razor(-64, 58, card)}</g>
        </>
      )}
    </>
  );
}

const colors = (card: string, glow: string): PrintColors => ({
  card, glow, metal: "#c39a5f", name: "#cda66c", "card-ink": "#ffffff", "card-muted": "#c39a5f", plate: "#b08a52",
});

export const print: SectorDefinition["print"] = {
  ...plateCard, Art, label: "Berber Sektörü",
  colors: {
    siyah: colors("#1b1a18", "#2b2926"), gece: colors("#0f2759", "#173a7c"),
    yesil: colors("#0c3a27", "#124a33"), kahve: colors("#4f2712", "#683619"),
  },
};
