import { contrastRatio } from "@/lib/contrast";
import { mix } from "../palette";
import type { ColorOf, PrintSide, SectorDefinition } from "../types";

/** Metalin üstünde gezen ışık. `box`: geçişin başı ve sonu. */
function shine(id: string, metal: string, [x1, y1, x2, y2]: readonly [number, number, number, number]) {
  const [dark, light] = [mix(metal, "#000000", 0.42), mix(metal, "#ffffff", 0.62)];
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
      {[metal, light, metal, dark, metal, light, metal].map((color, i) => <stop key={i} offset={i / 6} stopColor={color} />)}
    </linearGradient>
  );
}

/** Açık renkli kartta gölge hafif kalır, yoksa kirli görünür. */
const shade = (card: string, amount: number) => (contrastRatio(card, "#ffffff") < 2 ? amount * 0.3 : amount);

/** Köşeyi kesen çizgi: kenarlardan `offset` kadar içeride. */
const cut = (offset: number) => `M0 ${300 + offset}L${300 - offset} 600`;
/** İki kesik arasındaki şerit. */
const band = (from: number, to: number) => `M0 ${300 + from}L${300 - from} 600H${300 - to}L0 ${300 + to}Z`;

/** Köşedeki katlanmış kâğıt: gölgesi, metal şeritleri ve arkadaki ikinci kat. Sol alt köşe için çizilir. */
export function fold(color: ColorOf) {
  const [card, metal] = [color("card"), color("metal")];
  return (
    <>
      <defs>
        {shine("serit", metal, [0, 300, 300, 600])}
        <linearGradient id="golge" gradientUnits="userSpaceOnUse" x1="150" y1="450" x2="186" y2="414">
          <stop offset="0" stopColor="#000000" stopOpacity={shade(card, 0.42)} /><stop offset="1" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="kat" gradientUnits="userSpaceOnUse" x1="150" y1="450" x2="0" y2="600">
          <stop offset="0" stopColor={mix(card, "#000000", shade(card, 0.34))} /><stop offset="1" stopColor={mix(card, metal, 0.16)} />
        </linearGradient>
        <linearGradient id="on-kat" gradientUnits="userSpaceOnUse" x1="86" y1="514" x2="0" y2="600">
          <stop offset="0" stopColor={mix(card, metal, 0.3)} /><stop offset="1" stopColor={mix(card, "#000000", 0.12)} />
        </linearGradient>
      </defs>
      <path fill="url(#golge)" d={band(-72, 0)} />
      <path fill="url(#kat)" d="M0 300L300 600H0Z" />
      <path fill="url(#serit)" d={band(0, 13)} />
      <path fill="none" stroke={metal} strokeWidth="2" d={cut(27)} />
      <path fill="none" stroke={metal} strokeOpacity="0.45" strokeWidth="1.6" d={[41, 53, 65, 77].map(cut).join("")} />
      <path fill="url(#on-kat)" d={`M0 428L172 600H0Z`} />
      <path fill="url(#serit)" d={band(128, 133)} />
    </>
  );
}

const ray = (angle: number, from: number, to: number) => {
  const [x, y] = [Math.sin(angle), -Math.cos(angle)];
  return `M${(x * from).toFixed(1)} ${(y * from).toFixed(1)}L${(x * to).toFixed(1)} ${(y * to).toFixed(1)}`;
};
const ticks = (isLong: boolean) => Array.from({ length: 60 }, (_, i) => i).filter((i) => (i % 5 === 0) === isLong).map((i) => ray((i / 60) * 2 * Math.PI, isLong ? 76 : 80, 87)).join("");
const [SHORT_TICKS, LONG_TICKS] = [ticks(false), ticks(true)];

/** Saat kadranı gibi çentikli metal halka, yarıçapı 100. İçinde baş harfler ya da fotoğraf durur. */
export function bezel(color: ColorOf) {
  const [card, metal] = [color("card"), color("metal")];
  return (
    <>
      <defs>
        {shine("halka", metal, [-70, -80, 70, 80])}
        <radialGradient id="kadran" gradientUnits="userSpaceOnUse" cx="0" cy="-30" r="110">
          <stop offset="0" stopColor={color("glow")} /><stop offset="1" stopColor={mix(card, "#000000", shade(card, 0.2))} />
        </radialGradient>
      </defs>
      <circle r="97" fill="url(#kadran)" stroke="url(#halka)" strokeWidth="6" />
      <path stroke={metal} strokeOpacity="0.7" strokeWidth="1.5" d={SHORT_TICKS} />
      <path stroke={metal} strokeWidth="3" d={LONG_TICKS} />
      <circle r="70" fill="none" stroke="url(#halka)" strokeWidth="2.4" />
    </>
  );
}

/** İşletme sahibinin 11 numaralı kart tasarımından: mat zemin, metal çerçeve, katlanmış köşeler. Baş harfleri `monogram` ekler. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const metal = color("metal");
  return (
    <>
      <defs>
        {shine("cerceve", metal, [72, 72, 844, 528])}
        <linearGradient id="zemin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(color("card"), "#000000", shade(color("card"), 0.16))} /><stop offset="0.55" stopColor={color("glow")} /><stop offset="1" stopColor={color("card")} />
        </linearGradient>
      </defs>
      <rect width="916" height="600" fill="url(#zemin)" />
      {side === "front" && (
        <>
          <rect x="60" y="60" width="796" height="480" fill="none" stroke="url(#cerceve)" strokeWidth="4" />
          <rect x="72" y="72" width="772" height="456" fill="none" stroke={metal} strokeOpacity="0.45" strokeWidth="1.6" />
          {/* Kat, çerçevenin köşesini örter. */}
          {fold(color)}
          <g transform="rotate(180 458 300)">{fold(color)}</g>
          <g transform="translate(458 180) scale(0.94)">{bezel(color)}</g>
        </>
      )}
    </>
  );
}

export const print: SectorDefinition["print"] = {
  Art, label: "Kişisel Akıllı Kart",
  text: { width: 540, name: [292, 62], title: [368, 28], tap: [446, 25] },
};
