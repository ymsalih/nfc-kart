import "server-only";
import { ImageResponse } from "next/og";
import { initials } from "@/lib/initials";
import { withDpi } from "@/lib/png";
import { qrShape } from "@/lib/qr";
import { HEIGHT, printNameStyle, WIDTH } from "./print/front";
import { centered, frontFace } from "./print/frontFace";
import { cardColorsOf } from "./resolve";
import { loadFonts } from "./share-fonts";
import type { PrintSide, ProfileContent, SectorDefinition } from "./types";

const DPI = 600;
const PX = DPI / 254;
const px = (units: number) => Math.round(units * PX);
/** `module`: QR karesi tam piksel olsun ki kenarları bulanıklaşmasın. */
const DEFAULT_QR: { top: number; module: number; hasPlate?: boolean } = { top: 92, module: 12 };

/** Arka yüzdeki baş harflerin sol üst köşeleri. */
const PATTERN = [0, 1, 2, 3].flatMap((row) => [0, 1, 2].map((column) => [52 + column * 118 + (row % 2) * 40, 56 + row * 104] as const)).filter(([x]) => x < 220);

/** Basılı kartın bir yüzü: matbaaya verilecek 600 dpi PNG. */
export async function createPrintImage(
  { print, monogram, nameStyle: pageNameStyle, palettes }: Pick<SectorDefinition, "print" | "monogram" | "nameStyle" | "palettes">,
  { palette, profile, qrUrl, code }: {
    palette: string; profile: Pick<ProfileContent, "fullName" | "title">; qrUrl: string;
    /** Üstünde ad yazmayan kartlar birbirine benzer: arka yüzde kartın kodu yazar. */
    code?: string;
  },
  side: PrintSide,
): Promise<Uint8Array<ArrayBuffer>> {
  if (!print) throw new Error("Bu sektörün kart tasarımı yok.");
  const color = cardColorsOf({ palettes, print }, palette);
  const own = (name: string, fallback: string) => (color.has(name) ? color(name) : fallback);
  const ink = color("card-ink");
  const { hasBand = true, qr: qrBox = DEFAULT_QR } = print;
  const nameStyle = printNameStyle({ print, nameStyle: pageNameStyle });
  const { hasPlate = false } = qrBox;

  const letters = initials(profile.fullName);
  const nameFont = "Name, 'Name Ext'";
  /** Çerçeveli tasarımlarda kısa yazılar da kalındır. */
  const strong = hasPlate ? { fontFamily: nameFont } : {};

  const back = () => {
    const { size, path } = qrShape(qrUrl);
    const qr = size * qrBox.module;
    const border = hasPlate ? px(10) : hasBand ? px(5) : 0;
    const frame = own("frame", color("card-muted"));
    const plate = qr + 2 * border;
    const labelInk = hasPlate ? "#ffffff" : ink;
    return (
      <>
        {/* Baş harfler sol yarıda, sağa doğru silinir. */}
        {monogram && PATTERN.map(([x, y]) => (
          <div key={`${x}-${y}`} style={{ position: "absolute", top: px(y), left: px(x), display: "flex", fontFamily: nameFont, fontSize: px(64), lineHeight: 1, letterSpacing: -px(2), color: color("card-muted"), opacity: 0.34 - x / 1500 }}>
            {letters}
          </div>
        ))}
        {hasPlate && <div style={{ position: "absolute", top: px(qrBox.top), left: (px(WIDTH) - plate) / 2, width: plate, height: plate + px(56), borderRadius: px(20), background: color("plate") }} />}
        {centered(px(WIDTH), px(qrBox.top), (
          <div style={{ display: "flex", background: "#ffffff", borderRadius: px(hasPlate ? 11 : 18), ...(hasPlate && { marginTop: border }), ...(hasBand && { border: `${border}px solid ${frame}` }) }}>
            <svg width={qr} height={qr} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges"><path fill="#000000" d={path} /></svg>
          </div>
        ))}
        <div style={{ position: "absolute", top: px(qrBox.top) + plate + px(hasPlate ? 6 : 20), left: 0, width: px(WIDTH), display: "flex", justifyContent: "center", alignItems: "center" }}>
          <svg width={px(30)} height={px(30)} viewBox="0 0 24 24" fill={labelInk}>
            <path fillRule="evenodd" d="M9 4 7.4 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.4L15 4H9Zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
          </svg>
          <div style={{ marginLeft: px(8), fontSize: px(26), color: labelInk, ...strong }}>QR OKUT</div>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: px(WIDTH), height: px(hasBand ? 110 : hasPlate ? 118 : 134), display: "flex", justifyContent: "center", fontSize: px(24), ...(hasBand && { paddingTop: px(18), color: own("band-ink", ink), background: own("band", color("card")), borderTop: `${px(4)}px solid ${frame}` }) }}>
          <div style={strong}>{print.fixedText?.kind ?? "DİJİTAL KARTVİZİT"}</div>
          <div style={{ marginLeft: px(7) }}>{`• ${print.fixedText && code ? `No ${code}` : print.label}`}</div>
        </div>
      </>
    );
  };

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: px(WIDTH), height: "100%", background: color("card"), color: ink, fontFamily: "Body, 'Body Ext'" }}>
        {/* Bileşen olarak değil işlev olarak çağrılır: görsel üreticisi SVG içinde bileşen çalıştırmaz. */}
        <svg width={px(WIDTH)} height={px(HEIGHT)} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", top: 0, left: 0 }}>
          {print.Art({ side, color })}
        </svg>
        {side === "front" ? frontFace({ print, monogram, nameStyle, color, profile, px, width: px(WIDTH) }) : back()}
      </div>
    ),
    { width: px(WIDTH), height: px(HEIGHT), fonts: await loadFonts(nameStyle) },
  );
  return withDpi(new Uint8Array(await image.arrayBuffer()), DPI);
}
