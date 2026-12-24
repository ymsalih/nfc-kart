import "server-only";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { withDpi } from "@/lib/png";
import { qrShape } from "@/lib/qr";
import { colorsOf, getPalette, initials } from "./resolve";
import { loadFonts } from "./share-fonts";
import type { ColorOf, PrintSide, ProfileContent, SectorDefinition } from "./types";

const DPI = 600;
/** Kart 85,6 × 54 mm. Her kenarda 3 mm taşma payı vardır, matbaa keserken gider. Birim: 0,1 mm. */
const [WIDTH, HEIGHT] = [916, 600];
const PX = DPI / 254;
const px = (units: number) => Math.round(units * PX);
/** `module`: QR karesi tam piksel olsun ki kenarları bulanıklaşmasın. */
const DEFAULT_QR: { top: number; module: number; hasPlate?: boolean } = { top: 92, module: 12 };

/** Arka yüzdeki baş harflerin sol üst köşeleri. */
const PATTERN = [0, 1, 2, 3].flatMap((row) => [0, 1, 2].map((column) => [52 + column * 118 + (row % 2) * 40, 56 + row * 104] as const)).filter(([x]) => x < 220);

const DEFAULT_TEXT = { width: 540, name: [250, 58], title: [322, 27], tap: [398, 24] } as const;

const upper = (text: string) => text.toLocaleUpperCase("tr-TR");
/** Uzun ad ve unvan süslemelerin üstüne taşmasın diye küçülür. `glyph`: büyük harfin ortalama genişliği. */
const fit = (text: string, size: number, glyph: number, width: number) => Math.min(size, width / (text.length * glyph));

/** Tek satırda okunmayacak kadar küçülen ad, satırları en dengeli olacak yerden ikiye bölünür. */
function fitName(name: string, size: number, width: number): { lines: string[]; size: number } {
  const single = fit(name, size, 0.72, width);
  const words = name.split(" ");
  if (single >= size * 0.6 || words.length < 2) return { lines: [name], size: single };
  const longest = (lines: string[]) => Math.max(...lines.map((line) => line.length));
  const lines = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")])
    .reduce((best, next) => (longest(next) < longest(best) ? next : best));
  return { lines, size: Math.min(size * 0.55, ...lines.map((line) => fit(line, size, 0.72, width))) };
}

function Center({ top, children }: { top: number; children: ReactNode }) {
  return <div style={{ position: "absolute", top: px(top), left: 0, width: px(WIDTH), display: "flex", justifyContent: "center", alignItems: "center" }}>{children}</div>;
}

/** Basılı kartın bir yüzü: matbaaya verilecek 600 dpi PNG. */
export async function createPrintImage(
  { print, monogram, nameStyle: pageNameStyle, palettes }: Pick<SectorDefinition, "print" | "monogram" | "nameStyle" | "palettes">,
  { palette, profile, qrUrl }: { palette: string; profile: Pick<ProfileContent, "fullName" | "title">; qrUrl: string },
  side: PrintSide,
): Promise<Uint8Array<ArrayBuffer>> {
  if (!print) throw new Error("Bu sektörün kart tasarımı yok.");
  const pageColor = colorsOf({ palettes }, palette);
  const overrides = print.colors?.[getPalette({ palettes }, palette).id];
  const color: ColorOf = (name) => overrides?.[name] ?? pageColor(name);
  const ink = color("card-ink");
  const { hasBand = true, text = DEFAULT_TEXT, qr: qrBox = DEFAULT_QR, nameStyle = pageNameStyle } = print;
  const { hasPlate = false } = qrBox;

  const letters = initials(profile.fullName);
  const nameFont = "Name, 'Name Ext'";
  /** Çerçeveli tasarımlarda kısa yazılar da kalındır. */
  const strong = hasPlate ? { fontFamily: nameFont } : {};

  const front = () => {
    const name = upper(profile.fullName);
    const title = upper(profile.title ?? "");
    const { lines, size } = fitName(name, text.name[1], text.width);
    const nameSize = px(size);
    return (
      <>
        {monogram && (
          <Center top={116}>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: px(118), height: px(118), border: `${px(3)}px solid ${color("card-muted")}`, fontFamily: nameFont, fontSize: px(62), letterSpacing: -px(2), color: color("card-muted") }}>
              {letters}
            </div>
          </Center>
        )}
        <Center top={text.name[0]}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: px(text.name[1] * 1.15), fontFamily: nameFont, color: overrides?.name ?? ink, fontSize: nameSize, lineHeight: 1.14, letterSpacing: parseFloat(nameStyle.tracking) * nameSize }}>
            {lines.map((line) => <div key={line}>{line}</div>)}
          </div>
        </Center>
        {title && <Center top={text.title[0]}><div style={{ fontSize: Math.min(px(fit(title, text.title[1], 0.64, text.width)), nameSize * 0.75), lineHeight: 1.2, color: color("card-muted") }}>{title}</div></Center>}
        <Center top={text.tap[0]}>
          <svg width={px(text.tap[1] * 1.4)} height={px(text.tap[1] * 1.4)} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 9.2a5.2 5.2 0 0 1 0 5.6M10 6.6a10 10 0 0 1 0 10.8M14 4a15 15 0 0 1 0 16" />
          </svg>
          <div style={{ marginLeft: px(6), fontSize: px(text.tap[1]), ...strong }}>+ TELEFONLA OKUT</div>
        </Center>
      </>
    );
  };

  const back = () => {
    const { size, path } = qrShape(qrUrl);
    const qr = size * qrBox.module;
    const border = hasPlate ? px(10) : hasBand ? px(5) : 0;
    const frame = overrides?.frame ?? color("card-muted");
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
        <Center top={qrBox.top}>
          {hasPlate && <div style={{ position: "absolute", top: 0, left: (px(WIDTH) - plate) / 2, width: plate, height: plate + px(56), borderRadius: px(20), background: color("plate") }} />}
          <div style={{ display: "flex", background: "#ffffff", borderRadius: px(hasPlate ? 11 : 18), ...(hasPlate && { marginTop: border }), ...(hasBand && { border: `${border}px solid ${frame}` }) }}>
            <svg width={qr} height={qr} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges"><path fill="#000000" d={path} /></svg>
          </div>
        </Center>
        <div style={{ position: "absolute", top: px(qrBox.top) + plate + px(hasPlate ? 6 : 20), left: 0, width: px(WIDTH), display: "flex", justifyContent: "center", alignItems: "center" }}>
          <svg width={px(30)} height={px(30)} viewBox="0 0 24 24" fill={labelInk}>
            <path fillRule="evenodd" d="M9 4 7.4 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.4L15 4H9Zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
          </svg>
          <div style={{ marginLeft: px(8), fontSize: px(26), color: labelInk, ...strong }}>QR OKUT</div>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: px(WIDTH), height: px(hasBand ? 110 : hasPlate ? 118 : 134), display: "flex", justifyContent: "center", fontSize: px(24), ...(hasBand && { paddingTop: px(18), color: overrides?.["band-ink"] ?? ink, background: overrides?.band ?? color("card"), borderTop: `${px(4)}px solid ${frame}` }) }}>
          <div style={strong}>DİJİTAL KARTVİZİT</div>
          <div style={{ marginLeft: px(7) }}>{`• ${print.label}`}</div>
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
        {side === "front" ? front() : back()}
      </div>
    ),
    { width: px(WIDTH), height: px(HEIGHT), fonts: await loadFonts(nameStyle) },
  );
  return withDpi(new Uint8Array(await image.arrayBuffer()), DPI);
}
